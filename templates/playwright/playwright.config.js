// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * USEF — Baseline Playwright Configuration for Visual Regression & WCAG 2.2
 * Validação de UI por Viewports: Desktop, Tablet e Mobile
 * Em conformidade com o Artigo VI (Mobile-First) e Artigo X (Acessibilidade WCAG 2.2 AA)
 */
module.exports = defineConfig({
  testDir: './tests/visual',
  snapshotDir: './tests/visual/snapshots',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: '.engineering/reports/playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'Desktop Chrome (1920x1080)',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 }
      },
    },
    {
      name: 'Tablet iPad (768x1024)',
      use: {
        ...devices['iPad (gen 7)'],
        viewport: { width: 768, height: 1024 }
      },
    },
    {
      name: 'Mobile iPhone (375x667)',
      use: {
        ...devices['iPhone SE'],
        viewport: { width: 375, height: 667 }
      },
    },
  ],
});
