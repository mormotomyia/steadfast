// DOMAIN STEPS: the executable half of the domain spec.
//
// Each step translates one sentence of booking.feature into a call on the
// port (hotel.ts). There are no selectors, no branches and no shortcuts. Any
// flow lives in the .feature file, where people read it.
//
// This file imports nothing from a channel. Each channel calls
// defineDomainSteps() with its own `hotel`, so the same steps run through the
// browser, an API or anything else.

import { expect, type TestType } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import type { Hotel } from './hotel';

export type DomainFixtures = { hotel: Hotel; booked: Map<string, string> };

/** Remembers which booking each guest made during one scenario. */
export const domainFixtures = {
  booked: async ({}, use: (m: Map<string, string>) => Promise<void>) => use(new Map()),
};

const order = (room: number, arrival: string, departure: string) => ({ room: String(room), arrival, departure });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function defineDomainSteps(test: TestType<DomainFixtures & any, any>) {
  const { Given, When, Then } = createBdd(test);

  Given('{word} has an account', async ({ hotel }, guest: string) => {
    await hotel.createAccount(guest);
  });

  Given('{word} is logged in', async ({ hotel }, guest: string) => {
    await hotel.logIn(guest);
  });

  // One step, one thing. "has booked" only books. Being logged in is its own
  // step in the .feature file, so it can be seen.
  Given('{word} has booked room {int} from {word} to {word}', async ({ hotel, booked }, guest: string, room: number, arrival: string, departure: string) => {
    booked.set(guest, await hotel.book(guest, order(room, arrival, departure)));
  });

  When('{word} books room {int} from {word} to {word}', async ({ hotel, booked }, guest: string, room: number, arrival: string, departure: string) => {
    booked.set(guest, await hotel.book(guest, order(room, arrival, departure)));
  });

  When('{word} places the same order for room {int} from {word} to {word} twice at once', async ({ hotel }, guest: string, room: number, arrival: string, departure: string) => {
    await hotel.placeSameOrderTwiceAtOnce(guest, order(room, arrival, departure));
  });

  Then('{word} has a confirmation for that booking', async ({ booked }, guest: string) => {
    expect(booked.get(guest), `${guest} should have a booking reference`).toBeTruthy();
  });

  Then('{word} sees that booking among his bookings', async ({ hotel, booked }, guest: string) => {
    expect(await hotel.seesBooking(guest, booked.get(guest)!)).toBe(true);
  });

  Then("{word} does not see {word}'s booking among his bookings", async ({ hotel, booked }, guest: string, owner: string) => {
    expect(await hotel.seesBooking(guest, booked.get(owner)!)).toBe(false);
  });

  Then("{word} cannot open {word}'s booking by its reference", async ({ hotel, booked }, guest: string, owner: string) => {
    expect(await hotel.canOpen(guest, booked.get(owner)!)).toBe(false);
  });

  Then('{word} has exactly one booking', async ({ hotel }, guest: string) => {
    expect(await hotel.countBookings(guest)).toBe(1);
  });
}
