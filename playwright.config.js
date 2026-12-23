// Browser tests. They run against two made-up schools, so they never depend on a real menu.
import { defineConfig, devices } from '@playwright/test';
const gl = { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } };
export default defineConfig({
  testDir: 'tests/e2e', timeout: process.env.CI ? 150000 : 60000, expect: { timeout: process.env.CI ? 20000 : 5000 }, fullyParallel: true, retries: process.env.CI ? 1 : 0, workers: process.env.CI ? 2 : 3, reporter: 'list',
  use: { baseURL: 'http://localhost:4174/', trace: 'on-first-retry' },
  webServer: { command: 'node scripts/serve.mjs 4174', url: 'http://localhost:4174/', reuseExistingServer: !process.env.CI },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], ...gl } }, { name: 'desktop', use: { ...devices['Desktop Chrome'], ...gl } }]
});
