import { defineConfig, devices } from '@playwright/test';

// Phase 99 — one lightweight headless boot smoke test (opt-in: `npm run smoke`). NOT part of the
// build gate. Builds + serves the production preview and checks the app boots cleanly. Requires a
// one-time `npx playwright install chromium`. SwiftShader flags give software WebGL in headless.
const PORT = 4173;

export default defineConfig({
  testDir: './e2e',
  timeout: 150_000, // generous — the editor-hub sweep visits ~28 tabs under software WebGL with the campus content loaded
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, headless: true },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
      },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
