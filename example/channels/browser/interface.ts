// Reads the browser interface and turns its names into Playwright locators.
// Drivers find elements ONLY through this file. That keeps them to what the
// interface promises, and away from the code.

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { Locator, Page } from '@playwright/test';

const spec = parse(readFileSync(new URL('./interface.yaml', import.meta.url), 'utf8'));

/** The product doesn't provide what the interface promises. Safe to tell the builder exactly. */
export class InterfaceViolation extends Error {
  constructor(path: string, detail: string) {
    super(`Interface violation (browser): '${path}' ${detail}.`);
    this.name = 'InterfaceViolation';
  }
}

/** A driver asked for something the interface doesn't contain: the test is broken, not the product. */
export class DriverBug extends Error {
  constructor(path: string) {
    super(`Driver bug: '${path}' is not in the browser interface.`);
    this.name = 'DriverBug';
  }
}

function entry(path: string) {
  const [group, key] = path.split('.');
  const e = spec[group]?.[key];
  if (!e) throw new DriverBug(path);
  return e;
}

export function element(page: Page, path: string): Locator {
  const e = entry(path);
  if (e.testid) return page.getByTestId(e.testid);
  if (e.role) return page.getByRole(e.role, { name: e.name, exact: true });
  if (e.label) return page.getByLabel(e.label, { exact: true });
  throw new DriverBug(path);
}

export async function present(page: Page, path: string, timeout = 5000): Promise<Locator> {
  const locator = element(page, path);
  try {
    await locator.first().waitFor({ state: 'visible', timeout });
  } catch {
    throw new InterfaceViolation(path, 'was not found');
  }
  return locator;
}

export function address(path: string, params: Record<string, string> = {}): string {
  return Object.entries(params).reduce((p, [k, v]) => p.replace(`{${k}}`, encodeURIComponent(v)), entry(path).path as string);
}
