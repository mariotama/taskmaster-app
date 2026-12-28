import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Task } from './task.entity';
import { User } from '../../user/entities/user.entity';

/**
 * Historic of task completions
 * Allows to track the completions of tasks by users
 */
@Entity()
export class TaskCompletion {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz' })
  completedAt: Date;

  @Column({ default: 0 })
  xpEarned: number;

  @Column({ default: 0 })
  coinsEarned: number;

  @Index()
  @ManyToOne(() => Task, (task) => task.completions, {
    nullable: false,
    onDelete: 'CASCADE',
    orphanedRowAction: 'nullify',
  })
  task: Task;

  @Index()
  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  user: User;
}
