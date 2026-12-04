// THE ADAPTER for the browser channel: implements the port with the small
// drivers. Each guest gets their own browser context, like their own device.

import type { Browser, BrowserContext, Page } from '@playwright/test';
import { createAccount, credentialsOf, type System } from '../../systems/start';
import type { Hotel, Order } from '../../domain/hotel';
import { LoginDriver } from './drivers/login';
import { BookingFormDriver } from './drivers/booking-form';
import { BookingDriver } from './drivers/booking';
import { MyBookingsDriver } from './drivers/my-bookings';

export class BrowserHotel implements Hotel {
  private contexts = new Map<string, BrowserContext>();
  private pages = new Map<string, Page>();

  constructor(private browser: Browser, private system: System) {}

  private async pageOf(guest: string): Promise<Page> {
    let page = this.pages.get(guest);
    if (!page) {
      const context = await this.browser.newContext({ baseURL: this.system.baseURL });
      page = await context.newPage();
      this.contexts.set(guest, context);
      this.pages.set(guest, page);
    }
    return page;
  }

  async createAccount(guest: string) {
    await createAccount(this.system, guest);
  }

  async logIn(guest: string) {
    const { username, password } = credentialsOf(guest);
    await new LoginDriver(await this.pageOf(guest)).logIn(username, password);
  }

  async book(guest: string, order: Order) {
    const page = await this.pageOf(guest);
    const form = new BookingFormDriver(page);
    await form.fill(order);
    await form.submit();
    return new BookingDriver(page).reference();
  }

  async placeSameOrderTwiceAtOnce(guest: string, order: Order) {
    const page = await this.pageOf(guest);
    const form = new BookingFormDriver(page);
    await form.fill(order);
    await form.submitTwiceAtOnce();
    await new BookingDriver(page).reference(); // wait until the order went through
  }

  async countBookings(guest: string) {
    const list = new MyBookingsDriver(await this.pageOf(guest));
    await list.open();
    return list.count();
  }

  async seesBooking(guest: string, reference: string) {
    const list = new MyBookingsDriver(await this.pageOf(guest));
    await list.open();
    return list.contains(reference);
  }

  async canOpen(guest: string, reference: string) {
    return (await new BookingDriver(await this.pageOf(guest)).open(reference)) === 'shown';
  }

  async close() {
    for (const context of this.contexts.values()) await context.close();
  }
}
