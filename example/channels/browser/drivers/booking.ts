import type { Page } from '@playwright/test';
import { address, element, InterfaceViolation, present } from '../interface';

export class BookingDriver {
  constructor(private page: Page) {}

  /** The reference shown after booking. */
  async reference(): Promise<string> {
    return ((await (await present(this.page, 'booking.reference')).textContent()) ?? '').trim();
  }

  /** Opens a booking by its reference. Says whether it was shown or refused. */
  async open(reference: string): Promise<'shown' | 'not-found'> {
    await this.page.goto(address('addresses.booking', { reference }));
    const shown = element(this.page, 'booking.reference');
    const refused = element(this.page, 'booking.not-found');
    try {
      await shown.or(refused).first().waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      throw new InterfaceViolation('booking', 'shows neither booking.reference nor booking.not-found');
    }
    return (await refused.isVisible()) ? 'not-found' : 'shown';
  }
}
