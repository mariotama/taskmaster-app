import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/modules/auth/auth.service';
import { TaskCompletion } from '../src/modules/task/entities/task-completion.entity';
import { Task } from '../src/modules/task/entities/task.entity';
import { TaskService } from '../src/modules/task/task.service';
import { UserSettings } from '../src/modules/user/entities/user-settings.entity';
import { User } from '../src/modules/user/entities/user.entity';
import { Wallet } from '../src/modules/wallet/entities/wallet.entity';
import { WalletService } from '../src/modules/wallet/wallet.service';
import { TaskType } from '../src/shared/enums/task-type.enum';

/**
 * Cases the API tests cannot reach: a failure halfway through completing a
 * task, and a completion made on another day. They need a real PostgreSQL.
 */
describe('Completing a task', () => {
  let app: INestApplication;
  let db: DataSource;
  let tasks: TaskService;
  let userId: number;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication({ logger: false });
    await app.init();
    db = app.get(DataSource);
    tasks = app.get(TaskService);
  });

  afterAll(() => app.close());

  beforeEach(async () => {
    const id = randomUUID();
    const { user } = await app.get(AuthService).register({
      email: `${id}@example.com`,
      username: `user-${id}`,
      password: id,
    });
    userId = user.id;
  });

  afterEach(() => jest.restoreAllMocks());

  const createTask = (type: TaskType) =>
    tasks.create(userId, {
      title: 'Test task',
      type,
      xpReward: 10,
      coinReward: 5,
    });

  it('AC-TASK-05: changes nothing if giving the coins fails', async () => {
    const task = await createTask(TaskType.MISSION);
    const wallet = await db
      .getRepository(Wallet)
      .findOneByOrFail({ user: { id: userId } });
    const initialCoins = wallet.coins;
    jest
      .spyOn(app.get(WalletService), 'addCoins')
      .mockRejectedValue(new Error('The wallet is not available'));

    await expect(tasks.completeTask(task.id, userId)).rejects.toThrow(
      'The wallet is not available',
    );

    const owner = { user: { id: userId } };
    const saved = {
      isCompleted: (await db.getRepository(Task).findOneByOrFail(owner))
        .isCompleted,
      completions: await db.getRepository(TaskCompletion).countBy(owner),
      xp: (await db.getRepository(User).findOneByOrFail({ id: userId }))
        .currentXp,
      coins: (await db.getRepository(Wallet).findOneByOrFail(owner)).coins,
    };
    expect(saved).toEqual({
      isCompleted: false,
      completions: 0,
      xp: 0,
      coins: initialCoins,
    });
  });

  it("AC-TASK-09: a daily task is available again after the user's midnight", async () => {
    const now = new Date();
    await db
      .getRepository(UserSettings)
      .update(
        { user: { id: userId } },
        { timezone: zoneJustAfterMidnight(now) },
      );
    const task = await createTask(TaskType.DAILY);
    await tasks.completeTask(task.id, userId);

    // Two hours ago it was still yesterday for this user
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    await db
      .getRepository(TaskCompletion)
      .update({ task: { id: task.id } }, { completedAt: twoHoursAgo });

    await expect(tasks.completeTask(task.id, userId)).resolves.toMatchObject({
      xpGained: 10,
    });
  });
});

/** A time zone where it is now between 00:00 and 00:59. */
function zoneJustAfterMidnight(now: Date): string {
  const hour = now.getUTCHours();
  // In these names the sign is reversed: Etc/GMT+5 is five hours behind UTC
  return hour <= 12 ? `Etc/GMT+${hour}` : `Etc/GMT-${24 - hour}`;
}
