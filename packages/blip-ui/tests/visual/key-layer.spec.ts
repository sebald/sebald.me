import { type Page, expect, test } from '@playwright/test';

const story =
  '/iframe.html?id=patterns-pick-then-edit--give-a-charm&viewMode=story&globals=scale:3';

const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

const stacked = (page: Page) => page.locator('[data-slot=picker-window]');

// A busy page: what waits for the next task waits for a noticeable time
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const later = window.setTimeout.bind(window);
    window.setTimeout = ((run: () => void, wait?: number) =>
      later(run, wait || 400)) as typeof window.setTimeout;
  });
  await page.goto(story);
  await page.locator('[data-slot=picker]').first().waitFor();
  await page.keyboard.press('Enter');
  await stacked(page).waitFor();
});

test('the key that closes a window does nothing else', async ({ page }) => {
  await page.keyboard.press('Escape');
  await expect(stacked(page)).toBeHidden();
  await page.waitForTimeout(600);
  expect(await left(page)).toBe(0);
});

test('the next key is heard at once, however busy the page is', async ({
  page,
}) => {
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(stacked(page)).toBeHidden();
  expect(await left(page)).toBe(1);
});
