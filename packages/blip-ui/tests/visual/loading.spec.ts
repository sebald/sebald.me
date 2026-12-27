import { type Page, expect, test } from '@playwright/test';

import { FULL_WEEK } from '../../src/components/loading/full-week';
import { escapes, story } from './layout';

const WEEK = 'components-loading--full-week';
const loading = (page: Page) => page.locator('[data-slot=loading]');

/** Holds the round `ms` after the first paint, and says which cues show */
const showing = (page: Page, ms: number) =>
  loading(page).evaluate((root, now) => {
    for (const animation of root.getAnimations({ subtree: true })) {
      animation.pause();
      animation.currentTime = now;
    }
    return [...root.querySelectorAll('g')]
      .filter(cue => {
        const { visibility, fillOpacity } = getComputedStyle(cue);
        return visibility === 'visible' && fillOpacity === '1';
      })
      .map(cue => cue.outerHTML.replace(/ style="animation[^"]*"/, ''))
      .join('');
  }, ms);

test('waits half a second, so a fast load never shows it', async ({ page }) => {
  await page.goto(story(WEEK, 3, 'wide'));
  await loading(page).waitFor();
  await showing(page, 480);
  await expect(loading(page)).toHaveCSS('opacity', '0');
  await showing(page, 520);
  await expect(loading(page)).toHaveCSS('opacity', '1');
});

test.describe('moving', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('shows a whole fall and its row go in the first two seconds, then the rest, again and again', async ({
    page,
  }) => {
    await page.goto(story(WEEK, 3, 'wide'));
    await loading(page).waitFor();
    // A full row is one black bar, all five days wide
    const full = 'M0 0h69v8h-69z';
    const first = await showing(page, 550);
    expect(first).not.toContain(full);
    expect(await showing(page, 1550)).toContain(full);
    expect(await showing(page, 1750)).not.toContain(full);

    const red = 'var(--bui-danger)';
    const squeezed = await showing(page, 550 + FULL_WEEK.still * 100);
    expect(first).not.toContain(red);
    expect(squeezed).toContain(red);
    const round = FULL_WEEK.length * 100;
    expect(await showing(page, 550 + round)).toBe(first);
    expect(await showing(page, 550 + FULL_WEEK.still * 100 + round)).toBe(
      squeezed,
    );
  });

  test('a meeting falls an hour at a time', async ({ page }) => {
    await page.goto(story(WEEK, 3, 'wide'));
    await loading(page).waitFor();
    const places = [];
    for (let t = 1; t <= 8; t++) {
      const shown = await showing(page, 550 + t * 100);
      // The only one of its colour and size in the third column
      const [, y] =
        /translate\(40 (-?\d+)\)"[^>]*><path d="M0 0h13v8h-13z" style="fill: var\(--bui-info\)/.exec(
          shown,
        ) ?? [];
      places.push(Number(y));
    }
    expect(places).toEqual([11, 20, 29, 38, 47, 56, 65, 74]);
  });
});

test('shows what the picture draws, picture for picture', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(story(WEEK, 3, 'wide'));
  await loading(page).waitFor();
  const { start = 0, length, at } = FULL_WEEK;
  for (let t = 0; t < length; t++) {
    const shown = await showing(
      page,
      ((t - start + length) % length) * 100 + 550,
    );
    const places = [...shown.matchAll(/translate\((\S+) (\S+)\)/g)].map(
      ([, x, y]) => `${x} ${y}`,
    );
    expect(places.sort(), `picture ${t}`).toEqual(
      at(t)
        .map(({ x, y }) => `${x} ${y}`)
        .sort(),
    );
  }
});

test('stands still at its best picture under reduced motion', async ({
  page,
}) => {
  await page.goto(story(WEEK, 3, 'wide'));
  await loading(page).waitFor();
  const still = await showing(page, 600);
  expect(still).toContain('var(--bui-danger)');
  expect(await showing(page, 2950)).toBe(still);
  expect(
    await loading(page).evaluate(
      root =>
        root
          .getAnimations({ subtree: true })
          .filter(one =>
            (one as CSSAnimation).animationName.startsWith('bui-cue'),
          ).length,
    ),
  ).toBe(0);
});

test('is heard as loading, without its picture', async ({ page }) => {
  await page.goto(story(WEEK, 3, 'wide'));
  await expect(page.getByRole('status')).toHaveText('Loading');
  await expect(page.getByRole('status')).toMatchAriaSnapshot(
    '- status: Loading',
  );
});

const DOTS = 'components-loading--default';

/** The picture's size, and that of a pixel in it, `columns` across */
const measure = async (page: Page, columns: number) => {
  const picture = loading(page).locator('svg');
  await picture.waitFor();
  const [own, room] = await Promise.all([
    picture.boundingBox(),
    loading(page).boundingBox(),
  ]);
  return { own: own!, room: room!, pixel: own!.width / columns };
};

for (const [scale, layout, width, height, pixel] of [
  [3, 'wide', 1000, 700, 2],
  // Smaller it would not be whole
  [2, 'wide', 700, 500, 1],
  [1, 'wide', 400, 300, 1],
  [1.256, 'tall', 402, 714, 2],
  [1.125, 'tall', 360, 640, 2],
  [1, 'tall', 320, 568, 2],
] as const)
  test(`leaves most of the room free, in whole pixels, at ${scale}x ${layout}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto(story(WEEK, scale, layout));
    const { own, room, ...measured } = await measure(page, 93);
    expect(measured.pixel).toBeCloseTo(pixel, 5);
    if (pixel > 1)
      expect(own.height / room.height).toBeLessThanOrEqual(
        layout === 'tall' ? 0.4 : 0.32,
      );
    expect(own.width).toBeLessThanOrEqual(room.width);
    expect(own.height).toBeLessThanOrEqual(room.height);
    expect(await escapes(page)).toEqual([]);
  });

test('is as large before the stage knows that it is tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(story(WEEK, 1, 'tall'));
  const { own } = await measure(page, 93);
  // As in the server's page
  await page.evaluate(() => {
    for (const stage of document.querySelectorAll('[data-layout]'))
      stage.removeAttribute('data-layout');
  });
  expect((await measure(page, 93)).own).toEqual(own);
});

for (const [name, id, columns, pixel] of [
  ['the calendar', WEEK, 93, 3],
  ['the three dots', DOTS, 80, 3],
] as const)
  test(`${name} stops growing at 300 px, however large the window`, async ({
    page,
  }) => {
    for (const [scale, width, height] of [
      [6, 2560, 1440],
      [9, 3840, 2160],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(story(id, scale, 'wide'));
      const { own, room, ...measured } = await measure(page, columns);
      expect(room.height).toBeGreaterThan(1200);
      expect(measured.pixel).toBeCloseTo(pixel, 5);
      expect(Math.max(own.width, own.height)).toBeLessThanOrEqual(300);
    }
  });

test.describe('lines', () => {
  const LINES = 'components-loading--lines';
  const TEXTS = [
    'This could be an email...',
    'Can everyone see this...',
    'Finding a free slot...',
  ];
  const lines = (page: Page) =>
    loading(page).locator('div[aria-hidden] > span');
  /** The lines that show `ms` after the first paint, and where */
  const seen = async (page: Page, ms: number) => {
    await showing(page, ms);
    return lines(page).evaluateAll(all =>
      all
        .filter(line => {
          const { visibility, opacity } = getComputedStyle(line);
          return visibility === 'visible' && opacity === '1';
        })
        .map(line => ({
          text: line.textContent,
          top: line.getBoundingClientRect().top,
        })),
    );
  };

  test('take turns in one place, the first one first', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(story(LINES, 3, 'wide'));
    await loading(page).waitFor();
    const [first] = await seen(page, 550);
    for (const [ms, text] of [
      [550, TEXTS[0]],
      [4450, TEXTS[0]],
      [4550, TEXTS[1]],
      [8450, TEXTS[1]],
      [8550, TEXTS[2]],
      [12450, TEXTS[2]],
      [12550, TEXTS[0]],
    ] as const)
      expect(await seen(page, ms), `${ms} ms`).toEqual([
        { text, top: first!.top },
      ]);
  });

  test('stay at the first one under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(story(LINES, 3, 'wide'));
    await loading(page).waitFor();
    for (const ms of [550, 4550, 8550])
      expect((await seen(page, ms)).map(({ text }) => text)).toEqual([
        TEXTS[0],
      ]);
  });

  test('end in dots that come one by one and do not move the line', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(story(LINES, 3, 'wide'));
    await loading(page).waitFor();
    const dots = lines(page).first().locator('span');
    // The share of the dots' room that is cut off at its right
    const hidden = async (ms: number) => {
      await showing(page, ms);
      const clip = await dots.evaluate(one => getComputedStyle(one).clipPath);
      return Math.round(Number(/^inset\(0px (\S+)%/.exec(clip)?.[1] ?? 0));
    };
    const box = await lines(page).first().boundingBox();
    // Again from none when the next line has its turn, at 4500
    for (const [ms, share] of [
      [550, 100],
      [1050, 67],
      [1550, 33],
      [2050, 0],
      [2550, 100],
      [4450, 0],
      [4550, 100],
    ] as const) {
      expect(await hidden(ms), `${ms} ms`).toBe(share);
      expect(await lines(page).first().boundingBox()).toEqual(box);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(dots).toHaveCSS('clip-path', 'none');
  });

  test('are not heard', async ({ page }) => {
    await page.goto(story(LINES, 3, 'wide'));
    await expect(page.getByRole('status')).toMatchAriaSnapshot(
      '- status: Loading',
    );
  });

  for (const [scale, layout, width, height] of [
    [3, 'wide', 1000, 700],
    [1, 'wide', 400, 300],
    [1.256, 'tall', 402, 714],
    [1, 'tall', 320, 568],
  ] as const)
    test(`fit under the picture at ${scale}x ${layout}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(story(LINES, scale, layout));
      const picture = loading(page).locator('svg');
      await picture.waitFor();
      // The most a line may have: 29 letters and the dots
      await lines(page)
        .first()
        .evaluate(one => one.firstChild!.replaceWith('m'.repeat(29)));
      const [room, above, line] = await Promise.all([
        loading(page).boundingBox(),
        picture.boundingBox(),
        lines(page).first().boundingBox(),
      ]);
      expect(line!.x).toBeGreaterThanOrEqual(room!.x);
      expect(line!.x + line!.width).toBeLessThanOrEqual(room!.x + room!.width);
      expect(line!.y).toBeGreaterThanOrEqual(above!.y + above!.height);
      expect(line!.y + line!.height).toBeLessThanOrEqual(
        room!.y + room!.height,
      );
      expect(await escapes(page)).toEqual([]);
    });
});
