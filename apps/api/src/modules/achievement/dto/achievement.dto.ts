import { IsString, IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';
import { Expose } from 'class-transformer';

/**
 * DTO for creating an achievement
 */
export class CreateAchievementDto {
  @IsString()
  @IsNotEmpty({ message: 'Achievement name is mandatory' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Achievement description is mandatory' })
  description: string;

  @IsString()
  @IsNotEmpty({ message: 'Achievement icon is mandatory' })
  icon: string;
}

/**
 * DTO for updating an achievement
 */
export class UpdateAchievementDto {
  @IsBoolean()
  @IsOptional()
  isUnlocked?: boolean;
}

/**
 * DTO for the response of an achievement
 */
export class AchievementResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  description: string;

  @Expose()
  icon: string;

  @Expose()
  isUnlocked: boolean;

  @Expose()
  unlockedAt?: Date;

  constructor(partial: Partial<AchievementResponseDto>) {
    Object.assign(this, partial);
  }
}
