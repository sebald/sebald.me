import { type Page, expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=components-portrait--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('named it is an image, unnamed it is hidden, and it is no focus stop', async ({
  page,
}) => {
  await page.goto(story('overview'));
  const named = page.getByRole('img', { name: 'Mira' });
  await expect(named).toHaveCount(30);
  await expect(
    page.locator('[data-slot=portrait][data-state=fallen]'),
  ).toHaveCount(5);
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

const open = async (page: Page, args = '', scale = 3) => {
  await page.goto(`${story('default', scale)}&args=${args}`);
  await portrait(page).waitFor();
};

const portrait = (page: Page) => page.locator('[data-slot=portrait]');

const boxes = (page: Page) =>
  portrait(page).evaluate(root => {
    const [frame, art] = [root, root.firstElementChild!].map(element => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    });
    return { frame, art };
  });

/** Border and outline: how thick and in what colour */
const line = (page: Page) =>
  portrait(page).evaluate(root => {
    const style = getComputedStyle(root);
    return {
      border: `${style.borderWidth} ${style.borderColor}`,
      // Not the shorthand: Chrome's versions order its parts differently
      outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
    };
  });

const chosen = (colour: string) => ({
  border: `3px ${colour}`,
  outline: `3px solid ${colour}`,
});

const YELLOW = 'rgb(242, 193, 78)';

for (const [size, art] of [
  ['small', 16],
  ['compact', 20],
  ['medium', 24],
  ['large', 48],
  ['huge', 72],
] as const)
  test(`${size}: the art has its whole ${art} pixels, the frame round it`, async ({
    page,
  }) => {
    await open(page, `size:${size}`);
    const { frame, art: face } = await boxes(page);
    expect(face!.width).toBe(art * 3);
    expect(face!.height).toBe(art * 3);
    expect(frame!.width).toBe((art + 2) * 3);
  });

test('chosen, its frame turns yellow and nothing moves', async ({ page }) => {
  await open(page);
  const rest = await boxes(page);
  expect((await line(page)).outline).toContain('none');
  await open(page, 'chosen:!true');
  expect(await boxes(page)).toEqual(rest);
  expect(await line(page)).toEqual(chosen(YELLOW));
});

for (const [scale, width] of [
  [1.25, 2.5],
  [1.75, 3.5],
  [2, 2],
  [2.25, 2.25],
])
  test(`chosen at ${scale}x: ${width} px, and nothing moves`, async ({
    page,
  }) => {
    await open(page, '', scale);
    const rest = await boxes(page);
    await open(page, 'chosen:!true', scale);
    expect(await boxes(page)).toEqual(rest);
    // A browser rounds a line down to whole device pixels
    const ratio = await page.evaluate(() => devicePixelRatio);
    expect(
      await portrait(page).evaluate(root =>
        parseFloat(getComputedStyle(root).outlineWidth),
      ),
    ).toBeCloseTo(Math.floor(width! * ratio) / ratio, 2);
  });

test.describe('blink', () => {
  const animations = (page: Page) =>
    portrait(page).evaluate(root => root.getAnimations().length);

  test.use({ reducedMotion: 'no-preference' });

  test('switches a chosen frame between two yellows', async ({ page }) => {
    await open(page, 'chosen:!true;blink:!true');
    const seen = new Set<string>();
    await expect(async () => {
      seen.add((await line(page)).outline);
      expect(seen.size).toBe(2);
    }).toPass({ intervals: [100] });
    expect([...seen].toSorted()).toEqual([
      chosen(YELLOW).outline,
      chosen('rgb(255, 241, 184)').outline,
    ]);
  });

  test('does nothing for one not chosen', async ({ page }) => {
    await open(page, 'blink:!true');
    expect(await animations(page)).toBe(0);
  });

  test('stays lit under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'chosen:!true;blink:!true');
    expect(await animations(page)).toBe(0);
    expect(await line(page)).toEqual(chosen(YELLOW));
  });
});
