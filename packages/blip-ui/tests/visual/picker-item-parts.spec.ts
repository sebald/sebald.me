import { type Page, expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

const story = (id: string, scale: number, layout: string) =>
  `/iframe.html?id=components-picker--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

const SHOTS = [
  {
    name: '3x',
    scale: 3,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  // The smallest wide stage a game shows (`MIN_SCALE`): the stories are
  // screens on a whole stage, which at 1x has no room for their words
  {
    name: 'MIN_SCALE',
    scale: 2.25,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  {
    name: 'tall',
    scale: 402 / 320,
    layout: 'tall',
    viewport: { width: 402, height: 714 },
  },
];

const FIRST_NOTE: Record<string, string | undefined> = {
  'quest-log': "Maud's ferry rope snapped",
  'shop-wares': 'Heals a little.',
};

test('each part is read as a word of its own', async ({ page }) => {
  await page.goto(story('shop-wares', 3, 'wide'));
  const menu = page.getByRole('list', { name: 'Wares' });
  await expect(menu.getByRole('button', { name: 'Tonic 25g' })).toBeVisible();
  await expect(
    menu.getByRole('button', { name: 'Lantern New 12g' }),
  ).toBeVisible();
  // Out of reach is not off: its price is red, the row is not dimmed
  await expect(
    menu.getByRole('button', { name: 'Rope 45g short' }),
  ).toBeEnabled();
  await expect(
    menu.getByRole('button', { name: 'Tent 55g Sold out' }),
  ).toBeDisabled();
});

test('a disabled item dims its parts with its name', async ({ page }) => {
  await page.goto(story('shop-wares', 3, 'wide'));
  const label = page
    .locator('[data-slot=picker-item][data-id=tent] [data-cursor-target]')
    .first();
  await expect(label.locator('[data-slot=picker-item-value]')).toHaveText(
    '55g',
  );
  await expect(label.locator('[data-slot=picker-item-detail]')).toHaveText(
    'Sold out',
  );
  await expect
    .poll(() => label.evaluate(el => Number(getComputedStyle(el).opacity)))
    .toBeCloseTo(0.4, 2);
});

test('the cursor points at the name, not between its lines', async ({
  page,
}) => {
  await page.goto(story('quest-log', 3, 'wide'));
  const item = page.locator('[data-slot=picker-item][data-id=ferry]');
  await expect(item.locator('[data-slot=picker-item-detail]')).toHaveCount(2);
  const { cursor, name } = await item.evaluate(li => {
    const box = (el: Element | Range) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    };
    const target = li.querySelector('[data-cursor-target]')!;
    const range = document.createRange();
    range.selectNodeContents(target.firstChild!);
    return {
      cursor: box(li.querySelector('[data-slot=cursor]')!),
      name: box(range),
    };
  });
  const middle = (b: { top: number; bottom: number }) => (b.top + b.bottom) / 2;
  expect(Math.abs(middle(cursor) - middle(name))).toBeLessThan(2);
});

const lantern = (page: Page, name: string) =>
  page
    .locator('[data-slot=picker-item][data-id=lantern]')
    .evaluate((li, text) => {
      const label = li.querySelector('[data-cursor-target]')!;
      label.firstChild!.textContent = text;
      const range = document.createRange();
      range.selectNodeContents(label.firstChild!);
      const lines = [...range.getClientRects()];
      const middle = (r: DOMRect) => (r.top + r.bottom) / 2;
      const off = (slot: string) =>
        Math.abs(
          middle(
            li.querySelector(`[data-slot=${slot}]`)!.getBoundingClientRect(),
          ) - middle(lines.at(-1)!),
        );
      const frame = li.closest('[data-slot=window]')!.getBoundingClientRect();
      return {
        lines: new Set(lines.map(r => Math.round(r.top))).size,
        mark: off('tag'),
        value: off('picker-item-value'),
        inside: [label, ...label.children].every(
          el => el.getBoundingClientRect().right <= frame.right,
        ),
      };
    }, name);

test('a long name wraps like text: its mark and value on its last line', async ({
  page,
}) => {
  await page.goto(story('shop-wares', 3, 'wide'));
  // A window narrower than the name (it would grow to fit it otherwise)
  await page
    .locator('[data-slot=window]')
    .first()
    .evaluate(el => (el.style.width = '22em'));
  const found = await lantern(page, 'A lantern for the long road north');
  expect(found.lines).toBeGreaterThan(1);
  expect(found.mark).toBeLessThan(4);
  expect(found.value).toBeLessThan(4);
});

test('a word longer than the window breaks inside it', async ({ page }) => {
  await page.goto(story('shop-wares', 3, 'wide'));
  await page
    .locator('[data-slot=window]')
    .first()
    .evaluate(el => (el.style.width = '11em'));
  const found = await lantern(page, 'Unbreakablelanternwordthatneverendsatall');
  expect(found.lines).toBeGreaterThan(1);
  expect(found.inside).toBe(true);
});

test('a loud item’s detail keeps the quiet weight', async ({ page }) => {
  await page.goto(story('quest-log', 3, 'wide'));
  const detail = page
    .locator(
      '[data-slot=picker-item][data-id=ferry] [data-slot=picker-item-detail]',
    )
    .first();
  const weight = await detail.evaluate(el => {
    el.parentElement!.style.fontWeight = '600';
    return getComputedStyle(el).fontWeight;
  });
  expect(weight).toBe('400');
});

for (const shot of SHOTS)
  for (const id of ['quest-log', 'save-slots', 'shop-wares'])
    test(`${id} has its room at ${shot.name}`, async ({ page }) => {
      await page.setViewportSize(shot.viewport);
      await page.goto(story(id, shot.scale, shot.layout));
      await page.locator('[data-slot=picker]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      const note = FIRST_NOTE[id];
      if (note)
        await expect(page.locator('p', { hasText: note })).toBeInViewport();
      expect(await escapes(page)).toEqual([]);
      expect(await cursorRoom(page)).toEqual([]);
    });
