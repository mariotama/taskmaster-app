import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../support/users';

export class LoginPage {
  readonly heading: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Welcome Back' });
    this.error = page.getByText('Invalid email or password');
  }

  async open() {
    await this.page.goto('/auth/login');
  }

  async login({ email, password }: Pick<Credentials, 'email' | 'password'>) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}
