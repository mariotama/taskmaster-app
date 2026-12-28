import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import {
  TransactionResponseDto,
  WalletResponseDto,
} from './dto/transaction.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller to handle wallet and transactions
 * Handles checking coins and transaction historic
 */
@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  /**Obtains wallet from current user
   * @param user current user
   * @returns wallet with coins
   */
  @Get()
  async getWallet(@CurrentUser() user: User): Promise<WalletResponseDto> {
    return this.walletService.getWallet(user.id);
  }

  /**
   * Obtains transaction historic
   * @param user current user
   * @param page numpage
   * @param limit elements epr page
   * @returns transaction historic paged
   */
  @Get('transactions')
  async getTransactionHistory(
    @CurrentUser() user: User,
    @Query() { page, limit }: PaginationDto,
  ): Promise<{ transactions: TransactionResponseDto[]; total: number }> {
    return this.walletService.getTransactionHistory(user.id, page, limit);
  }

  /**
   * Obtains economic activity summary
   * @param user current user
   * @returns economic summary
   */
  @Get('summary')
  async getWalletSummary(@CurrentUser() user: User): Promise<any> {
    // Obtains wallet
    const wallet = await this.walletService.getWallet(user.id);

    // Last 5 user transactions
    const { transactions } = await this.walletService.getTransactionHistory(
      user.id,
      1,
      5,
    );

    const { totalIncome, totalExpense } = await this.walletService.getTotals(
      user.id,
    );

    return {
      currentBalance: wallet.coins,
      recentTransactions: transactions,
      summary: {
        totalIncome,
        totalExpense,
        net: totalIncome - totalExpense,
      },
    };
  }
}
