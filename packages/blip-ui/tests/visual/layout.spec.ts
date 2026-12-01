import { type Page, expect, test } from '@playwright/test';

import { escapes } from './layout';

/**
 * The layout check itself (`escapes`), on a story with two windows
 * (`buy-and-sell`): a window the stage cuts off is a fault even though the
 * story's box holds the stage, and a list's rows its own scrolling hides
 * are not. No screenshots, so it runs on any system
 */
const open = async (page: Page, scale: number, layout: string) => {
  await page.goto(
    `/iframe.html?id=components-screen--buy-and-sell&viewMode=story&globals=scale:${scale};layout:${layout}`,
  );
  await page.locator('[data-slot=screen]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

test('a window the stage cuts off is a fault', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await open(page, 2.25, 'wide');
  expect(await escapes(page)).toEqual([]);
  // Pushed past the stage's bottom edge, where the stage hides it
  await page
    .locator('[data-slot=window]')
    .first()
    .evaluate(el => (el.style.marginTop = '200px'));
  // The window, once, not every part inside it as well; the cut text
  // its legend shows is the text check's, reported with it
  const parts = (await escapes(page, '#storybook-root', 10)).filter(
    found => !found.startsWith('"'),
  );
  expect(parts).toEqual([
    expect.stringMatching(/^window cut by div\..* by \d+px$/),
  ]);
});

test('rows a list scrolls out of sight are not', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await open(page, 402 / 320, 'tall');
  // Both lists are longer than their room upright, by design
  expect(
    await page
      .getByRole('list', { name: 'Buy' })
      .evaluate(el => el.scrollHeight > el.clientHeight),
  ).toBe(true);
  expect(await escapes(page)).toEqual([]);
});
