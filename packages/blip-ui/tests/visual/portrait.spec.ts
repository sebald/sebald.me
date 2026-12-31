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
  ['suspects', 3, 'wide'],
  ['suspects', 1.256, 'tall'],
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

for (const [scale, layout] of [
  [3, 'wide'],
  [2.25, 'wide'],
  [1.256, 'tall'],
] as const)
  test(`at ${scale}x ${layout} a plate lies as far over its portrait's lower edge with a job as without, and a list has one size for names and one for jobs`, async ({
    page,
  }) => {
    await page.goto(story('suspects', scale, layout));
    await page.locator('[data-slot=nameplate]').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const shown = await page
      .locator('[data-slot=named-portrait]')
      .evaluateAll(all =>
        all.map(root => {
          const box = (part: string) =>
            root.querySelector(part)?.getBoundingClientRect();
          const art = box('[data-slot=portrait]')!;
          const plate = box('[data-slot=nameplate] > span')!;
          const size = (part: string) => {
            const one = root.querySelector(part);
            return one ? parseFloat(getComputedStyle(one).fontSize) : undefined;
          };
          const name = size('[data-slot=nameplate] > span')!;
          const middle = (rect: DOMRect) => rect.x + rect.width / 2;
          return {
            // Half of a plate with one line, 1.7 of its letters high
            offEdge: Math.abs(art.bottom - plate.top - 0.85 * name),
            offMiddle: Math.abs(middle(plate) - middle(art)),
            wider: plate.width - art.width,
            room: root.getBoundingClientRect().bottom - plate.bottom,
            square: Math.abs(art.width - art.height),
            name,
            job: size('[data-slot=nameplate-info]'),
          };
        }),
      );
    expect(shown).toHaveLength(5);
    for (const one of shown) {
      expect(one.offEdge).toBeLessThan(0.1);
      expect(one.offMiddle).toBeLessThan(0.1);
      expect(one.wider).toBeLessThan(0.1);
      expect(Math.abs(one.room)).toBeLessThan(0.1);
      expect(one.square).toBeLessThan(0.1);
    }
    const listed = shown.slice(1);
    expect(new Set(listed.map(({ name }) => name)).size).toBe(1);
    expect(new Set(listed.map(({ job }) => job)).size).toBe(1);
    expect(listed[0]!.job).toBeLessThan(listed[0]!.name);
  });

for (const [scale, layout] of [
  [3, 'wide'],
  [2.25, 'wide'],
  [1.256, 'tall'],
] as const)
  for (const id of [
    'portrait--suspects',
    'nameplate--cast-with-keys',
    'nameplate--overview',
  ])
    test(`${id} at ${scale}x ${layout}: a plate on a portrait is 90% as wide, or up to all of it for a long name`, async ({
      page,
    }) => {
      await page.goto(
        `/iframe.html?id=components-${id}&viewMode=story&globals=scale:${scale};layout:${layout}`,
      );
      await page.locator('[data-slot=nameplate]').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const plates = await page
        .locator('[data-slot=face], [data-slot=named-portrait]')
        .evaluateAll(all =>
          all.map(root => {
            const plate = root.querySelector('[data-slot=nameplate] > span')!;
            const { left, right, width } = plate.getBoundingClientRect();
            const art = root
              .querySelector('[data-slot=portrait]')!
              .getBoundingClientRect();
            const words = [...plate.children].slice(1).map(line => {
              const letters = document.createRange();
              letters.selectNodeContents(line);
              return letters.getBoundingClientRect().width;
            });
            return {
              name: plate.textContent!,
              share: width / art.width,
              // On the wide stage 1.25 px beside the words is the least
              needed: (Math.max(...words) + 2.5) / art.width,
              offMiddle: (left + right - art.left - art.right) / 2,
            };
          }),
        );
      expect(plates.length).toBeGreaterThan(1);
      for (const { name, share, needed, offMiddle } of plates) {
        expect(Math.abs(offMiddle), name).toBeLessThan(0.1);
        if (layout === 'wide')
          expect(share, name).toBeCloseTo(Math.max(0.9, needed), 2);
        else if (/^(Jo|Bo)(PM|$)/.test(name))
          expect(share, name).toBeCloseTo(0.9, 2);
        else {
          expect(share, name).toBeGreaterThan(0.895);
          expect(share, name).toBeLessThan(1.005);
        }
      }
    });

test('a named portrait reads as its words in a list, with nothing to press', async ({
  page,
}) => {
  await page.goto(story('suspects'));
  const list = page.getByRole('list', { name: 'Suspects' });
  await expect(list).toMatchAriaSnapshot(`
    - list "Suspects":
      - listitem: Jo, PM
      - listitem: Nadia, Designer
      - listitem: Walter, Boss
      - listitem: Leni, Office dog
  `);
  // Said outright: Safari's engine takes the bare `ul` for a group, which roles worked out by Playwright don't show
  await expect(list).toHaveAttribute('role', 'list');
  await expect(page.getByRole('button')).toHaveCount(0);
});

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
