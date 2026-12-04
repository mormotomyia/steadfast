// CALIBRATION: who checks the tests?
//
// Runs the whole domain spec once against the real product, then once per
// seeded fault. A fault the tests don't catch means the tests are too weak.

import { spawnSync } from 'node:child_process';

const faults = {
  '': 'no fault (must pass)',
  'list-all': 'shows every booking to everyone',
  'no-owner-check': 'opens any booking by its reference',
  'no-dedup': 'books the same order twice',
  'rename-book-button': 'renames "Book now" (breaks the interface)',
};

let ok = true;
for (const [fault, what] of Object.entries(faults)) {
  const run = spawnSync('npx', ['playwright', 'test', '--reporter=line'], {
    env: { ...process.env, FAULT: fault },
    encoding: 'utf8',
  });
  const out = run.stdout + run.stderr;
  const failed = run.status !== 0;
  const interface_ = /InterfaceViolation/.test(out);
  const expected = fault === '' ? !failed : failed;
  ok &&= expected;
  const verdict = fault === '' ? (failed ? 'FAILED' : 'passed') : failed ? (interface_ ? 'caught (interface violation)' : 'caught') : 'NOT CAUGHT';
  console.log(`${expected ? '✅' : '❌'} ${(fault || '(none)').padEnd(20)} ${what.padEnd(44)} → ${verdict}`);
}
process.exit(ok ? 0 : 1);
