import { test, expect } from '@playwright/test';

// Phase 99 — boot sanity only (not feature coverage): the app loads, the R3F canvas + Dock mount,
// and nothing throws / logs a console error during startup.
test('app boots cleanly (canvas + dock, no console errors)', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await page.goto('/');

  // The R3F WebGL canvas mounts.
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  // The Dock renders (its buttons carry aria-labels, e.g. "Map").
  await expect(page.getByLabel('Map')).toBeVisible({ timeout: 30_000 });

  expect(errors, `console errors during boot:\n${errors.join('\n')}`).toEqual([]);
});
