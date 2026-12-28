import type { Page } from '@playwright/test';
import type { Credentials } from '../support/users';

export class RegisterPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/auth/register');
  }

  async register({ username, email, password }: Credentials) {
    await this.page.getByLabel('Username').fill(username);
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Create Account' }).click();
  }
}
