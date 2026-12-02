import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * A Portrait as a player and a screen reader get it: named with its state,
 * hidden when decorative, never a stop for the cursor, on the pixel grid,
 * and placed by a Line and a SpeechBubble through its slot. No screenshots,
 * so it runs on any system
 */
const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=components-portrait--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('a named portrait is an image whose name carries its state', async ({
  page,
}) => {
  await page.goto(story('overview'));
  const portraits = page.locator('[data-slot=portrait]');
  await expect(portraits.first()).toHaveAttribute('role', 'img');
  await expect(
    page.getByRole('img', { name: 'Mira', exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Mira, speaking' }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Mira, fallen' }).first(),
  ).toBeVisible();
});

test('a portrait without a name is hidden from assistive technology', async ({
  page,
}) => {
  // The Default story with its name cleared through the controls' args
  await page.goto(`${story('default')}&args=aria-label:!undefined`);
  const portrait = page.locator('[data-slot=portrait]');
  await expect(portrait).toHaveAttribute('aria-hidden', 'true');
  await expect(portrait).not.toHaveAttribute('role', 'img');
});

test('a state is shown in the frame or the art, not by colour alone', async ({
  page,
}) => {
  await page.goto(story('overview'));
  const frame = (state: string) =>
    page
      .locator(`[data-slot=portrait][data-state=${state}]`)
      .first()
      .locator('> span[aria-hidden]')
      .first();
  const rest = page
    .locator('[data-slot=portrait]:not([data-state])')
    .first()
    .locator('> span[aria-hidden]')
    .first();
  const ring = (el: typeof rest) =>
    el.evaluate(node => {
      const style = getComputedStyle(node);
      return {
        // The lines drawn: Tailwind's empty shadow slots (all zero) are not
        shadows: (
          style.boxShadow.match(/\)\s+(?:-?[\d.]+px\s*){2,4}(?:inset)?/g) ?? []
        ).filter(entry => /[1-9]/.test(entry.replace(/0\.0+/g, ''))).length,
        texture: style.backgroundImage !== 'none',
      };
    });
  expect(await ring(rest)).toEqual({ shadows: 1, texture: false });
  // Speaking: a second line, so the frame is thicker where it was thin
  expect(await ring(frame('speaking'))).toEqual({ shadows: 2, texture: false });
  // Fallen: a texture over the art where there was none
  expect((await ring(frame('fallen'))).texture).toBe(true);
});

test('a portrait is art: no focus stop, and a Tab passes it by', async ({
  page,
}) => {
  await page.goto(story('speaker-line'));
  const portraits = page.locator('[data-slot=portrait]');
  await expect(portraits).toHaveCount(2);
  for (const index of [0, 1]) {
    const focusable = await portraits
      .nth(index)
      .evaluate(
        node =>
          node.tabIndex >= 0 ||
          node.querySelector('a,button,input,[tabindex]') !== null,
      );
    expect(focusable).toBe(false);
  }
});

for (const [scale, layout] of [
  [3, 'wide'],
  [2.25, 'wide'],
  [1.256, 'tall'],
] as const) {
  test(`its frame is whole stage pixels at ${scale}x ${layout}`, async ({
    page,
  }) => {
    await page.goto(story('overview', scale, layout));
    const box = await page
      .locator('[data-slot=portrait]')
      .first()
      .evaluate(node => {
        const unit = parseFloat(
          getComputedStyle(
            node.closest('[data-slot=stage]') ?? document.body,
          ).getPropertyValue('--px'),
        );
        const { width, height } = node.getBoundingClientRect();
        return { width, height, unit };
      });
    // Small is 20 stage pixels square (16 of art, a two pixel frame each side)
    expect(box.width).toBeCloseTo(box.height, 3);
    if (box.unit) expect(box.width / box.unit).toBeCloseTo(20, 3);
  });
}

test('a Line places its portrait at the start of its words', async ({
  page,
}) => {
  await page.goto(story('speaker-line'));
  const line = page.locator('[data-slot=line]').first();
  const portrait = line.locator('[data-slot=portrait]');
  const box = await portrait.boundingBox();
  const lineBox = await line.boundingBox();
  expect(box).not.toBeNull();
  // Inside the line, left of the words that run on beside it
  expect(box!.x).toBeGreaterThanOrEqual(lineBox!.x);
  expect(box!.y + box!.height).toBeLessThanOrEqual(
    lineBox!.y + lineBox!.height + 1,
  );
  const words = line.locator('> span').last();
  const range = await words.evaluate(node => {
    const text = [...node.childNodes].find(n => n.nodeType === Node.TEXT_NODE)!;
    const r = document.createRange();
    r.selectNodeContents(text);
    const first = r.getClientRects()[0]!;
    return { x: first.x };
  });
  expect(range.x).toBeGreaterThan(box!.x + box!.width - 1);
});

test('a SpeechBubble places its portrait inside the bubble, before the words', async ({
  page,
}) => {
  await page.goto(story('speaker-bubble'));
  const bubble = page.locator('[data-slot=speech-bubble]');
  const portrait = bubble.locator('[data-slot=portrait]');
  const bubbleBox = await bubble.boundingBox();
  const box = await portrait.boundingBox();
  expect(box!.x).toBeGreaterThan(bubbleBox!.x);
  expect(box!.x + box!.width).toBeLessThan(bubbleBox!.x + bubbleBox!.width);
});

test('initials show until a picture has loaded, and alone with none', async ({
  page,
}) => {
  await page.goto(story('with-fallback'));
  const [first, second] = [
    page.locator('[data-slot=portrait]').nth(0),
    page.locator('[data-slot=portrait]').nth(1),
  ];
  // The picture replaces the first one's initials once it has loaded
  await expect(first.locator('[data-slot=portrait-image]')).toBeVisible();
  await expect(first.locator('[data-slot=portrait-fallback]')).toHaveCount(0);
  await expect(second.locator('[data-slot=portrait-fallback]')).toHaveText(
    'OD',
  );
});

for (const [id, scale, layout] of [
  ['overview', 3, 'wide'],
  ['overview', 1.256, 'tall'],
  ['speaker-line', 3, 'wide'],
  ['speaker-line', 1.256, 'tall'],
  ['speaker-bubble', 3, 'wide'],
  ['party-card', 3, 'wide'],
  ['party-card', 1.256, 'tall'],
  ['with-fallback', 3, 'wide'],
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
