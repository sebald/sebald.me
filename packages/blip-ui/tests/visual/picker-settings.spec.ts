import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * Settings among other rows, as the player sees them: the settings of one
 * list share a label column, each value right after it (on a phone's
 * stage too, where the window spans it), and Back and a plain item keep
 * the whole row; a stepper in a window's rows does the same. Nothing is
 * cut off and every cursor keeps its room. No screenshots, so it runs on
 * any system
 */
const story = (id: string, scale: number, layout: string) =>
  `/iframe.html?id=${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

const SHOTS = [
  {
    name: '3x',
    scale: 3,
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

for (const shot of SHOTS) {
  test.describe(`at ${shot.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(shot.viewport);
    });

    test('every setting has its value right after the longest name', async ({
      page,
    }) => {
      await page.goto(
        story('components-picker--settings-and-items', shot.scale, shot.layout),
      );
      await page.locator('[data-slot=setting]').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const { names, values, px } = await page.evaluate(() => {
        const settings = [...document.querySelectorAll('[data-slot=setting]')];
        const cursor = document.querySelector('[data-slot=cursor]')!;
        return {
          // The name's right edge, the value's left edge, per setting
          names: settings.map(
            el => el.previousElementSibling!.getBoundingClientRect().right,
          ),
          values: settings.map(el => el.getBoundingClientRect().left),
          // A stage pixel, a third of the cursor's width
          px: cursor.getBoundingClientRect().width / 3,
        };
      });
      expect(values.length).toBe(2);
      // One column for the values
      expect(Math.abs(values[0]! - values[1]!)).toBeLessThan(1);
      // Right after the longest name, a gap (4 stage pixels) on
      expect(Math.abs(values[0]! - (Math.max(...names) + 4 * px))).toBeLessThan(
        1.5,
      );
    });

    test('Back and a plain item keep the whole row', async ({ page }) => {
      await page.goto(
        story('components-picker--settings-and-items', shot.scale, shot.layout),
      );
      await page.locator('[data-slot=setting]').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const { back, credits, value, items } = await page.evaluate(() => {
        const target = (id: string) =>
          document
            .querySelector(`[data-id=${id}] [data-cursor-target]`)!
            .getBoundingClientRect();
        return {
          back: target('back'),
          credits: target('credits'),
          value: document
            .querySelector('[data-slot=setting]')!
            .getBoundingClientRect(),
          items: [...document.querySelectorAll('[data-slot=picker-item]')].map(
            li => li.getBoundingClientRect().right,
          ),
        };
      });
      // Their text starts where a setting's name does and spans past the
      // value: the row's width, not the label column's
      expect(back.width).toBeGreaterThan(value.right - back.left - 1);
      expect(Math.abs(back.right - credits.right)).toBeLessThan(1);
      expect(Math.abs(back.right - Math.max(...items))).toBeLessThan(40);
    });

    test('has its room', async ({ page }) => {
      await page.goto(
        story('components-picker--settings-and-items', shot.scale, shot.layout),
      );
      await page.locator('[data-slot=setting]').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(await escapes(page)).toEqual([]);
      expect(await cursorRoom(page)).toEqual([]);
    });

    test('steppers in a window start their values in one column, after the labels', async ({
      page,
    }) => {
      await page.goto(
        story('components-stepper--options', shot.scale, shot.layout),
      );
      await page.locator('[data-slot=stepper]').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const { labels, steppers } = await page.evaluate(() => ({
        labels: [...document.querySelectorAll('[data-slot=field-label]')].map(
          el => el.getBoundingClientRect().right,
        ),
        steppers: [...document.querySelectorAll('[data-slot=stepper]')].map(
          el => el.getBoundingClientRect().left,
        ),
      }));
      expect(steppers.length).toBeGreaterThan(1);
      for (const left of steppers)
        expect(Math.abs(left - steppers[0]!)).toBeLessThan(1);
      expect(steppers[0]!).toBeGreaterThanOrEqual(Math.max(...labels));
    });
  });
}
