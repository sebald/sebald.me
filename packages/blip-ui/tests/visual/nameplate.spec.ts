import { type Locator, type Page, expect, test } from '@playwright/test';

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
    for (const [name, variant, info = ''] of [
      ['Nadia', 'default'],
      ['Walter', 'badge'],
      ['Kitchen', 'place'],
      ['Yoghurt', 'special'],
      ['Leni', 'default', 'Office dog'],
      ['Bo', 'badge', 'Coach'],
      ['Kitchen', 'place', 'Floor 2'],
      ['Yoghurt', 'special', 'Gone'],
    ] as const) {
      const { width, height } = await drawn(page, `${name}${info}`);
      const size = nameplateSize(name, { variant, letters, info });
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
        const spans = [
          ...one.querySelectorAll(':scope > span > span:not(:empty)'),
        ];
        const lines = spans.map(span => {
          const letters = document.createRange();
          letters.selectNodeContents(span);
          return letters;
        });
        // The boxes, one letter's size high: a range is as high as the font, which is more
        const [name, info] = spans.map(span => span.getBoundingClientRect());
        if (
          plate.width > width + 0.1 ||
          lines.some(line => {
            const { left, right } = line.getBoundingClientRect();
            return (
              left < plate.left ||
              right > plate.right ||
              line.getClientRects().length !== 1
            );
          }) ||
          (info && (info.top < name!.bottom || info.bottom > plate.bottom))
        )
          wrong.push(`${one.textContent} in ${width}`);
      }
    }
    return wrong;
  });
  expect(off).toEqual([]);
});

test('a long second line takes the plate’s sides, then gets smaller, and never the name', async ({
  page,
}) => {
  await open(page, 'overview');
  const sizes = await plate(page, 'LeniOffice dog').evaluate(root => {
    const box = root.parentElement!.appendChild(document.createElement('div'));
    box.append(root);
    const [name, info] = ['span', '[data-slot=nameplate-info]'].map(part =>
      root.querySelector(part),
    );
    return [200, 80, 50].map(width => {
      box.style.width = `${width}px`;
      return [name, info].map(one =>
        parseFloat(getComputedStyle(one!).fontSize),
      );
    });
  });
  // 76.5 px of letters: with all its sides, with a little, and too long
  expect(sizes[0]).toEqual([15, 12.75]);
  expect(sizes[1]).toEqual([15, 12.75]);
  expect(sizes[2]![0]).toBe(15);
  expect(sizes[2]![1]).toBeCloseTo(47.5 / 6, 1);
});

test('fits a parent of any kind, and keeps its width in one that fits its content', async ({
  page,
}) => {
  await open(page, 'default');
  const { width: natural } = await drawn(page, 'Nadia');
  const widths = await plate(page, 'Nadia').evaluate((one, own) => {
    const box = one.parentElement!.appendChild(document.createElement('div'));
    box.append(one);
    const at = (style: string) => {
      box.setAttribute('style', style);
      return one.firstElementChild!.getBoundingClientRect().width;
    };
    const kinds = ['block', 'grid', 'inline-grid', 'flex', 'inline-flex'];
    return {
      narrow: [
        ...kinds.map(display => at(`display:${display};width:40px`)),
        at('display:grid;width:40px;grid-template-columns:auto'),
        at('display:grid;width:max-content;max-width:40px'),
        at('display:flex;flex-direction:column;width:40px'),
      ].map(width => width - 40),
      free: kinds.map(
        display => at(`display:${display};width:max-content`) - own,
      ),
    };
  }, natural);
  for (const off of [...widths.narrow, ...widths.free])
    expect(Math.abs(off)).toBeLessThan(0.1);
});

test('is hidden, and the face it is under names the key', async ({ page }) => {
  await open(page, 'cast-with-keys');
  await expect(plate(page, 'Yoghurt')).toHaveAttribute('aria-hidden', 'true');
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
    expect(all).toHaveLength(5);
    expect(new Set(all.map(({ size }) => size)).size).toBe(1);
    for (const { over, widened } of all) {
      expect(over).toBeLessThan(0.1);
      expect(widened).toBeLessThan(0.1);
    }
    expect(await escapes(page)).toEqual([]);
  });

/** Device pixels of brass between a screw and the nearest letter, or `none` without screws */
const brass = async (page: Page, root: Locator) => {
  const [box, scale] = await root.evaluate(one => {
    const { x, y, width, height } = one
      .querySelector(':scope > span > span:nth-child(2)')!
      .getBoundingClientRect();
    return [{ x, y, width, height }, devicePixelRatio] as const;
  });
  if (!box.height) return 'none';
  const picture = (await page.screenshot()).toString('base64');
  return page.evaluate(
    async ([picture, box, scale]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${picture}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, image.width, image.height);
      const at = (x: number, y: number) =>
        data.slice((y * image.width + x) * 4, (y * image.width + x) * 4 + 3);
      const is = (x: number, y: number, colour: number[]) =>
        colour.every((one, i) => Math.abs(one - at(x, y)[i]!) <= 8);
      const screw = [0x3a, 0x24, 0x13];
      const letter = (x: number, y: number) => at(x, y)[0]! < 0xc7 - 28;
      const middle = Math.floor((box.y + box.height / 2) * scale);
      const gaps = [
        Math.floor((box.x + box.height / 2) * scale),
        Math.floor((box.x + box.width - box.height / 2) * scale),
      ].map((x, side) => {
        if (!is(x, middle, screw))
          throw new Error('no screw where it should be');
        let [left, right, bottom] = [x, x, middle];
        while (is(left - 1, middle, screw)) left--;
        while (is(right + 1, middle, screw)) right++;
        while (is(x, bottom + 1, screw)) bottom++;
        // In a corner it runs into the rim, which is as dark as a letter
        const top = Math.ceil(box.y * scale);
        let gap = 0;
        for (; gap < 9; gap++) {
          for (let across = left - 1; across <= right + 1; across++)
            if (letter(across, bottom + 1 + gap)) return gap;
          for (let down = top + 1; down <= bottom + 1; down++)
            if (letter(side ? left - 1 - gap : right + 1 + gap, down))
              return gap;
        }
        return gap;
      });
      return Math.min(...gaps);
    },
    [picture, box, scale] as const,
  );
};

/** Names and the widths at which their screws once touched a letter, or a letter's dot */
const TIGHT_NAMES = {
  Yoghurt: [38, 34, 46],
  Kitchen: [38, 34],
  Roadmap: [38, 34],
  Laptop: [42, 32],
  Budget: [42],
  Marker: [42, 56],
  Walter: [32, 56],
  Production: [52, 50],
  Leni: [29, 26, 39],
};

for (const deviceScaleFactor of [1, 2, 3])
  test.describe(`at ${deviceScaleFactor} device pixels to one`, () => {
    test.use({ deviceScaleFactor });

    test('a screw has brass between it and the letters, or is not there', async ({
      page,
    }) => {
      const touching: string[] = [];
      for (const [name, widths] of Object.entries(TIGHT_NAMES)) {
        await page.goto(
          `/iframe.html?id=components-nameplate--default&viewMode=story&globals=scale:3;layout:${deviceScaleFactor > 1 ? 'tall' : 'wide'}&args=variant:special;children:${name}`,
        );
        const root = plate(page, name);
        await root.waitFor();
        await page.evaluate(() => document.fonts.ready);
        for (const width of widths)
          for (const letters of [11.3, 30]) {
            await root.evaluate(
              (one, [width, letters]) => {
                const { style } = one as HTMLElement;
                style.width = `${width}px`;
                style.setProperty('--bui-nameplate-letters', `${letters}px`);
              },
              [width, letters] as const,
            );
            const gap = await brass(page, root);
            if (gap === 0) touching.push(`${name} in ${width}, ${letters}`);
            if (name === 'Yoghurt' && width === 46 && deviceScaleFactor > 1)
              expect(gap, 'the screws of a phone’s cast row').not.toBe('none');
          }
      }
      expect(touching).toEqual([]);
    });

    test('nor does one with a second line', async ({ page }) => {
      await open(page, 'overview');
      const root = plate(page, 'YoghurtGone');
      for (const width of [38, 34, 46]) {
        await root.evaluate((one, width) => {
          one.style.width = `${width}px`;
        }, width);
        expect(await brass(page, root), `${width}`).not.toBe(0);
      }
    });
  });

for (const [scale, layout, face, least] of [
  [1.125, 'tall', 46, 10.5],
  [1.219, 'tall', 46, 10.5],
  [1.125, 'tall', 30, 6.7],
  [2.35, 'wide', 47.5, 10.5],
] as const)
  test(`at ${scale}x ${layout} under a face of ${face} px the sides give way before the letters`, async ({
    page,
  }) => {
    await open(page, 'cast-with-keys', scale, layout);
    const { size, gaps, over } = await page
      .locator('[data-slot=faces]')
      .evaluate((row, face) => {
        // Without "Cross out" "Yoghurt" is the longest name, as in a game's row on a phone
        for (const one of row.querySelectorAll<HTMLElement>('[data-slot=face]'))
          if (one.textContent!.includes('Cross')) one.style.display = 'none';
        (row as HTMLElement).style.setProperty('--widest', String(7 * 0.6));
        for (const art of row.querySelectorAll<HTMLElement>(
          '[data-slot=portrait]',
        )) {
          art.style.boxSizing = 'border-box';
          art.style.width = art.style.height = `${face}px`;
        }
        const plate = [
          ...row.querySelectorAll('[data-slot=nameplate] > span'),
        ].find(one => one.textContent === 'Yoghurt')!;
        const name = plate.children[2];
        const text = document.createRange();
        text.selectNodeContents(name!);
        const letters = text.getBoundingClientRect();
        const box = plate.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(plate).fontSize);
        return {
          size,
          gaps: [letters.left - box.left, box.right - letters.right],
          over: box.width - face,
        };
      }, face);
    expect(size).toBeGreaterThan(least);
    for (const gap of gaps) expect(gap).toBeGreaterThan(0.5);
    expect(over).toBeLessThan(0.1);
  });

for (const [scale, layout] of [
  [3, 'wide'],
  [1.256, 'tall'],
] as const)
  test(`on a face at ${scale}x ${layout}: half over the portrait’s edge, on top, and only the rest takes room`, async ({
    page,
  }) => {
    await open(page, 'overview', scale, layout);
    const all = await page.locator('[data-slot=face]').evaluateAll(faces =>
      faces.map(face => {
        const root = face.querySelector<HTMLElement>('[data-slot=nameplate]')!;
        const own = root.firstElementChild!.getBoundingClientRect();
        const edge = face
          .querySelector('[data-slot=portrait]')!
          .getBoundingClientRect().bottom;
        // It lets presses through to the button; without that, what is on top is what is hit
        const middle = [own.x + own.width / 2, edge - 2] as const;
        const pressed = document.elementFromPoint(...middle);
        root.style.pointerEvents = 'auto';
        const top = document.elementFromPoint(...middle);
        root.style.pointerEvents = '';
        return {
          centre: own.y + own.height / 2 - edge,
          below: face.getBoundingClientRect().bottom - own.bottom,
          button: pressed?.getAttribute('data-slot'),
          onTop: root.contains(top),
        };
      }),
    );
    expect(all).toHaveLength(10);
    for (const { centre, below, button, onTop } of all) {
      expect(Math.abs(centre)).toBeLessThan(0.1);
      expect(Math.abs(below)).toBeLessThan(0.1);
      expect(button).toBe('face-button');
      expect(onTop).toBe(true);
    }
  });

const line = (page: Page, name: string) =>
  plate(page, name).evaluate(root => {
    const { borderBottomColor, borderBottomWidth } = getComputedStyle(
      root.firstElementChild!,
      '::after',
    );
    return { colour: borderBottomColor, width: borderBottomWidth };
  });

test('a face’s plate is darker once dealt with, and has a line below it with the focus', async ({
  page,
}) => {
  await open(page, 'cast-with-keys');
  const filter = (name: string) =>
    plate(page, name).evaluate(
      root => getComputedStyle(root.firstElementChild!).filter,
    );
  expect(await filter('Nadia')).toBe('none');
  expect(await filter('Bo')).toBe('brightness(0.8)');
  expect((await line(page, 'Nadia')).width).toBe('0px');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Nadia' })).toBeFocused();
  expect(await line(page, 'Nadia')).toEqual({
    colour: 'rgb(242, 193, 78)',
    width: '3px',
  });
  expect((await line(page, 'Bo')).width).toBe('0px');
});

test.describe('in forced colours', () => {
  test.use({ forcedColors: 'active' });

  test('both lines show', async ({ page }) => {
    await open(page, 'overview');
    const [ground, ...lines] = await plate(page, 'LeniOffice dog').evaluate(
      root => [
        getComputedStyle(document.body).backgroundColor,
        ...[...root.querySelectorAll('span > span:not(:empty)')]
          .filter(one => one.childElementCount === 0)
          .map(one => getComputedStyle(one).color),
      ],
    );
    expect(lines).toHaveLength(2);
    for (const colour of lines) expect(colour).not.toBe(ground);
  });

  test('the focused face’s line still shows, and no other', async ({
    page,
  }) => {
    await open(page, 'cast-with-keys');
    const ground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect((await line(page, 'Nadia')).width).toBe('0px');
    await page.keyboard.press('Tab');
    const { colour, width } = await line(page, 'Nadia');
    expect(width).toBe('3px');
    expect(colour).not.toBe(ground);
    expect((await line(page, 'Bo')).width).toBe('0px');
  });
});

for (const [scale, layout] of [
  [3, 'wide'],
  [2.35, 'wide'],
  [1.256, 'tall'],
] as const)
  test(`a face’s key at ${scale}x ${layout}: flush in the corner, on top, bright, in the left half`, async ({
    page,
  }) => {
    await open(page, 'overview', scale, layout);
    await page.keyboard.press('1');
    const all = await page.locator('[data-slot=face]').evaluateAll(faces =>
      faces.map(face => {
        const key = face.querySelector<HTMLElement>('kbd')!;
        const box = key.getBoundingClientRect();
        const portrait = face
          .querySelector('[data-slot=portrait]')!
          .getBoundingClientRect();
        key.style.pointerEvents = 'auto';
        const top = document.elementFromPoint(
          box.x + box.width / 2,
          box.y + box.height / 2,
        );
        key.style.pointerEvents = '';
        const { backgroundColor, color, filter } = getComputedStyle(key);
        return {
          off: [box.x - portrait.x, box.y - portrait.y],
          share: box.width / portrait.width,
          onTop: top === key,
          look: [backgroundColor, color, filter],
        };
      }),
    );
    expect(all).toHaveLength(10);
    for (const { off, share, onTop, look } of all) {
      expect(off.map(Math.abs).every(one => one < 0.1)).toBe(true);
      expect(share).toBeLessThan(0.5);
      expect(onTop).toBe(true);
      expect(look).toEqual(['rgb(11, 13, 22)', 'rgb(214, 209, 194)', 'none']);
    }
  });

test.describe('by touch', () => {
  test.use({ hasTouch: true });

  test('closes up when its key goes, and a face’s key goes too', async ({
    page,
  }) => {
    await open(page, 'overview');
    await page.keyboard.press('1');
    const before = await drawn(page, 'Kitchen6');
    await page.getByRole('button', { name: 'Mira, Rest' }).first().tap();
    await expect(page.locator('kbd')).toHaveCount(0);
    const closed = await page
      .locator('[data-slot=nameplate]', { hasText: 'Kitchen' })
      .nth(1)
      .evaluate(root => root.firstElementChild!.getBoundingClientRect().width);
    const { width } = await drawn(page, 'Kitchen');
    expect(before.width).toBeGreaterThan(width + 1);
    expect(Math.abs(closed - width)).toBeLessThan(0.1);
  });
});
