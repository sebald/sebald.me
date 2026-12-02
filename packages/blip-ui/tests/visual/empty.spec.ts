import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * An Empty, as a player and a screen reader get it: it says why where the
 * list would be, the cursor is on a row and never on nothing, and the action
 * takes the focus as a row does. No screenshots, so it runs on any system
 */
const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('the reason comes first, the cursor is on a row and the action takes the focus by the keys only', async ({
  page,
}) => {
  await page.goto(story('components-empty--no-quests'));
  const ask = page.getByRole('button', { name: 'Ask around' });
  const back = page.getByRole('button', { name: 'Back' });
  // The reason is text ahead of the action, in reading order
  const reason = page.getByText('You have no quests yet.');
  await expect(reason).toBeVisible();
  const before = await reason.evaluate(
    (line, row) =>
      Boolean(
        line.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    await ask.elementHandle(),
  );
  expect(before).toBe(true);
  // Never on nothing: one cursor, on the first row, and opening takes no focus
  await expect(
    page.locator('[data-slot=empty] button[aria-current=true]'),
  ).toHaveText('Ask around');
  await expect(ask).not.toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(back).toBeFocused();
  await expect(back).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(ask).toBeFocused();
});

test('lines only leave nothing to focus', async ({ page }) => {
  await page.goto(story('components-empty--overview'));
  await expect(page.getByText('Nothing has happened yet.')).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(0);
  await page.keyboard.press('ArrowDown');
  expect(
    await page.evaluate(() => document.activeElement === document.body),
  ).toBe(true);
});

test('the shop says why, and Back stays the cursor', async ({ page }) => {
  await page.goto(story('patterns-shop--nothing-to-sell'));
  await expect(
    page.getByText('Nothing to sell. Your pack is empty.'),
  ).toBeVisible();
  await expect(
    page.getByText('Buy something first, or find loot.'),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Back', exact: true }),
  ).toHaveAttribute('aria-current', 'true');
});

for (const shot of [
  { name: '3x', scale: 3, layout: 'wide', width: 960, height: 600 },
  { name: 'MIN_SCALE', scale: 2.25, layout: 'wide', width: 960, height: 600 },
  {
    name: 'a phone upright',
    scale: 402 / 320,
    layout: 'tall',
    width: 402,
    height: 714,
  },
])
  test(`no-quests has its room at ${shot.name}`, async ({ page }) => {
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.goto(
      story('components-empty--no-quests', shot.scale, shot.layout),
    );
    await expect(page.locator('[data-slot=empty]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await escapes(page)).toEqual([]);
    expect(await cursorRoom(page)).toEqual([]);
    if (shot.layout === 'tall') {
      // Upright the list spans the window, so a tap anywhere on a row reaches it
      const list = await page.locator('[data-slot=picker]').boundingBox();
      const body = await page.locator('[data-slot=window-body]').boundingBox();
      expect(list!.width).toBeGreaterThan(body!.width * 0.8);
    }
  });
