import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { UserEquipment } from 'src/modules/shop/entities/user-equipment.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { UserService } from 'src/modules/user/user.service';
import { WalletService } from 'src/modules/wallet/wallet.service';
import { AchievementService } from 'src/modules/achievement/achievement.service';
import { EquipmentType } from 'src/shared/enums/equipment-type.enum';
import { applyExperience } from './apply-experience';
import { ProgressionResult } from 'src/shared/interfaces/progression-result.interface';

@Injectable()
export class ProgressionService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserEquipment)
    private userEquipmentRepository: Repository<UserEquipment>,
    private userService: UserService,
    private walletService: WalletService,
    private achievementService: AchievementService,
  ) {}

  /**
   * Add experience and coins to user
   * Applies equipment bonus and handles levelups
   * @param manager transaction to take part in
   */
  async addExperienceAndCoins(
    userId: number,
    xpAmount: number,
    coinsAmount: number,
    transactionDescription: string,
    manager: EntityManager,
  ): Promise<ProgressionResult> {
    // Obtain user
    const user = await manager.findOne(User, { where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    // Calculate equipment bonuses
    const { xpMultiplier, coinMultiplier } =
      await this.calculateBonuses(userId);

    // Apply bonuses
    const adjustedXp = Math.floor(xpAmount * xpMultiplier);
    const adjustedCoins = Math.floor(coinsAmount * coinMultiplier);

    // Add XP and level up if it is enough
    const previousLevel = user.level;
    Object.assign(user, applyExperience(user, adjustedXp));
    const leveledUp = user.level > previousLevel;

    // Save changes on user
    await manager.save(user);

    // Add coins via WalletService, which rejects an amount of 0
    if (adjustedCoins > 0) {
      await this.walletService.addCoins(
        userId,
        adjustedCoins,
        transactionDescription,
        manager,
      );
    }

    // Unlock the achievements earned with this progress
    const unlockedAchievements =
      await this.achievementService.checkAllAchievements(userId, manager);

    // Return result
    return {
      xpGained: adjustedXp,
      coinsGained: adjustedCoins,
      currentXp: user.currentXp,
      xpToNextLevel: user.xpToNextLevel,
      currentLevel: user.level,
      leveledUp,
      unlockedAchievements: unlockedAchievements.map((a) => ({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
      })),
    };
  }

  // Existing methods from the original implementation
  async calculateBonuses(
    userId: number,
  ): Promise<{ xpMultiplier: number; coinMultiplier: number }> {
    // Search active user equipment
    const equippedItem = await this.userEquipmentRepository.find({
      where: {
        user: { id: userId },
        isEquipped: true,
      },
      relations: ['equipment'],
    });

    // Base values (100%)
    let xpMultiplier = 1.0;
    let coinMultiplier = 1.0;

    // Bonuses sum of equipped items
    for (const item of equippedItem) {
      if (item.equipment.stats.xpBonus) {
        xpMultiplier += item.equipment.stats.xpBonus / 100;
      }
      if (item.equipment.stats.coinBonus) {
        coinMultiplier += item.equipment.stats.coinBonus / 100;
      }
    }

    return { xpMultiplier, coinMultiplier };
  }

  async getEquippedItems(
    userId: number,
  ): Promise<Map<EquipmentType, UserEquipment>> {
    const equippedItems = await this.userEquipmentRepository.find({
      where: {
        user: { id: userId },
        isEquipped: true,
      },
      relations: ['equipment'],
    });

    // Create type map to equipped item
    const equipMap = new Map<EquipmentType, UserEquipment>();

    for (const item of equippedItems) {
      equipMap.set(item.equipment.type, item);
    }

    return equipMap;
  }

  async getUserStats(userId: number): Promise<{
    level: number;
    currentXp: number;
    xpToNextLevel: number;
    xpBonus: number;
    coinBonus: number;
  }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { xpMultiplier, coinMultiplier } =
      await this.calculateBonuses(userId);

    return {
      level: user.level,
      currentXp: user.currentXp,
      xpToNextLevel: user.xpToNextLevel,
      xpBonus: Math.round((xpMultiplier - 1) * 100), // Convert to %
      coinBonus: Math.round((coinMultiplier - 1) * 100), // Convert to %
    };
  }
}
