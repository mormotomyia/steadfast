import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'domain/*.feature',
  steps: ['domain/steps.ts', 'channels/browser/steps.ts'],
});

// Use a system Chromium if there is one; otherwise run `npx playwright install chromium`.
const systemChromium = process.env.CHROMIUM ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

export default defineConfig({
  testDir,
  reporter: [['list']],
  use: {
    launchOptions: systemChromium ? { executablePath: systemChromium } : {},
    trace: 'retain-on-failure',
  },
});
