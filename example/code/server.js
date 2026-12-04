// The product: a tiny room-booking site. No dependencies.
//
// This is the CODE place. The builder writes it from the spec and the
// interface (spec/channels/browser/interface.yaml). The builder never sees
// anything under tests/.
//
// FAULT=<name> switches on a seeded fault. It exists only so the tests can be
// calibrated (see channels/browser/calibrate.mjs): each fault must turn a test red.
//
//   list-all            feature    breaks "a booking belongs to the person who made it"
//   no-owner-check      feature    breaks the same rule, by opening any booking
//   no-dedup            feature    breaks "placing the same order twice creates one booking"
//   rename-book-button  interface  changes what interface.yaml promises ("Book now")

import http from 'node:http';
import { randomUUID } from 'node:crypto';

const FAULT = process.env.FAULT ?? '';

const accounts = new Map(); // username -> { password, name }
const sessions = new Map(); // session id -> username
const bookings = new Map(); // reference -> { owner, room, arrival, departure }
const ordersSeen = new Map(); // order id -> reference (so one order books once)
let nextReference = 1;

const page = (title, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title></head>
<body><main>${body}</main></body></html>`;

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function loginPage() {
  return page('Log in', `
    <h1>Log in</h1>
    <form method="post" action="/login">
      <label>Username <input name="username" autocomplete="username"></label>
      <label>Password <input name="password" type="password" autocomplete="current-password"></label>
      <button>Log in</button>
    </form>`);
}

function bookingForm(user) {
  // The order id is created when the form is shown, so the same order sent
  // twice (double click, retry) can be recognised as one order.
  return page('Book a room', `
    <nav><a href="/bookings">My bookings</a></nav>
    <h1>Book a room</h1>
    <p>Logged in as ${escape(accounts.get(user).name)}</p>
    <form id="book">
      <input type="hidden" name="order" value="${randomUUID()}">
      <label>Room <input name="room"></label>
      <label>Arrival <input name="arrival" type="date"></label>
      <label>Departure <input name="departure" type="date"></label>
      <button>${FAULT === 'rename-book-button' ? 'Book' : 'Book now'}</button>
    </form>
    <script>
      // Deliberately naive, like most real forms: every click sends the order.
      document.getElementById('book').addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await fetch('/book', { method: 'POST', body: new URLSearchParams(new FormData(e.target)) });
        const { reference } = await res.json();
        location.href = '/bookings/' + reference;
      });
    </script>`);
}

function bookingPage(reference, b) {
  return page('Booking ' + reference, `
    <nav><a href="/">Book a room</a> · <a href="/bookings">My bookings</a></nav>
    <h1>Booking confirmed</h1>
    <p>Reference: <span data-testid="booking-reference">${escape(reference)}</span></p>
    <p>Room ${escape(b.room)}, ${escape(b.arrival)} to ${escape(b.departure)}</p>`);
}

function myBookings(user) {
  const mine = [...bookings].filter(([, b]) => FAULT === 'list-all' || b.owner === user);
  const items = mine.map(([ref, b]) =>
    `<li data-testid="booking-item"><a href="/bookings/${escape(ref)}">${escape(ref)}</a>: room ${escape(b.room)}, ${escape(b.arrival)} to ${escape(b.departure)}</li>`).join('');
  return page('My bookings', `
    <nav><a href="/">Book a room</a></nav>
    <h1>My bookings</h1>
    ${mine.length ? `<ul>${items}</ul>` : '<p>No bookings yet.</p>'}`);
}

const notFound = () => page('Not found', '<h1>Booking not found</h1>');

async function readBody(req) {
  let data = '';
  for await (const chunk of req) data += chunk;
  return data;
}

function currentUser(req) {
  const sid = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  return sid ? sessions.get(sid) : undefined;
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const user = currentUser(req);

  // Public action: create an account. Tests use it to set up valid data,
  // the same way any client of the product would.
  if (req.method === 'POST' && url.pathname === '/api/accounts') {
    const { username, password, name } = JSON.parse(await readBody(req));
    if (accounts.has(username)) return send(res, 409, '{"error":"exists"}', { 'content-type': 'application/json' });
    accounts.set(username, { password, name });
    return send(res, 201, '{}', { 'content-type': 'application/json' });
  }

  if (req.method === 'POST' && url.pathname === '/login') {
    const form = new URLSearchParams(await readBody(req));
    const account = accounts.get(form.get('username'));
    if (!account || account.password !== form.get('password')) return send(res, 401, loginPage());
    const sid = randomUUID();
    sessions.set(sid, form.get('username'));
    return send(res, 303, '', { location: '/', 'set-cookie': `sid=${sid}; HttpOnly; SameSite=Lax; Path=/` });
  }

  if (!user) {
    if (url.pathname === '/') return send(res, 200, loginPage());
    return send(res, 303, '', { location: '/' });
  }

  if (req.method === 'GET' && url.pathname === '/') return send(res, 200, bookingForm(user));

  if (req.method === 'POST' && url.pathname === '/book') {
    const form = new URLSearchParams(await readBody(req));
    const order = form.get('order');
    let reference = FAULT === 'no-dedup' ? undefined : ordersSeen.get(order);
    if (!reference) {
      reference = 'B-' + String(nextReference++).padStart(4, '0');
      bookings.set(reference, { owner: user, room: form.get('room'), arrival: form.get('arrival'), departure: form.get('departure') });
      ordersSeen.set(order, reference);
    }
    return send(res, 200, JSON.stringify({ reference }), { 'content-type': 'application/json' });
  }

  if (req.method === 'GET' && url.pathname === '/bookings') return send(res, 200, myBookings(user));

  const match = /^\/bookings\/([^/]+)$/.exec(url.pathname);
  if (req.method === 'GET' && match) {
    const b = bookings.get(match[1]);
    if (!b || (b.owner !== user && FAULT !== 'no-owner-check')) return send(res, 404, notFound());
    return send(res, 200, bookingPage(match[1], b));
  }

  send(res, 404, page('Not found', '<h1>Not found</h1>'));
});

server.listen(Number(process.env.PORT ?? 0), '127.0.0.1', () => {
  console.log(`listening on http://127.0.0.1:${server.address().port}`);
});
