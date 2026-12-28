export interface User {
  email: string;
  username: string;
  password: string;
}

export interface SignedInUser extends User {
  token: string;
}

interface NewTask {
  title: string;
  xpReward: number;
  coinReward: number;
}

/** Unique data, so the tests do not share users. */
export function newUser(): User {
  const id = crypto.randomUUID();
  return {
    email: `${id}@example.com`,
    username: `user-${id}`,
    password: `pw-${id}`,
  };
}

const api = (path: string) => `${Cypress.expose('apiUrl')}/api/v1/${path}`;

Cypress.Commands.add('createUser', () => {
  const user = newUser();
  return cy
    .request('POST', api('auth/register'), user)
    .then(({ body }): SignedInUser => ({ ...user, token: body.data.token }));
});

Cypress.Commands.add('createMission', (user, task) => {
  return cy
    .request({
      method: 'POST',
      url: api('tasks'),
      auth: { bearer: user.token },
      body: { type: 'mission', ...task },
    })
    .then(({ body }): number => body.data.id);
});

Cypress.Commands.add('completeTask', (user, id) => {
  cy.request({
    method: 'POST',
    url: api(`tasks/${id}/complete`),
    auth: { bearer: user.token },
  });
});

Cypress.Commands.add('visitAs', (user, path) => {
  cy.visit(path, {
    onBeforeLoad: (window) =>
      window.localStorage.setItem('auth_token', user.token),
  });
});

declare global {
  // Cypress declares its own types in this namespace
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Registers a new user through the API. */
      createUser(): Chainable<SignedInUser>;
      /** Creates a mission through the API and returns its ID. */
      createMission(user: SignedInUser, task: NewTask): Chainable<number>;
      /** Completes a task through the API. */
      completeTask(user: SignedInUser, id: number): Chainable<void>;
      /** Opens a page with the user's session, without the login form. */
      visitAs(user: SignedInUser, path: string): Chainable<void>;
    }
  }
}
