import { expect, test } from '@playwright/test';

import { SHOTS, story } from './layout';

/**
 * A `ScreenTitle` sizes its letters to the stage (17 characters in the tall
 * stage's larger ones), so in a `Screen` it has the stage's whole width, and
 * the line under it keeps the screen's inset. No screenshots, so it runs on
 * any system
 */
for (const { name, scale, layout, viewport } of SHOTS)
  test(`${name}: a screen's title spans the stage, its line doesn't`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(story('components-screen--default', scale, layout));
    const title = page.locator('[data-slot=screen-title]');
    await title.waitFor();
    const room = await title.evaluate(node => {
      const screen = node.closest('[data-slot=screen]')!;
      const outer = screen.getBoundingClientRect();
      const inner = node.getBoundingClientRect();
      const line = document.createRange();
      line.selectNodeContents(node.querySelector('p')!);
      const words = line.getBoundingClientRect();
      const edge = Number.parseFloat(getComputedStyle(screen).paddingLeft);
      return {
        left: inner.left - outer.left,
        right: outer.right - inner.right,
        edge,
        line: Math.min(words.left - outer.left, outer.right - words.right),
      };
    });
    expect(Math.abs(room.left)).toBeLessThan(0.5);
    expect(Math.abs(room.right)).toBeLessThan(0.5);
    expect(room.edge).toBeGreaterThan(0);
    expect(room.line).toBeGreaterThanOrEqual(room.edge - 0.5);
  });
