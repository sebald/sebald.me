import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * An Empty, as a player and a screen reader get it: it says why where the
 * list would be, the cursor is on a row and never on nothing, the action
 * takes the focus as a row does, and the reason is read with the list's name.
 * No screenshots, so it runs on any system
 */
const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('the reason is read with the list when it is reached', async ({
  page,
}) => {
  await page.goto(story('components-empty--no-quests'));
  const group = page.getByRole('group', { name: 'Quests' });
  await expect(group).toHaveAccessibleDescription(
    'You have no quests yet. Talk to people in town to get one.',
  );
  // A group of its own, not a list with no rows
  await expect(group.getByRole('list', { name: 'Quests' })).toBeVisible();
  // The reason is said once, as the description, never as a live message
  await expect(page.locator('[aria-live]:has-text("no quests")')).toHaveCount(
    0,
  );
});

test('the cursor is on the first row, never on nothing', async ({ page }) => {
  await page.goto(story('components-empty--no-quests'));
  const rows = page.locator('[data-slot=empty] [data-slot=picker-item]');
  await expect(rows).toHaveCount(2);
  const current = page.locator(
    '[data-slot=empty] [data-slot=picker-item] button[aria-current=true]',
  );
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText('Ask around');
});

test('the action takes the focus as a row does, by the keys only', async ({
  page,
}) => {
  await page.goto(story('components-empty--no-quests'));
  const ask = page.getByRole('button', { name: 'Ask around' });
  const back = page.getByRole('button', { name: 'Back' });
  await expect(ask).toHaveAttribute('aria-current', 'true');
  // Opening takes no focus
  await expect(ask).not.toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(back).toBeFocused();
  await expect(back).toHaveAttribute('aria-current', 'true');
  // Round the one-row end, the cursor goes on to the first
  await page.keyboard.press('ArrowDown');
  await expect(ask).toBeFocused();
});

test('a window with no input takes the lines alone, with nothing to focus', async ({
  page,
}) => {
  await page.goto(story('components-empty--overview'));
  const log = page.locator('[data-slot=empty]').first();
  await expect(log).toHaveAccessibleDescription('Nothing has happened yet.');
  await expect(log.getByRole('button')).toHaveCount(0);
  await page.keyboard.press('ArrowDown');
  expect(
    await page.evaluate(() => document.activeElement === document.body),
  ).toBe(true);
});

test('upright, the action spans the width, so a tap anywhere on a row reaches it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await page.goto(story('components-empty--no-quests', 402 / 320, 'tall'));
  const picker = page.locator('[data-slot=empty] [data-slot=picker]');
  const window = page.locator('[data-slot=window-body]');
  const [p, w] = await Promise.all([
    picker.boundingBox(),
    window.boundingBox(),
  ]);
  expect(p!.width).toBeGreaterThan(w!.width * 0.8);
});

test('the shop sells nothing from an empty pack and says why', async ({
  page,
}) => {
  await page.goto(story('patterns-shop--nothing-to-sell'));
  const group = page.getByRole('group', { name: 'Your pack' });
  await expect(group).toHaveAccessibleDescription(
    'Nothing to sell. Your pack is empty. Buy something first, or find loot.',
  );
  await expect(group.getByRole('button', { name: 'Back' })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

for (const shot of [
  {
    name: '3x',
    scale: 3,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  {
    name: 'MIN_SCALE',
    scale: 2.25,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  {
    name: 'a phone upright',
    scale: 402 / 320,
    layout: 'tall',
    viewport: { width: 402, height: 714 },
  },
])
  for (const id of ['components-empty--no-quests', 'components-empty--default'])
    test(`${id} has its room at ${shot.name}`, async ({ page }) => {
      await page.setViewportSize(shot.viewport);
      await page.goto(story(id, shot.scale, shot.layout));
      await expect(page.locator('[data-slot=empty]')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await escapes(page)).toEqual([]);
      expect(await cursorRoom(page)).toEqual([]);
    });
