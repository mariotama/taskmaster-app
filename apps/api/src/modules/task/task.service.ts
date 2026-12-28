import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { EntityManager, Repository } from 'typeorm';
import { TaskCompletion } from './entities/task-completion.entity';
import { User } from '../user/entities/user.entity';
import { ProgressionService } from 'src/common/progression/progression.service';
import { isSameDay } from 'src/common/dates/is-same-day';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskType } from 'src/shared/enums/task-type.enum';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ProgressionResult } from 'src/shared/interfaces/progression-result.interface';
import { UserSettings } from '../user/entities/user-settings.entity';

/**
 * Service for user's task handling
 * Handles create, update, list and task completion
 */
@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(TaskCompletion)
    private taskCompletionRepository: Repository<TaskCompletion>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private progressionService: ProgressionService,
  ) {}

  /**
   * Create task for a user
   * @param userId user id
   * @param createTaskDto task data
   * @returns created task
   */
  async create(userId: number, createTaskDto: CreateTaskDto): Promise<Task> {
    // Verifies if user exist
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create task
    const task = this.taskRepository.create({
      ...createTaskDto,
      user: { id: userId },
    });

    return this.taskRepository.save(task);
  }

  /**
   * Obtains all task by one user
   * @param userId user id
   * @param filters optional filters (type, complete)
   * @returns task list
   */
  async findAll(
    userId: number,
    filters?: { type?: TaskType; isCompleted?: boolean | string },
  ): Promise<Task[]> {
    const whereCondition: {
      user: { id: number };
      type?: TaskType;
      isCompleted?: boolean;
    } = {
      user: { id: userId },
    };

    // Apply filter if it exists
    if (filters?.type) {
      whereCondition.type = filters.type;
    }

    if (filters?.isCompleted !== undefined) {
      // Convert string 'true'/'false' to boolean
      if (typeof filters.isCompleted === 'string') {
        whereCondition.isCompleted = filters.isCompleted === 'true';
      } else {
        whereCondition.isCompleted = filters.isCompleted;
      }
    }

    return this.taskRepository.find({
      where: whereCondition,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Obtain specific task by ID
   * @param id task id
   * @param userId user id
   * @returns found task
   */
  async findOne(id: number, userId: number): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['completions'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  /**
   * Updates an existing task
   * @param id task id
   * @param userId user id
   * @param updateTaskDto data to update
   * @returns updated task
   */
  async update(
    id: number,
    userId: number,
    updateTaskDto: UpdateTaskDto,
  ): Promise<Task> {
    return this.taskRepository.manager.transaction(async (manager) => {
      // Lock the user, so the task is not completed while it is being edited
      await manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      const task = await manager.findOne(Task, {
        where: { id, user: { id: userId } },
      });

      if (!task) {
        throw new NotFoundException('Task not found');
      }

      // Each type limits its reward in its own way, so changing it would allow
      // collecting the same reward twice
      if (
        updateTaskDto.type &&
        updateTaskDto.type !== task.type &&
        (await manager.existsBy(TaskCompletion, { task: { id } }))
      ) {
        throw new BadRequestException(
          'The type of a completed task cannot change',
        );
      }

      return manager.save(Object.assign(task, updateTaskDto));
    });
  }

  /**
   * Delete task
   * @param id task id
   * @param userId user id
   * @returns true if deleted
   */
  async remove(id: number, userId: number): Promise<boolean> {
    // Verify that the task exists and belongs to user
    await this.findOne(id, userId);

    const result = await this.taskRepository.delete(id);

    return (result.affected ?? 0) > 0;
  }

  /**
   * Mark task as completed and give rewards
   * Everything happens in one transaction: if a step fails, nothing changes
   * @param id task id
   * @param userId user id
   * @returns result of XP progression and coins gained
   */
  async completeTask(id: number, userId: number): Promise<ProgressionResult> {
    return this.taskRepository.manager.transaction(async (manager) => {
      // Lock the user, so completions sent at the same time run one by one
      // and each one sees the result of the previous one
      await manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      const task = await manager.findOne(Task, {
        where: { id, user: { id: userId } },
      });

      if (!task) {
        throw new NotFoundException('Task not found');
      }

      if (task.type === TaskType.MISSION && task.isCompleted) {
        throw new BadRequestException('This task is already completed');
      }

      if (
        task.type === TaskType.DAILY &&
        (await this.wasCompletedToday(id, userId, manager))
      ) {
        throw new BadRequestException('This task was already completed today');
      }

      await manager.save(
        manager.create(TaskCompletion, {
          task: { id },
          user: { id: userId },
          xpEarned: task.xpReward,
          coinsEarned: task.coinReward,
        }),
      );

      if (task.type === TaskType.MISSION) {
        await manager.update(Task, { id }, { isCompleted: true });
      }

      return this.progressionService.addExperienceAndCoins(
        userId,
        task.xpReward,
        task.coinReward,
        `Task completed: ${task.title}`,
        manager,
      );
    });
  }

  /**
   * Tells if a task was completed today, in the user's time zone
   */
  private async wasCompletedToday(
    taskId: number,
    userId: number,
    manager: EntityManager,
  ): Promise<boolean> {
    const last = await manager.findOne(TaskCompletion, {
      where: { task: { id: taskId } },
      order: { completedAt: 'DESC' },
    });

    if (!last) {
      return false;
    }

    const settings = await manager.findOne(UserSettings, {
      where: { user: { id: userId } },
    });

    return isSameDay(last.completedAt, new Date(), settings?.timezone ?? 'UTC');
  }

  /**
   * Obtains historic task completion
   * @param userId user id
   * @param page page number
   * @param limit elements per page
   * @returns paged completion historic
   */
  async getCompletionHistory(
    userId: number,
    page = 1,
    limit = 10,
  ): Promise<{ completions: TaskCompletion[]; total: number }> {
    try {
      const [completions, total] =
        await this.taskCompletionRepository.findAndCount({
          where: { user: { id: userId } },
          relations: ['task'], // Make sure 'task' is loaded
          order: { completedAt: 'DESC' },
          skip: (page - 1) * limit,
          take: limit,
        });

      // Filter out any completions with null task
      const validCompletions = completions.filter(
        (completion) => completion.task !== null,
      );

      // Log the completions for debugging
      console.log(
        `Task completion history for user ${userId}:`,
        `Found ${completions.length} completions, ${validCompletions.length} with valid task references`,
      );

      return { completions: validCompletions, total };
    } catch (error) {
      console.error(`Error in getCompletionHistory for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Obtain stats of completed tasks
   * @param userId user id
   * @returns task stats
   */
  async getTaskStatistics(userId: number): Promise<{
    totalCompleted: number;
    dailyCompleted: number;
    missionsCompleted: number;
  }> {
    try {
      // Completed tasks total
      const totalCompleted = await this.taskCompletionRepository.count({
        where: { user: { id: userId } },
      });

      // Completed missions
      const missionsCompleted = await this.taskRepository.count({
        where: {
          user: { id: userId },
          type: TaskType.MISSION,
          isCompleted: true,
        },
      });

      // Daili tasks completed in the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dailyCompletions = await this.taskCompletionRepository
        .createQueryBuilder('completion')
        .innerJoin('completion.task', 'task')
        .innerJoin('completion.user', 'user')
        .where('user.id = :userId', { userId })
        .andWhere('task.type = :type', { type: TaskType.DAILY })
        .andWhere('completion.completedAt > :date', { date: thirtyDaysAgo })
        .getCount();

      return {
        totalCompleted,
        dailyCompleted: dailyCompletions,
        missionsCompleted,
      };
    } catch (error) {
      console.error('Error at getTaskStatistics:', error);
      throw new Error(`Error obtaining stats: ${error}`);
    }
  }
}
