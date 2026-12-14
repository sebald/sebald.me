import { expect, test } from '@playwright/test';

import { SHOTS, cursorRoom, escapes, story } from './layout';

/**
 * Settings among other rows, as the player sees them: the settings of one
 * list share a label column, each value right after it (on a phone's
 * stage too, where the window spans it), and Back and a plain item keep
 * the whole row; a stepper in a window's rows does the same. Nothing is
 * cut off and every cursor keeps its room. No screenshots, so it runs on
 * any system
 */
for (const shot of SHOTS) {
  test(`settings and items share a label column at ${shot.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(shot.viewport);
    await page.goto(
      story('components-picker--settings-and-items', shot.scale, shot.layout),
    );
    await page.locator('[data-slot=setting]').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const measured = await page.evaluate(() => {
      const settings = [...document.querySelectorAll('[data-slot=setting]')];
      const target = (id: string) =>
        document
          .querySelector(`[data-id=${id}] [data-cursor-target]`)!
          .getBoundingClientRect();
      return {
        // The name's right edge and the value's left edge, per setting
        names: settings.map(
          el => el.previousElementSibling!.getBoundingClientRect().right,
        ),
        values: settings.map(el => el.getBoundingClientRect().left),
        valueRight: Math.max(
          ...settings.map(el => el.getBoundingClientRect().right),
        ),
        // A stage pixel, a third of the cursor's width
        px:
          document.querySelector('[data-slot=cursor]')!.getBoundingClientRect()
            .width / 3,
        back: target('back'),
        credits: target('credits'),
      };
    });
    const { names, values, px, back, credits } = measured;
    expect(values.length).toBe(2);
    // One column for the values, a gap (4 stage pixels) after the longest name
    expect(Math.abs(values[0]! - values[1]!)).toBeLessThan(1);
    expect(Math.abs(values[0]! - (Math.max(...names) + 4 * px))).toBeLessThan(
      1.5,
    );
    // Back and a plain item keep the whole row: past the value, to one edge
    expect(back.right).toBeGreaterThan(measured.valueRight);
    expect(Math.abs(back.right - credits.right)).toBeLessThan(1);
    // Nothing cut off, every cursor with its room
    expect(await escapes(page)).toEqual([]);
    expect(await cursorRoom(page)).toEqual([]);
  });

  test(`steppers in a window start their values in one column, after the labels at ${shot.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(shot.viewport);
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
}
