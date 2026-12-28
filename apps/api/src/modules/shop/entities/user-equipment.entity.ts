import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Equipment } from './equipment.entity';

/**
 * User equipment inventory
 * Links users to the equipment they own and its state
 */
@Entity()
@Unique(['user', 'equipment'])
export class UserEquipment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: false })
  isEquipped: boolean;

  @CreateDateColumn()
  acquiredAt: Date;

  @ManyToOne(() => User, (user) => user.userEquipments, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Equipment, (equipment) => equipment.userEquipments)
  equipment: Equipment;
}
