// THE PORT (domain side): what the domain spec can ask, in domain words. It knows nothing
// about browsers. Another channel (an API, an app) would implement the same
// interface, and the same domain spec would run through it unchanged.

export type Order = { room: string; arrival: string; departure: string };

export interface Hotel {
  createAccount(guest: string): Promise<void>;
  logIn(guest: string): Promise<void>;
  /** Books and returns the booking reference from the confirmation. */
  book(guest: string, order: Order): Promise<string>;
  placeSameOrderTwiceAtOnce(guest: string, order: Order): Promise<void>;
  countBookings(guest: string): Promise<number>;
  seesBooking(guest: string, reference: string): Promise<boolean>;
  canOpen(guest: string, reference: string): Promise<boolean>;
  close(): Promise<void>;
}
