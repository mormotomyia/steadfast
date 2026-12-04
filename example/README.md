# Example: booking a room

A tiny booking site, checked the way [the concept](../concept/process.md) describes. The domain spec is in plain language. A browser channel runs it through small drivers that use only the interface. Playwright is underneath.

## The cut

Each top-level folder stands for its own repository. Here they sit side by side so you can read them together.

| Folder | Repo | Contains | Reviewed by |
|---|---|---|---|
| [`domain/`](domain/) | **domain** | [the rules](domain/booking.feature), [the domain verbs (port)](domain/hotel.ts), [the steps](domain/steps.ts) | two people |
| [`channels/browser/`](channels/browser/) | **browser channel** | [browser-only rules](channels/browser/channel.md), [the interface](channels/browser/interface.yaml), [the drivers](channels/browser/drivers/), [the adapter](channels/browser/browser-hotel.ts), [the wiring](channels/browser/steps.ts) | one writes, one reviews |
| [`code/`](code/server.js) | **code** | the product | — |
| [`systems/`](systems/start.ts) | **systems** | how to start a fresh product and create valid data | — |

**Dependencies only point up.** `domain/` imports nothing from below. The browser channel imports the domain and plugs its adapter into the domain steps. An API channel would do the same with its own adapter. The `.feature` file, the port and the steps would stay untouched.

The steps live in the domain, not in the channel, because each one only translates a sentence into a domain verb: "Gunther books room 12…" becomes `hotel.book("Gunther", …)`. There is one set of steps for all channels. Only the adapter differs.

Who sees what:

| | domain | channels/browser | code |
|---|---|---|---|
| **Builder (AI)** | reads | reads only `channel.md` and `interface.yaml` | writes |
| **Test author (AI)** | reads | writes | **cannot see** |
| **Humans** | write, decide | review | review |

## How a sentence becomes a click

```
domain/booking.feature            "Gunther books room 12 from 2027-05-03 to 2027-05-05"
        │
domain/steps.ts                   hotel.book("Gunther", { room: "12", … })        translate only
        │
domain/hotel.ts        ══ PORT ══ interface Hotel { book(…) … }                    domain verbs, any channel
────────────────────────────────── the cut ──────────────────────────────────────
channels/browser/browser-hotel.ts BrowserHotel implements Hotel                   the browser adapter
        │
channels/browser/drivers/*.ts     BookingFormDriver.fill(…), .submit()            one small driver per part of the page
        │
channels/browser/interface.yaml   ══ CONTRACT ══ book: { role: button, name: "Book now", level: MUST }
────────────────────────────────── the barrier ──────────────────────────────────
code/server.js                    <button>Book now</button>                       the builder provides it
```

There are two seams, and each has its own kind of interface:

- **The port (`domain/hotel.ts`)** sits between the steps and the adapter. It uses domain verbs and is the same in every channel.
- **The contract (`channels/browser/interface.yaml`)** sits between the drivers and the product. It uses element names and is specific to the browser.

The domain spec never mentions a page or a button. The rule "placing the same order twice creates one booking" holds everywhere. The browser adapter makes it a double click. An API adapter would make it a retry.

## Run it

```bash
npm install
npm test
```

It uses `/usr/bin/chromium` if present, or the browser in `CHROMIUM`. Otherwise run `npx playwright install chromium` first.

`npm test` first runs `bddgen`, which turns the `.feature` file into ordinary Playwright tests in `.features-gen/`. It fails if a sentence in the spec has no matching step.

To look at the product yourself: `npm start`, then open http://localhost:3000. It has no accounts until you create one:

```bash
curl -X POST localhost:3000/api/accounts -d '{"username":"gunther","password":"pw","name":"Gunther"}'
```

## Who checks the tests? Calibration

```bash
npm run calibrate
```

This breaks the product on purpose in known ways (`FAULT=…` in `code/server.js`) and checks that the tests notice. It runs the domain spec once against the real product, which must pass, then once with each fault, which must turn something red.

```
✅ (none)                         no fault (must pass)                 → passed
✅ list-all            feature    shows every booking to everyone      → caught: rule violated at "Then Sebastian does not see Gunther's booking among his bookings"
✅ no-owner-check      feature    opens any booking by its reference   → caught: rule violated at "And Sebastian cannot open Gunther's booking by its reference"
✅ no-dedup            feature    books the same order twice           → caught: rule violated at "Then Gunther has exactly one booking"
✅ rename-book-button  interface  renames "Book now" to "Book"         → caught: interface violation at "When Gunther books room 12 from 2027-05-03 to 2027-05-05"
```

Where a problem can sit, and how it shows up:

| Kind | What is wrong | Who notices | Verdict |
|---|---|---|---|
| **feature** | The product breaks a rule of the domain spec. | A `Then` step | ❌ fail |
| **interface** | The product changed something `interface.yaml` promises, and the interface wasn't changed with it. | A driver can't find what it was promised. | interface violation |
| **driver** | A driver is wrong or incomplete, while product and interface agree. | Nobody here yet | ⚠ test broken |
| **step** | A step doesn't translate its sentence faithfully, for example it skips something the sentence doesn't say. | Nobody here yet | ⚠ test broken |

The faults are seeded in the product, so they can only produce the first two kinds. Without the negative example "Sebastian can neither see nor open Gunther's booking", the first two faults would go through unnoticed.

This is a demonstration of what the tests can catch. A real product has no `FAULT` switches. There, mutation testing in the pipeline does the same automatically, if the pipeline has the source. If you only get a finished image, that's not possible.

## What the builder hears

There are two kinds of failure:

- **A rule is violated:** "*Placing the same order twice creates one booking* is violated". The builder gets the rule, never the test or its data.
- **The interface is broken:** `Interface violation (browser): 'booking-form.book' was not found.` This can be exact, because the interface is public to the builder anyway. It says the builder broke the agreement, not how anything is tested.

To change an element's name, the builder proposes a change to `interface.yaml`, and a human decides.

## Not shown yet

- **The barrier is not enforced yet.** It is only described here. In a real setup the folders are separate repositories with separate permissions, and the AI sessions get no read access to the other side.
- **There is only one channel.** A second adapter, for example `ApiHotel implements Hotel` with its own wiring file, would run the same `.feature` file unchanged.
- **Driver and step problems aren't checked yet.** Calibration only seeds faults in the product. Finding a driver or a step that is itself wrong needs a different check, for example a linter that forbids flow logic in steps.
- **The builder still sees raw Playwright output.** Both kinds of failure show up that way. A small runner that turns a failure into "rule X is violated" for the builder, and hides everything else, is not built yet.
