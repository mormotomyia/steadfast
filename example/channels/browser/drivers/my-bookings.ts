import type { Page } from '@playwright/test';
import { address, element, present } from '../interface';

export class MyBookingsDriver {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto(address('addresses.start'));
    await (await present(this.page, 'my-bookings.open')).click();
    await present(this.page, 'my-bookings.heading');
  }

  async count(): Promise<number> {
    return element(this.page, 'my-bookings.item').count();
  }

  async contains(reference: string): Promise<boolean> {
    return (await element(this.page, 'my-bookings.item').filter({ hasText: reference }).count()) > 0;
  }
}
