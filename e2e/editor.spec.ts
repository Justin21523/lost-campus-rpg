import { test, expect, type Page } from '@playwright/test';

// Phase 7a — editor-surface smoke (not feature coverage): the Editor Hub opens, EVERY tab renders without a
// console error / uncaught exception, and the 🎲 Quest Gen flow (generate → add) works end-to-end. Driven
// entirely via DOM — the editor is reachable in the preview build (isDeveloperToolsEnabled = true). 3D-canvas
// interaction (gizmo drag, clicking NPCs) is out of scope for headless WebGL → covered by a manual checklist.

const totalFromText = (s: string | null): number => parseInt(s?.match(/\d+/)?.[0] ?? '0', 10);

// Backend/asset fetches (e.g. the optional LLM server) can 502/fail in a sandboxed CI without the app being
// broken — the page still boots. We assert against real FRONTEND crashes (uncaught pageerrors + app console
// errors), tolerating pure network-resource noise.
const isBenignError = (e: string): boolean =>
  /Failed to load resource|net::ERR|ERR_CONNECTION|ERR_NETWORK|status of 5\d\d|status of 4\d\d|favicon/i.test(e)
  && !e.startsWith('pageerror:');
const realErrors = (errs: string[]): string[] => errs.filter((e) => !isBenignError(e));

async function openHub(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByLabel('Map')).toBeVisible({ timeout: 30_000 });
  // Enter Edit Mode (the ⚙ Hub button only renders in edit mode). Force-click the corner button — other
  // edit-mode overlays sit nearby and can intercept a normal click.
  await page.keyboard.press('F1');
  const hubBtn = page.locator('button[title="Open the Editor Hub (systems + debug/sim)"]');
  await expect(hubBtn).toBeVisible({ timeout: 10_000 });
  // dispatchEvent fires onClick on the element itself, bypassing hit-testing (a nearby edit-mode overlay
  // covers this bottom-corner button, so a positional click — even force — would land on the overlay).
  await hubBtn.dispatchEvent('click');
  await expect(page.locator('[data-hub]')).toBeVisible({ timeout: 10_000 });
}

test('editor hub: every tab renders without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await openHub(page);

  const tabs = page.getByTestId('hub-tab');
  const count = await tabs.count();
  expect(count, 'editor hub should expose its full tab set').toBeGreaterThan(20);

  for (let i = 0; i < count; i++) {
    const tab = tabs.nth(i);
    const id = await tab.getAttribute('data-tab-id');
    await tab.click();
    await page.waitForTimeout(120); // let the panel body mount
    expect(realErrors(errors), `crash after opening tab "${id}":\n${errors.join('\n')}`).toEqual([]);
  }
});

test('quest generator: generate → add adds quests (no console errors)', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await openHub(page);
  await page.locator('[data-tab-id="questgen"]').click();

  const total = async () => totalFromText(await page.getByTestId('qgen-total').textContent());
  const before = await total();

  await page.getByTestId('qgen-seed').fill('e2e-seed-1');
  await page.getByTestId('qgen-generate').click();
  await expect(page.getByText(/Preview —/)).toBeVisible({ timeout: 10_000 });

  // The seed pools (SEED_NPCS / SEED_AREAS / SEED_ITEMS) are non-empty, so at least one quest should validate.
  const addBtn = page.getByTestId('qgen-add');
  await expect(addBtn).toBeEnabled({ timeout: 10_000 });
  await addBtn.click();
  await expect.poll(total, { timeout: 10_000 }).toBeGreaterThan(before);

  expect(realErrors(errors), `crash during quest-gen flow:\n${errors.join('\n')}`).toEqual([]);
});
