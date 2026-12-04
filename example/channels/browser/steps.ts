// BROWSER CHANNEL WIRING: plugs the browser adapter into the domain steps.
//
// The dependency points up: this channel imports the domain, never the other
// way round. An API channel would have its own file like this one, giving
// the same domain steps an ApiHotel instead.

import { test as base } from 'playwright-bdd';
import { defineDomainSteps, domainFixtures, type DomainFixtures } from '../../domain/steps';
import { startSystem, type System } from '../../systems/start';
import { BrowserHotel } from './browser-hotel';

export const test = base.extend<DomainFixtures & { system: System }>({
  ...domainFixtures,
  system: async ({}, use) => {
    const system = await startSystem();
    await use(system);
    await system.stop();
  },
  hotel: async ({ browser, system }, use) => {
    const hotel = new BrowserHotel(browser, system);
    await use(hotel);
    await hotel.close();
  },
});

defineDomainSteps(test);
