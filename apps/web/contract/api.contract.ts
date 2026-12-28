import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MatchersV3, PactV3 } from '@pact-foundation/pact';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../src/app/core/auth/auth.service';
import { TokenService } from '../src/app/core/auth/token.service';
import { httpProviders } from '../src/app/core/http/http.providers';
import { TaskService } from '../src/app/features/tasks/services/task.service';
import { TaskType } from '../src/app/shared/models/task.model';
import { ShopService } from '../src/app/shared/services/shop.service';
import { WalletService } from '../src/app/shared/services/wallet.service';
import { environment } from '../src/environments/environment';
import { CONSUMER, CONTRACTS_DIR, PROVIDER } from './contract-file';

const { boolean, eachLike, fromProviderState, integer, like, regex, string } =
  MatchersV3;

/**
 * Each test calls the web's own services against a fake API that Pact starts.
 * If the web sends the expected request and understands the answer, Pact adds
 * both to the contract. The API then has to meet it, in apps/api/test.
 *
 * The answers only have the fields that the web uses, so the API can add,
 * change or remove any other field without breaking the contract.
 */
const api = new PactV3({
  consumer: CONSUMER,
  provider: PROVIDER,
  dir: CONTRACTS_DIR,
  logLevel: 'error',
});

const TOKEN = 'a-valid-token';
const PASSWORD = 'a-long-password';

/** The API puts a real token here when it checks the contract. */
const signedIn = {
  Authorization: fromProviderState('Bearer ${token}', `Bearer ${TOKEN}`),
};
const sendsJson = { 'Content-Type': 'application/json' };

/** Every successful answer has this shape. */
const success = (status: number, data: unknown) => ({
  status,
  headers: { 'Content-Type': regex('application/json.*', 'application/json') },
  body: { success: true, data, timestamp: string('2026-12-28T12:00:00.000Z') },
});

/** The web shows this message to the user. */
const failure = (status: number, message: string) => ({
  status,
  headers: { 'Content-Type': regex('application/json.*', 'application/json') },
  body: { message: string(message) },
});

const user = {
  username: string('ana'),
  level: integer(1),
  currentXp: integer(0),
  xpToNextLevel: integer(100),
};

const task = {
  id: integer(1),
  title: string('Read a book'),
  type: regex('daily|mission', 'mission'),
  isCompleted: boolean(false),
  xpReward: integer(10),
  coinReward: integer(5),
};

const equipment = {
  name: string('Basic Cap'),
  icon: string('https://example.com/cap.png'),
  type: regex('head|body|accessory', 'head'),
  rarity: regex('common|rare|epic', 'common'),
  stats: like({}),
};

/** Runs `call` with the web's services, connected to the fake API. */
const withApi = (call: () => Promise<void>) =>
  api.executeTest(async ({ url }) => {
    environment.apiUrl = `${url}/api/v1`;
    await call();
  });

const signIn = () => TestBed.inject(TokenService).setToken(TOKEN);

beforeEach(() => {
  localStorage.clear();
  TestBed.resetTestingModule();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  TestBed.configureTestingModule({
    providers: [
      httpProviders,
      // An error 401 opens the login page, which these tests don't have
      provideRouter([{ path: '**', children: [] }]),
    ],
  });
});

describe('Account', () => {
  it('AC-CONTRACT-01: registers', () => {
    api
      .given('nobody uses the email or the username')
      .uponReceiving('a registration')
      .withRequest({
        method: 'POST',
        path: '/api/v1/auth/register',
        headers: sendsJson,
        body: {
          email: fromProviderState('${email}', 'ana@example.com'),
          username: fromProviderState('${username}', 'ana'),
          password: PASSWORD,
          // The browser's own, so it depends on the computer
          timezone: string('Europe/Madrid'),
        },
      })
      .willRespondWith(success(201, { token: string(TOKEN), user }));

    return withApi(async () => {
      const auth = TestBed.inject(AuthService);
      await firstValueFrom(
        auth.register({
          email: 'ana@example.com',
          username: 'ana',
          password: PASSWORD,
        })
      );
      expect(auth.currentUser()?.username).toBe('ana');
      expect(TestBed.inject(TokenService).getToken()).toBe(TOKEN);
    });
  });

  it('AC-CONTRACT-01: logs in', () => {
    api
      .given('a registered user', { password: PASSWORD })
      .uponReceiving('a login with the right password')
      .withRequest({
        method: 'POST',
        path: '/api/v1/auth/login',
        headers: sendsJson,
        body: {
          email: fromProviderState('${email}', 'ana@example.com'),
          password: PASSWORD,
        },
      })
      .willRespondWith(success(200, { token: string(TOKEN), user }));

    return withApi(async () => {
      const auth = TestBed.inject(AuthService);
      await firstValueFrom(
        auth.login({ email: 'ana@example.com', password: PASSWORD })
      );
      expect(auth.currentUser()?.level).toBe(1);
      expect(TestBed.inject(TokenService).getToken()).toBe(TOKEN);
    });
  });

  it('AC-CONTRACT-01: is refused with a wrong password', () => {
    api
      .given('a registered user', { password: PASSWORD })
      .uponReceiving('a login with a wrong password')
      .withRequest({
        method: 'POST',
        path: '/api/v1/auth/login',
        headers: sendsJson,
        body: {
          email: fromProviderState('${email}', 'ana@example.com'),
          password: 'not-the-password',
        },
      })
      .willRespondWith({ status: 401 });

    return withApi(async () => {
      const login = TestBed.inject(AuthService).login({
        email: 'ana@example.com',
        password: 'not-the-password',
      });
      await expect(firstValueFrom(login)).rejects.toMatchObject({
        status: 401,
      });
    });
  });

  it('AC-CONTRACT-01: loads the profile of a saved session', () => {
    api
      .given('a signed-in user')
      .uponReceiving('a request for the profile')
      .withRequest({
        method: 'GET',
        path: '/api/v1/auth/me',
        headers: signedIn,
      })
      .willRespondWith(success(200, user));

    return withApi(async () => {
      signIn();
      // Creating the service loads the profile of the saved session
      const auth = TestBed.inject(AuthService);
      await vi.waitFor(() => expect(auth.isAuthenticated()).toBe(true));
      expect(auth.currentUser()?.xpToNextLevel).toBe(100);
    });
  });

  it('AC-CONTRACT-01: forgets a session that is no longer valid', () => {
    api
      .uponReceiving('a request for the profile with an invalid token')
      .withRequest({
        method: 'GET',
        path: '/api/v1/auth/me',
        headers: { Authorization: 'Bearer an-invalid-token' },
      })
      .willRespondWith({ status: 401 });

    return withApi(async () => {
      const tokens = TestBed.inject(TokenService);
      tokens.setToken('an-invalid-token');
      TestBed.inject(AuthService);
      await vi.waitFor(() => expect(tokens.getToken()).toBeNull());
    });
  });
});

describe('Tasks', () => {
  it('AC-CONTRACT-01: lists the tasks', () => {
    api
      .given('a signed-in user with a pending task')
      .uponReceiving('a request for the tasks')
      .withRequest({ method: 'GET', path: '/api/v1/tasks', headers: signedIn })
      .willRespondWith(success(200, eachLike(task)));

    return withApi(async () => {
      signIn();
      const tasks = await firstValueFrom(
        TestBed.inject(TaskService).getAllTasks()
      );
      expect(tasks).toMatchObject([{ title: 'Read a book', type: 'mission' }]);
    });
  });

  it('AC-CONTRACT-01: creates a task', () => {
    const newTask = {
      title: 'Read a book',
      description: '',
      type: TaskType.MISSION,
      xpReward: 10,
      coinReward: 5,
      dueDate: null,
    };
    api
      .given('a signed-in user')
      .uponReceiving('a new task without the optional fields')
      .withRequest({
        method: 'POST',
        path: '/api/v1/tasks',
        headers: { ...signedIn, ...sendsJson },
        body: newTask,
      })
      // The web goes back to the list and doesn't read the answer
      .willRespondWith({ status: 201 });

    return withApi(async () => {
      signIn();
      await firstValueFrom(TestBed.inject(TaskService).createTask(newTask));
    });
  });

  it('AC-CONTRACT-01: completes a task', () => {
    api
      .given('a signed-in user with a pending task')
      .uponReceiving('a request to complete the task')
      .withRequest({
        method: 'POST',
        path: fromProviderState(
          '/api/v1/tasks/${taskId}/complete',
          '/api/v1/tasks/1/complete'
        ),
        headers: signedIn,
        body: {},
      })
      .willRespondWith(
        success(201, {
          xpGained: integer(10),
          coinsGained: integer(5),
          currentXp: integer(10),
          xpToNextLevel: integer(100),
          currentLevel: integer(1),
          leveledUp: boolean(false),
          unlockedAchievements: like([]),
        })
      );

    return withApi(async () => {
      signIn();
      const result = await firstValueFrom(
        TestBed.inject(TaskService).completeTask(1)
      );
      expect(result).toMatchObject({ xpGained: 10, unlockedAchievements: [] });
    });
  });
});

describe('Shop', () => {
  it('AC-CONTRACT-01: shows the coins', () => {
    api
      .given('a signed-in user')
      .uponReceiving('a request for the wallet')
      .withRequest({ method: 'GET', path: '/api/v1/wallet', headers: signedIn })
      .willRespondWith(success(200, { coins: integer(100) }));

    return withApi(async () => {
      signIn();
      const wallet = await firstValueFrom(
        TestBed.inject(WalletService).getWallet()
      );
      expect(wallet.coins).toBe(100);
    });
  });

  it('AC-CONTRACT-01: shows the items for sale', () => {
    api
      .given('a signed-in user')
      .uponReceiving('a request for the items for sale')
      .withRequest({ method: 'GET', path: '/api/v1/shop', headers: signedIn })
      .willRespondWith(
        success(
          200,
          eachLike({
            ...equipment,
            id: integer(1),
            description: string('A simple cap'),
            price: integer(50),
            requiredLevel: integer(1),
          })
        )
      );

    return withApi(async () => {
      signIn();
      const items = await firstValueFrom(
        TestBed.inject(ShopService).getShopCatalog()
      );
      expect(items).toMatchObject([{ name: 'Basic Cap', price: 50 }]);
    });
  });

  const purchase = {
    method: 'POST',
    path: fromProviderState(
      '/api/v1/shop/purchase/${equipmentId}',
      '/api/v1/shop/purchase/1'
    ),
    headers: signedIn,
    body: {},
  };

  it('AC-CONTRACT-01: buys an item', () => {
    api
      .given('a signed-in user who can pay for an item')
      .uponReceiving('a purchase with enough coins')
      .withRequest(purchase)
      .willRespondWith(success(201, { equipment: { name: equipment.name } }));

    return withApi(async () => {
      signIn();
      const { equipment } = await firstValueFrom(
        TestBed.inject(ShopService).purchaseEquipment(1)
      );
      expect(equipment.name).toBe('Basic Cap');
    });
  });

  it('AC-CONTRACT-01: explains why an item cannot be bought', () => {
    api
      .given('a signed-in user who cannot pay for an item')
      .uponReceiving('a purchase without enough coins')
      .withRequest(purchase)
      .willRespondWith(failure(400, 'Insufficient funds'));

    return withApi(async () => {
      signIn();
      const purchase = TestBed.inject(ShopService).purchaseEquipment(1);
      await expect(firstValueFrom(purchase)).rejects.toMatchObject({
        status: 400,
        error: { message: 'Insufficient funds' },
      });
    });
  });

  it('AC-CONTRACT-01: shows the inventory', () => {
    api
      .given('a signed-in user who owns an item')
      .uponReceiving('a request for the inventory')
      .withRequest({
        method: 'GET',
        path: '/api/v1/shop/inventory',
        headers: signedIn,
      })
      .willRespondWith(
        success(
          200,
          eachLike({
            id: integer(1),
            isEquipped: boolean(false),
            acquiredAt: string('2026-12-28T12:00:00.000Z'),
            equipment,
          })
        )
      );

    return withApi(async () => {
      signIn();
      const items = await firstValueFrom(
        TestBed.inject(ShopService).getUserInventory()
      );
      expect(items).toMatchObject([{ equipment: { name: 'Basic Cap' } }]);
    });
  });

  it('AC-CONTRACT-01: equips an item', () => {
    api
      .given('a signed-in user who owns an item')
      .uponReceiving('a request to equip the item')
      .withRequest({
        method: 'POST',
        path: fromProviderState(
          '/api/v1/shop/equip/${userEquipmentId}',
          '/api/v1/shop/equip/1'
        ),
        headers: signedIn,
        body: {},
      })
      .willRespondWith(success(201, { equipment: { name: equipment.name } }));

    return withApi(async () => {
      signIn();
      const item = await firstValueFrom(
        TestBed.inject(ShopService).equipItem(1)
      );
      expect(item.equipment.name).toBe('Basic Cap');
    });
  });
});
