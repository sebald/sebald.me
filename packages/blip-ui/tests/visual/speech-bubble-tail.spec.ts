import { type Page, expect, test } from '@playwright/test';

import { escapes, story } from './layout';

/** The bubble's edges, and its tail's rows as measured from them, in stage pixels */
const tailOf = (page: Page) =>
  page.locator('[data-slot=speech-bubble]').evaluateAll(all =>
    all.map(bubble => {
      const box = bubble.getBoundingClientRect();
      const unit = document.createElement('span');
      unit.style.cssText = 'position:absolute;width:calc(var(--px) * 100)';
      bubble.append(unit);
      const px = unit.getBoundingClientRect().width / 100;
      unit.remove();
      // The outline and the paper come first, then the tail's rows
      const rows = [...bubble.querySelectorAll(':scope > [aria-hidden]')]
        .slice(2)
        .map(row => row.getBoundingClientRect());
      const out = {
        top: box.top - Math.min(...rows.map(row => row.top)),
        bottom: Math.max(...rows.map(row => row.bottom)) - box.bottom,
        left: box.left - Math.min(...rows.map(row => row.left)),
        right: Math.max(...rows.map(row => row.right)) - box.right,
      };
      return {
        past: Object.fromEntries(
          Object.entries(out).map(([side, by]) => [side, by / px]),
        ),
        middlesX: rows.map(row => (row.left + row.right) / 2),
        middlesY: rows.map(row => (row.top + row.bottom) / 2),
        height: box.height / px,
        // How far each row lies under the next one of its colour, at least
        under: Math.min(
          ...[rows.slice(0, 5), rows.slice(5)].flatMap(colour =>
            colour.slice(1).map((row, i) => {
              const last = colour[i]!;
              const wide =
                Math.min(last.right, row.right) - Math.max(last.left, row.left);
              const high =
                Math.min(last.bottom, row.bottom) - Math.max(last.top, row.top);
              return Math.min(wide, high) / px;
            }),
          ),
        ),
      };
    }),
  );

const SIDES = ['top', 'bottom', 'left', 'right'] as const;

/** The edges the tail could run into where it moves along its own */
const ALONG = {
  top: ['left', 'right'],
  bottom: ['left', 'right'],
  left: ['top', 'bottom'],
  right: ['top', 'bottom'],
} as const;

for (const [scale, layout] of [
  [1, 'wide'],
  [1.75, 'wide'],
  [2.25, 'wide'],
  [3, 'wide'],
  [1.256, 'tall'],
] as const)
  test(`the tail points out of its side alone, clear of the corners, at ${scale}x ${layout}`, async ({
    page,
  }) => {
    if (layout === 'tall')
      await page.setViewportSize({ width: 402, height: 714 });
    await page.goto(story('components-speechbubble--overview', scale, layout));
    await page.locator('[data-slot=speech-bubble]').first().waitFor();
    const tails = await tailOf(page);
    expect(tails).toHaveLength(8);
    for (const [i, { past, middlesX, middlesY, under }] of tails.entries()) {
      const side = SIDES[Math.floor(i / 2)]!;
      expect(past[side], side).toBeCloseTo(5, 1);
      for (const edge of ALONG[side])
        // The corner's steps take two
        expect(past[edge], `${side}, ${edge}`).toBeLessThanOrEqual(-1.95);
      // Only side by side, two rows can round apart
      if (side === 'left' || side === 'right')
        expect(under, side).toBeGreaterThan(0.9);
      const middles = side === 'top' || side === 'bottom' ? middlesX : middlesY;
      expect(Math.max(...middles) - Math.min(...middles), side).toBeLessThan(
        0.1,
      );
    }
    expect(await escapes(page)).toEqual([]);
  });

for (const align of ['start', 'end'])
  test(`an offset too large for a short bubble stops at its far corner, from the ${align}`, async ({
    page,
  }) => {
    for (const side of ['left', 'right'] as const) {
      await page.goto(
        `${story('components-speechbubble--default', 3, 'wide')}&args=side:${side};align:${align};offset:80`,
      );
      await page.locator('[data-slot=speech-bubble]').waitFor();
      const [tail] = await tailOf(page);
      expect(tail!.height).toBeLessThan(80);
      expect(tail!.past[side]).toBeCloseTo(5, 1);
      expect(tail!.past[align === 'start' ? 'bottom' : 'top']).toBeCloseTo(
        -2,
        1,
      );
    }
  });
