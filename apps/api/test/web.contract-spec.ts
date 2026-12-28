import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Verifier } from '@pact-foundation/pact';
import { randomUUID } from 'node:crypto';
import { AddressInfo, Server } from 'node:net';
import { join } from 'node:path';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { AuthService } from '../src/modules/auth/auth.service';
import { ShopService } from '../src/modules/shop/shop.service';
import { TaskService } from '../src/modules/task/task.service';
import { WalletService } from '../src/modules/wallet/wallet.service';
import { TaskType } from '../src/shared/enums/task-type.enum';

/**
 * Sends every request of the contract to the real API, with a real database,
 * and checks that the answers have what the web needs. The web writes the
 * contract in apps/web/contract.
 */
describe('Contract with the web', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication({ logger: false });
    configureApp(app);
    await app.listen(0, '127.0.0.1');
  });

  afterAll(() => app.close());

  const newAccount = () => {
    const id = randomUUID();
    return { email: `${id}@example.com`, username: `user-${id}` };
  };

  /** Registers a user, so each request starts from its own data. */
  const signUp = async (password: string = randomUUID()) => {
    const account = newAccount();
    const { user, token } = await app
      .get(AuthService)
      .register({ ...account, password });
    return { ...account, userId: user.id, token };
  };

  const cheapestItem = async (userId: number) => {
    const items = await app.get(ShopService).getAvailableEquipment(userId);
    return items.sort((a, b) => a.price - b.price)[0];
  };

  const signUpWithCoins = async () => {
    const { userId, token } = await signUp();
    const item = await cheapestItem(userId);
    await app.get(WalletService).addCoins(userId, item.price, 'Contract test');
    return { userId, token, equipmentId: item.id };
  };

  it('AC-CONTRACT-02: the API meets everything the web expects', async () => {
    const { port } = app.getHttpServer().address() as AddressInfo;

    await new Verifier({
      provider: 'taskmaster-api',
      providerBaseUrl: `http://127.0.0.1:${port}`,
      pactUrls: [
        join(
          __dirname,
          '../../../contracts/taskmaster-web-taskmaster-api.json',
        ),
      ],
      logLevel: 'error',
      // Prepares the data of each request. What it returns replaces the
      // example values of the contract, such as the token or the task's ID.
      stateHandlers: {
        'nobody uses the email or the username': () =>
          Promise.resolve(newAccount()),
        'a registered user': (parameters) =>
          signUp((parameters as { password: string }).password),
        'a signed-in user': () => signUp(),
        'a signed-in user with a pending task': async () => {
          const { userId, token } = await signUp();
          const task = await app.get(TaskService).create(userId, {
            title: 'Contract test',
            type: TaskType.MISSION,
            xpReward: 10,
            coinReward: 5,
          });
          return { token, taskId: task.id };
        },
        'a signed-in user who can pay for an item': signUpWithCoins,
        'a signed-in user who cannot pay for an item': async () => {
          const { userId, token } = await signUp();
          return { token, equipmentId: (await cheapestItem(userId)).id };
        },
        'a signed-in user who owns an item': async () => {
          const { userId, token, equipmentId } = await signUpWithCoins();
          const { id } = await app
            .get(ShopService)
            .purchaseEquipment(userId, equipmentId);
          return { token, userEquipmentId: id };
        },
      },
    }).verifyProvider();
  }, 60_000);
});
