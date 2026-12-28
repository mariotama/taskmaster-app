import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { AchievementService } from '../src/modules/achievement/achievement.service';
import { AuthService } from '../src/modules/auth/auth.service';
import { TaskCompletion } from '../src/modules/task/entities/task-completion.entity';
import { TaskService } from '../src/modules/task/task.service';
import { WalletService } from '../src/modules/wallet/wallet.service';
import { TaskType } from '../src/shared/enums/task-type.enum';

/**
 * A pending achievement checked several times at once. The API tests cannot
 * reach it, because the tenth task already unlocks the achievement.
 */
describe('Unlocking achievements', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication({ logger: false });
    await app.init();
  });

  afterAll(() => app.close());

  it('AC-PROG-05: pays once when checked several times at once', async () => {
    const id = randomUUID();
    const { user } = await app.get(AuthService).register({
      email: `${id}@example.com`,
      username: `user-${id}`,
      password: id,
    });
    const task = await app.get(TaskService).create(user.id, {
      title: 'Test task',
      type: TaskType.DAILY,
      xpReward: 1,
      coinReward: 0,
    });
    // Saved directly, so nothing has checked the achievements yet
    const completions = app.get(DataSource).getRepository(TaskCompletion);
    await completions.insert(
      Array.from({ length: 10 }, () => ({
        task: { id: task.id },
        user: { id: user.id },
      })),
    );

    await Promise.all(
      Array.from({ length: 5 }, () =>
        app.get(AchievementService).checkAllAchievements(user.id),
      ),
    );

    const wallet = app.get(WalletService);
    const { transactions } = await wallet.getTransactionHistory(user.id);
    expect(transactions).toEqual([
      expect.objectContaining({
        amount: 50,
        description: 'Achievement unlocked: Productive',
      }),
    ]);
    expect((await wallet.getWallet(user.id)).coins).toBe(50);
  });
});
