import { type Page, expect, test } from '@playwright/test';

import { nameplateSize } from '../../src/components/nameplate/nameplate.layout';
import { escapes } from './layout';

const open = async (page: Page, id: string, scale = 3, layout = 'wide') => {
  await page.goto(
    `/iframe.html?id=components-nameplate--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`,
  );
  await page.locator('[data-slot=nameplate]').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
};

const plate = (page: Page, name: string) =>
  page
    .locator('[data-slot=nameplate]', { hasText: new RegExp(`^${name}$`) })
    .first();

/** The plate as drawn, not the room it takes */
const drawn = (page: Page, name: string) =>
  plate(page, name).evaluate(root => {
    const { width, height } = root.firstElementChild!.getBoundingClientRect();
    return { width, height };
  });

const SHOWN = [
  [3, 'wide', 5],
  [2.25, 'wide', 5],
  [1.256, 'tall', 9],
] as const;

for (const [scale, layout, letters] of SHOWN)
  test(`is as large at ${scale}x ${layout} as nameplateSize says`, async ({
    page,
  }) => {
    await open(page, 'overview', scale, layout);
    for (const [name, variant] of [
      ['Nadia', 'default'],
      ['Kitchen', 'place'],
      ['Yoghurt', 'special'],
    ] as const) {
      const { width, height } = await drawn(page, name);
      const size = nameplateSize(name, { variant, letters });
      expect(Math.abs(width - size.width * scale)).toBeLessThan(0.1);
      expect(Math.abs(height - size.height * scale)).toBeLessThan(0.1);
    }
  });

test('takes its letters from the element around it', async ({ page }) => {
  await open(page, 'on-a-board');
  const { width } = await drawn(page, 'Kitchen');
  const size = nameplateSize('Kitchen', { variant: 'place', letters: 4 });
  expect(Math.abs(width - size.width * 3)).toBeLessThan(0.1);
});

test('gets smaller letters in a container of any width, never a second line', async ({
  page,
}) => {
  await open(page, 'overview');
  const off = await page.locator('[data-slot=nameplate]').evaluateAll(all => {
    const wrong: string[] = [];
    for (const one of all) {
      const box = one.parentElement!.appendChild(document.createElement('div'));
      box.append(one);
      for (let width = 40; width <= 130; width++) {
        box.style.width = `${width}px`;
        const plate = one.firstElementChild!.getBoundingClientRect();
        const name = one.querySelector(':scope > span > span:last-of-type')!;
        const letters = document.createRange();
        letters.selectNodeContents(name);
        const text = letters.getBoundingClientRect();
        if (
          plate.width > width + 0.1 ||
          text.left < plate.left ||
          text.right > plate.right ||
          letters.getClientRects().length !== 1
        )
          wrong.push(`${one.textContent} in ${width}`);
      }
    }
    return wrong;
  });
  expect(off).toEqual([]);
});

test('is hidden, and the face it is under names the key', async ({ page }) => {
  await open(page, 'cast-with-keys');
  await expect(plate(page, 'Yoghurt4')).toHaveAttribute('aria-hidden', 'true');
  const target = page.getByRole('button', {
    name: 'Yoghurt, the target',
    exact: true,
  });
  await page.keyboard.press('4');
  await expect(target).toHaveAttribute('aria-pressed', 'true');
});

for (const [scale, layout] of [
  [3, 'wide'],
  [1.256, 'tall'],
] as const)
  test(`under faces at ${scale}x ${layout}: one letter size, no plate wider than its face`, async ({
    page,
  }) => {
    await open(page, 'cast-with-keys', scale, layout);
    const all = await page.locator('[data-slot=face]').evaluateAll(faces =>
      faces.map(face => {
        const own = face.querySelector('[data-slot=nameplate] > span')!;
        const portrait = face.querySelector('[data-slot=portrait]')!;
        return {
          size: getComputedStyle(own).fontSize,
          over:
            own.getBoundingClientRect().width -
            portrait.getBoundingClientRect().width,
          widened:
            face.getBoundingClientRect().width -
            portrait.getBoundingClientRect().width,
        };
      }),
    );
    expect(all).toHaveLength(4);
    expect(new Set(all.map(({ size }) => size)).size).toBe(1);
    for (const { over, widened } of all) {
      expect(over).toBeLessThan(0.1);
      expect(widened).toBeLessThan(0.1);
    }
    expect(await escapes(page)).toEqual([]);
  });

const NONE = 'rgba(0, 0, 0, 0)';

test('a face’s plate is darker once dealt with, and has a line below it with the focus', async ({
  page,
}) => {
  await open(page, 'cast-with-keys');
  const look = (name: string) =>
    plate(page, name).evaluate(root => {
      const own = root.firstElementChild!;
      return {
        filter: getComputedStyle(own).filter,
        line: getComputedStyle(own, '::after').backgroundColor,
      };
    });
  expect(await look('Nadia1')).toEqual({ filter: 'none', line: NONE });
  expect(await look('Bo2')).toEqual({ filter: 'brightness(0.8)', line: NONE });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Nadia' })).toBeFocused();
  expect((await look('Nadia1')).line).toBe('rgb(242, 193, 78)');
  expect((await look('Bo2')).line).toBe(NONE);
});

test.describe('by touch', () => {
  test.use({ hasTouch: true });

  test('closes up when its key goes', async ({ page }) => {
    await open(page, 'cast-with-keys');
    await page.keyboard.press('1');
    const before = await drawn(page, 'Bo2');
    await page.getByRole('button', { name: 'Nadia' }).tap();
    await expect(page.locator('kbd')).toHaveCount(0);
    const after = await drawn(page, 'Bo');
    const ratio = after.width / after.height;
    const { width, height } = nameplateSize('Bo');
    expect(before.width / before.height).toBeGreaterThan(ratio);
    expect(ratio).toBeCloseTo(width / height, 1);
  });
});
