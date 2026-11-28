import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:4000/widget/index.html',
    reuseExistingServer: !process.env.CI,
  },
  // Un « projet » par ligne de la matrice de compatibilité.
  // Priorité : Chrome et Safari. Firefox est optionnel : npm run test:firefox
  projects: [
    { name: 'chrome',  use: { ...devices['Desktop Chrome'] },  testIgnore: /desktop/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /desktop/ },
    { name: 'safari',  use: { ...devices['Desktop Safari'] },  testIgnore: /desktop/ },
    { name: 'mobile',  use: { ...devices['iPhone 13'] },       testIgnore: /desktop/ },
    { name: 'tablet',  use: { ...devices['iPad (gen 7)'] },    testIgnore: /desktop/ },
    // Appli desktop (Electron) : tourne sur l'OS courant (Windows, macOS ou Linux)
    { name: 'desktop', testMatch: /desktop\.spec/ },
  ],
});
