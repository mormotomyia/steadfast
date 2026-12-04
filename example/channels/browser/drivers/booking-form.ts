import type { Page } from '@playwright/test';
import { address, present } from '../interface';
import type { Order } from '../../../domain/hotel';

export class BookingFormDriver {
  constructor(private page: Page) {}

  async fill(order: Order) {
    await this.page.goto(address('addresses.start'));
    await (await present(this.page, 'booking-form.room')).fill(order.room);
    await (await present(this.page, 'booking-form.arrival')).fill(order.arrival);
    await (await present(this.page, 'booking-form.departure')).fill(order.departure);
  }

  async submit() {
    await (await present(this.page, 'booking-form.book')).click();
  }

  /** The browser's way of placing the same order twice at once. */
  async submitTwiceAtOnce() {
    await (await present(this.page, 'booking-form.book')).dblclick();
  }
}
