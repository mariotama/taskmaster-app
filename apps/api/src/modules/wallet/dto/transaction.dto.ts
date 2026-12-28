import { IsNumber, IsString, IsEnum, IsNotEmpty, Min } from 'class-validator';
import { TransactionType } from '../../../shared/enums/transaction-type.enum';

/**
 * DTO for creating a transaction
 */
export class CreateTransactionDto {
  @IsNumber()
  @Min(1, { message: 'Amount must be greater than 0' })
  @IsNotEmpty({ message: 'Amount is mandatory' })
  amount: number;

  @IsString()
  @IsNotEmpty({ message: 'Description is mandatory' })
  description: string;

  @IsEnum(TransactionType, { message: 'Type must be INCOME or EXPENSE' })
  @IsNotEmpty({ message: 'Transaction type is mandatory' })
  type: TransactionType;
}

/**
 * DTO for response with wallet information
 */
export class WalletResponseDto {
  id: number;
  coins: number;
  userId: number;
}

/**
 * DTO for response with transaction information
 */
export class TransactionResponseDto {
  id: number;
  amount: number;
  description: string;
  type: TransactionType;
  createdAt: Date;
}
