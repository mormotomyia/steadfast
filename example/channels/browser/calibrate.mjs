// CALIBRATION: who checks the tests?
//
// Runs the whole domain spec once against the real product, then once per
// seeded fault. A fault the tests don't catch means the tests are too weak.
//
// Where a problem can sit, and how it shows up:
//
//   feature    The product breaks a rule of the domain spec. Steps and
//              drivers work; a Then step fails.              → ❌ fail
//   interface  The product changed something interface.yaml promises, and
//              the interface wasn't changed with it. A driver can't find
//              what it was promised.                         → interface violation
//   driver     A driver is wrong or incomplete, while product and interface
//              agree (e.g. a driver method missing).          → ⚠ test broken
//   step       A step doesn't translate its sentence faithfully (e.g. it
//              skips something the sentence doesn't say).    → ⚠ test broken
//
// The faults below are seeded in the PRODUCT, so they can only produce the
// first two kinds. Driver and step problems live on the test side and need a
// different check (see "Not shown yet" in the README).

import { spawnSync } from 'node:child_process';

const faults = [
  { fault: '', kind: '', what: 'no fault (must pass)' },
  { fault: 'list-all', kind: 'feature', what: 'shows every booking to everyone' },
  { fault: 'no-owner-check', kind: 'feature', what: 'opens any booking by its reference' },
  { fault: 'no-dedup', kind: 'feature', what: 'books the same order twice' },
  { fault: 'rename-book-button', kind: 'interface', what: 'renames "Book now" to "Book"' },
];

let ok = true;
for (const { fault, kind, what } of faults) {
  const run = spawnSync('npx', ['playwright', 'test', '--reporter=line'], {
    env: { ...process.env, FAULT: fault },
    encoding: 'utf8',
  });
  const out = run.stdout + run.stderr;
  const failed = run.status !== 0;
  const expected = fault === '' ? !failed : failed;
  ok &&= expected;

  let verdict;
  if (fault === '') verdict = failed ? 'FAILED' : 'passed';
  else if (!failed) verdict = 'NOT CAUGHT';
  else {
    const how = /InterfaceViolation/.test(out) ? 'interface violation' : 'rule violated';
    const step = /› ((?:Given|When|Then|And) [^\n]+?)\s*$/m.exec(out)?.[1];
    verdict = `caught: ${how}${step ? ` at "${step}"` : ''}`;
  }
  console.log(`${expected ? '✅' : '❌'} ${(fault || '(none)').padEnd(19)} ${kind.padEnd(10)} ${what.padEnd(36)} → ${verdict}`);
}
process.exit(ok ? 0 : 1);
