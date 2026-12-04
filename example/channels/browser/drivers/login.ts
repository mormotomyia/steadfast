import type { Page } from '@playwright/test';
import { address, element, present } from '../interface';

export class LoginDriver {
  constructor(private page: Page) {}

  async logIn(username: string, password: string) {
    await this.page.goto(address('addresses.start'));
    await (await present(this.page, 'login.username')).fill(username);
    await (await present(this.page, 'login.password')).fill(password);
    await element(this.page, 'login.submit').click();
  }
}
