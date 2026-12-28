import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsPositive,
  Min,
  Max,
  IsObject,
  ValidateNested,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EquipmentType } from '../../../shared/enums/equipment-type.enum';
import { Rarity } from '../../../shared/enums/rarity.enum';

/**
 * DTO for equipment stats
 */
export class EquipmentStatsDto {
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  xpBonus?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  coinBonus?: number;
}

/**
 * DTO to create new equipment
 */
export class CreateEquipmentDto {
  @IsString()
  @IsNotEmpty({ message: 'Equipment name is mandatory' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Equipment description is mandatory' })
  description: string;

  @IsString()
  @IsNotEmpty({ message: 'Equipment icon is mandatory' })
  icon: string;

  @IsEnum(EquipmentType, {
    message: 'Type must be HEAD, BODY or ACCESSORY',
  })
  @IsNotEmpty({ message: 'Equipment type is mandatory' })
  type: EquipmentType;

  @IsEnum(Rarity, { message: 'Rarity must be COMMON, RARE or EPIC' })
  @IsNotEmpty({ message: 'Equipment rarity is mandatory' })
  rarity: Rarity;

  @IsNumber()
  @IsPositive({ message: 'Price must be greater than 0' })
  @IsNotEmpty({ message: 'Price is mandatory' })
  price: number;

  @IsObject()
  @ValidateNested()
  @Type(() => EquipmentStatsDto)
  @IsNotEmpty({ message: 'Stats are mandatory' })
  stats: EquipmentStatsDto;

  @IsNumber()
  @Min(1)
  @IsNotEmpty({ message: 'Required level is mandatory' })
  requiredLevel: number;
}

/**
 * DTO to update equipment
 */
export class UpdateEquipmentDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsEnum(EquipmentType)
  @IsOptional()
  type?: EquipmentType;

  @IsEnum(Rarity)
  @IsOptional()
  rarity?: Rarity;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  price?: number;

  @IsObject()
  @ValidateNested()
  @Type(() => EquipmentStatsDto)
  @IsOptional()
  stats?: EquipmentStatsDto;

  @IsNumber()
  @Min(1)
  @IsOptional()
  requiredLevel?: number;
}

/**
 * DTO for equipment response
 */
export class EquipmentResponseDto {
  id: number;
  name: string;
  description: string;
  icon: string;
  type: EquipmentType;
  rarity: Rarity;
  price: number;
  stats: {
    xpBonus?: number;
    coinBonus?: number;
  };
  requiredLevel: number;
}
