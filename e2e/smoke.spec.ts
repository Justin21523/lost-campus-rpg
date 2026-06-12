import { test, expect } from '@playwright/test';

// Phase 99 — boot sanity only (not feature coverage): the app loads, the R3F canvas + Dock mount,
// and nothing throws / logs a real frontend error during startup.
// Phase 7a — an optional backend (the LLM server) can 502/fail to load in a sandboxed CI without breaking the
// app; tolerate pure network-resource noise but still fail on real frontend crashes (uncaught pageerrors + app
// console errors).
const isBenignError = (e: string): boolean =>
  /Failed to load resource|net::ERR|ERR_CONNECTION|ERR_NETWORK|status of 5\d\d|status of 4\d\d|favicon/i.test(e)
  && !e.startsWith('pageerror:');

test('app boots cleanly (canvas + dock, no console errors)', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await page.goto('/');

  // The R3F WebGL canvas mounts.
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  // The Dock renders (its buttons carry aria-labels, e.g. "Map").
  await expect(page.getByLabel('Map')).toBeVisible({ timeout: 30_000 });

  expect(errors.filter((e) => !isBenignError(e)), `console errors during boot:\n${errors.join('\n')}`).toEqual([]);
});
