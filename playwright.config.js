// Browser tests. They run against two made-up schools, so they never depend on a real menu.
import { defineConfig, devices } from '@playwright/test';
const gl = { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } };
export default defineConfig({
  testDir: 'tests/e2e', timeout: 60000, fullyParallel: true, retries: process.env.CI ? 1 : 0, workers: 3, reporter: 'list',
  use: { baseURL: 'http://localhost:4174/', trace: 'retain-on-failure' },
  webServer: { command: 'node scripts/serve.mjs 4174', url: 'http://localhost:4174/', reuseExistingServer: !process.env.CI },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], ...gl } }, { name: 'desktop', use: { ...devices['Desktop Chrome'], ...gl } }]
});
