import { randomUUID } from 'node:crypto';

export interface Credentials {
  email: string;
  username: string;
  password: string;
}

/** Unique credentials, so tests can run in parallel without sharing data. */
export function newCredentials(): Credentials {
  const id = randomUUID();
  return {
    email: `${id}@example.com`,
    username: `user-${id}`,
    password: `pw-${id}`,
  };
}
