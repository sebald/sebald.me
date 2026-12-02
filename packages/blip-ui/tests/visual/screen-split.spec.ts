import { type Page, expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * A `Screen variant="split"` (`two-lists`), as a player and a screen
 * reader get it: two windows side by side on the wide stage and stacked
 * upright, read in the order they are seen, each list scrolling on its
 * own, nothing cut off at the smallest scale a game shows. No
 * screenshots, so it runs on any system
 */
const story = (scale: number, layout: string) =>
  `/iframe.html?id=components-screen--two-lists&viewMode=story&globals=scale:${scale};layout:${layout}`;

const boxes = (page: Page) =>
  page.locator('[data-slot=window]').evaluateAll(windows =>
    windows.map(el => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    }),
  );

const open = async (page: Page, scale: number, layout: string) => {
  await page.goto(story(scale, layout));
  await page.locator('[data-slot=screen]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

test('side by side on the wide stage', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  // `MIN_SCALE`, the smallest wide stage a game shows
  await open(page, 2.25, 'wide');
  const [first, second] = await boxes(page);
  expect(first!.top).toBeCloseTo(second!.top, 0);
  // Each as tall as its rows: Quests, with fewer, ends higher
  expect(second!.bottom).toBeLessThan(first!.bottom);
  expect(second!.left).toBeGreaterThan(first!.right);
  // Each as wide as its rows, together less than the stage
  expect(second!.right).toBeLessThan(960 / 2);
  expect(await escapes(page)).toEqual([]);
  expect(await cursorRoom(page)).toEqual([]);
});

test('one above the other upright', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await open(page, 402 / 320, 'tall');
  const [first, second] = await boxes(page);
  expect(first!.left).toBeCloseTo(second!.left, 0);
  expect(second!.top).toBeGreaterThan(first!.bottom);
  expect(await cursorRoom(page)).toEqual([]);
});

test('read in the order they are seen', async ({ page }) => {
  await open(page, 3, 'wide');
  // Party first, left or above; Quests after it
  const names = await page.getByRole('list').evaluateAll(lists =>
    lists
      .map(list => list.getAttribute('aria-labelledby'))
      .filter(Boolean)
      .map(id => document.getElementById(id!)?.textContent),
  );
  expect(names).toEqual(['Party', 'Quests']);
});

test('each list scrolls on its own', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await open(page, 402 / 320, 'tall');
  const [first, second] = [
    page.getByRole('list', { name: 'Party' }),
    page.getByRole('list', { name: 'Quests' }),
  ];
  // Both are longer than their room upright, by design
  for (const list of [first, second])
    expect(await list.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(
      true,
    );
  await first.evaluate(el => (el.scrollTop = el.scrollHeight));
  expect(await first.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  expect(await second.evaluate(el => el.scrollTop)).toBe(0);
});
