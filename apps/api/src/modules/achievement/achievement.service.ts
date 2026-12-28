import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { UserEquipment } from '../shop/entities/user-equipment.entity';
import { TaskCompletion } from '../task/entities/task-completion.entity';
import { User } from '../user/entities/user.entity';
import { WalletService } from '../wallet/wallet.service';
import { Achievement } from './entities/achievement.entity';
import { AchievementResponseDto } from './dto/achievement.dto';

/** Coins paid for each unlocked achievement */
const ACHIEVEMENT_REWARD = 50;

interface AchievementDefinition {
  type: 'LEVEL' | 'TASKS' | 'EQUIPMENT';
  /** Level, completed tasks or pieces of equipment needed */
  goal: number;
  name: string;
  description: string;
  icon: string;
}

/**
 * Service to handle user achievements
 * Handles verification, unlocking and checking achivements
 */
@Injectable()
export class AchievementService implements OnModuleInit {
  // Definitions of avaiable achievements
  private readonly achievementDefinitions: AchievementDefinition[] = [
    // Lvl achievements
    {
      type: 'LEVEL',
      goal: 5,
      name: 'Beginner',
      description: 'Reach lvl 5',
      icon: 'level-5',
    },
    {
      type: 'LEVEL',
      goal: 10,
      name: 'Apprentice',
      description: 'Reach lvl 10',
      icon: 'level-10',
    },
    {
      type: 'LEVEL',
      goal: 25,
      name: 'Expert',
      description: 'Reach lvl 25',
      icon: 'level-25',
    },
    {
      type: 'LEVEL',
      goal: 50,
      name: 'Master',
      description: 'Reach lvl 50',
      icon: 'level-50',
    },

    // Task completion achievements
    {
      type: 'TASKS',
      goal: 10,
      name: 'Productive',
      description: 'Complete 10 tasks',
      icon: 'tasks-10',
    },
    {
      type: 'TASKS',
      goal: 50,
      name: 'Worker',
      description: 'Complete 50 tasks',
      icon: 'tasks-50',
    },
    {
      type: 'TASKS',
      goal: 100,
      name: 'Unstoppable',
      description: 'Complete 100 tasks',
      icon: 'tasks-100',
    },
    {
      type: 'TASKS',
      goal: 500,
      name: 'Legend',
      description: 'Complete 500 tasks',
      icon: 'tasks-500',
    },

    // Equipment achievements
    {
      type: 'EQUIPMENT',
      goal: 5,
      name: 'Collector',
      description: 'Buy 5 pieces of equipment',
      icon: 'equipment-5',
    },
    {
      type: 'EQUIPMENT',
      goal: 9,
      name: 'Armory',
      description: 'Buy 9 pieces of equipment',
      icon: 'equipment-9',
    },
  ];

  constructor(
    @InjectRepository(Achievement)
    private achievementRepository: Repository<Achievement>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private walletService: WalletService,
  ) {}

  /**
   * This method executes when the module is initialized
   * Verifies if all existing users have their achievements initialized
   */
  async onModuleInit() {
    try {
      console.log('Verifying achievement system...');

      // Obtain all users
      const users = await this.userRepository.find();
      let usersUpdated = 0;

      // For each user, check if they have achievements
      for (const user of users) {
        const achievementCount = await this.achievementRepository.count({
          where: { user: { id: user.id } },
        });

        // If user has no achievements, initialize them
        if (achievementCount === 0) {
          await this.initializeAchievements(user.id);
          usersUpdated++;
        }
      }

      if (usersUpdated > 0) {
        console.log(
          `Achievements initialized for ${usersUpdated} existing users.`,
        );
      } else {
        console.log('All users have initialized achievements.');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }

  /**
   * Updates the achievement system for all users
   */
  async updateAchievementSystem() {
    try {
      // Obtain all users
      const users = await this.userRepository.find();
      let updatesCount = 0;

      // For each user
      for (const user of users) {
        // Obtain all achievements of the user
        const userAchievements = await this.achievementRepository.find({
          where: { user: { id: user.id } },
        });

        // Achievements names of the user
        const existingNames = userAchievements.map((a) => a.name);

        // Find missing achievements by name
        const missingAchievements = this.achievementDefinitions
          .filter((def) => !existingNames.includes(def.name))
          .map((def) =>
            this.achievementRepository.create({
              name: def.name,
              description: def.description,
              icon: def.icon,
              isUnlocked: false,
              user: { id: user.id },
            }),
          );

        if (missingAchievements.length > 0) {
          await this.achievementRepository.save(missingAchievements);
          updatesCount += missingAchievements.length;
        }
      }

      return {
        updated: updatesCount > 0,
        message:
          updatesCount > 0
            ? `Added ${updatesCount} new achievements.`
            : '0 new achievements added.',
        count: updatesCount,
      };
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  }

  /**
   * Obtains all of one user achivements
   * @param userId user id
   * @returns list of user achievements
   */
  async findAll(userId: number): Promise<AchievementResponseDto[]> {
    const achievements = await this.achievementRepository.find({
      where: { user: { id: userId } },
      order: { isUnlocked: 'DESC', name: 'ASC' },
    });

    return achievements.map(
      (achievement) =>
        new AchievementResponseDto({
          id: achievement.id,
          name: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
          isUnlocked: achievement.isUnlocked,
          unlockedAt: achievement.unlockedAt,
        }),
    );
  }

  /**
   * Obtains specific achievement
   * @param id achievement id
   * @param userId user id
   * @returns achievement
   */
  async findOne(id: number, userId: number): Promise<AchievementResponseDto> {
    const achievement = await this.achievementRepository.findOne({
      where: { id, user: { id: userId } },
    });

    if (!achievement) {
      throw new NotFoundException('Achievement not found');
    }

    return new AchievementResponseDto({
      id: achievement.id,
      name: achievement.name,
      description: achievement.description,
      icon: achievement.icon,
      isUnlocked: achievement.isUnlocked,
      unlockedAt: achievement.unlockedAt,
    });
  }

  /**
   * Initialize achievements for new user
   * @param userId user id
   * @returns initializeed achievements
   */
  async initializeAchievements(userId: number): Promise<Achievement[]> {
    // Verify if user exist
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create achievements for user based on definitions
    const achievements = this.achievementDefinitions.map((def) =>
      this.achievementRepository.create({
        name: def.name,
        description: def.description,
        icon: def.icon,
        isUnlocked: false,
        user: { id: userId },
      }),
    );

    return this.achievementRepository.save(achievements);
  }

  /**
   * Unlock the achievements a user has earned and pay their reward
   * @param userId user id
   * @param manager transaction to take part in (a new one by default)
   * @returns achievements unlocked now
   */
  async checkAllAchievements(
    userId: number,
    manager?: EntityManager,
  ): Promise<Achievement[]> {
    if (!manager) {
      return this.achievementRepository.manager.transaction((transaction) =>
        this.checkAllAchievements(userId, transaction),
      );
    }

    // Lock the user, so two checks at the same time do not pay twice
    const user = await manager.findOne(User, {
      where: { id: userId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const owner = { user: { id: userId } };
    const progress = {
      LEVEL: user.level,
      TASKS: await manager.countBy(TaskCompletion, owner),
      EQUIPMENT: await manager.countBy(UserEquipment, owner),
    };
    const earnedNames = this.achievementDefinitions
      .filter(({ type, goal }) => progress[type] >= goal)
      .map(({ name }) => name);

    const unlocked = await manager.findBy(Achievement, {
      ...owner,
      name: In(earnedNames),
      isUnlocked: false,
    });

    for (const achievement of unlocked) {
      achievement.isUnlocked = true;
      achievement.unlockedAt = new Date();
      await manager.save(achievement);

      await this.walletService.addCoins(
        userId,
        ACHIEVEMENT_REWARD,
        `Achievement unlocked: ${achievement.name}`,
        manager,
      );
    }

    return unlocked;
  }

  /**
   * Obtain user's achievment stats
   * @param userId user id
   * @returns achievement stats
   */
  async getAchievementStats(userId: number): Promise<{
    total: number;
    unlocked: number;
    percentage: number;
  }> {
    const achievements = await this.achievementRepository.find({
      where: { user: { id: userId } },
    });

    const total = achievements.length;
    const unlocked = achievements.filter((a) => a.isUnlocked).length;
    const percentage = total > 0 ? Math.round((unlocked / total) * 100) : 0;

    return {
      total,
      unlocked,
      percentage,
    };
  }
}
