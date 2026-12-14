import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * A Portrait as a player and a screen reader get it: an image when named,
 * hidden when not, its state in `data-state`, placed by a Line through its
 * slot, and nothing cut off. No screenshots, so it runs on any system
 */
const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=components-portrait--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('named it is an image, unnamed it is hidden, and it is no focus stop', async ({
  page,
}) => {
  await page.goto(story('overview'));
  const named = page.getByRole('img', { name: 'Mira' });
  await expect(named).toHaveCount(9);
  await expect(
    page.locator('[data-slot=portrait][data-state=fallen]'),
  ).toHaveCount(3);
  expect(await named.first().evaluate(node => node.tabIndex)).toBe(-1);
  await page.goto(`${story('default')}&args=aria-label:!undefined`);
  await expect(page.locator('[data-slot=portrait]')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
});

test('a Line puts its portrait before its words', async ({ page }) => {
  await page.goto(story('speaker-line', 1.256, 'tall'));
  const line = page.locator('[data-slot=line]').first();
  const face = await line.locator('[data-slot=portrait]').boundingBox();
  const words = await line
    .locator('> span')
    .last()
    .evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node.lastChild!);
      return range.getClientRects()[0]!.x;
    });
  expect(words).toBeGreaterThanOrEqual(face!.x + face!.width);
});

for (const [id, scale, layout] of [
  ['overview', 3, 'wide'],
  ['overview', 1.256, 'tall'],
  ['speaker-line', 3, 'wide'],
  ['party-card', 3, 'wide'],
  ['party-card', 1, 'wide'],
  ['overview', 1, 'wide'],
  ['party-card', 1.256, 'tall'],
] as const) {
  test(`${id} at ${scale}x ${layout}: nothing cut off, the cursor has room`, async ({
    page,
  }) => {
    await page.goto(story(id, scale, layout));
    await page.waitForSelector('[data-slot=portrait]');
    expect(await escapes(page)).toEqual([]);
    expect(await cursorRoom(page)).toEqual([]);
  });
}
