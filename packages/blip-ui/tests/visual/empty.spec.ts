import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('the list is described by the reason, the cursor is on a row and the action takes the focus by the keys only', async ({
  page,
}) => {
  await page.goto(story('components-empty--no-quests'));
  const ask = page.getByRole('button', { name: 'Ask around' });
  const back = page.getByRole('button', { name: 'Close' });
  const list = page.getByRole('list', { name: 'Quests' });
  await expect(list).toHaveAccessibleDescription(
    'No quests yet. Talk to people in town.',
  );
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
    page.getByRole('button', { name: 'Back to village', exact: true }),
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
      const list = await page.locator('[data-slot=picker]').boundingBox();
      const body = await page.locator('[data-slot=window-body]').boundingBox();
      expect(list!.width).toBeGreaterThan(body!.width * 0.8);
    }
  });
