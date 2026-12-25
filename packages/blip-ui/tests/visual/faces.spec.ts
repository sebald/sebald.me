import { type Page, expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

const story = (id: string, scale = 3, layout = 'wide') =>
  `/iframe.html?id=components-faces--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

const face = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const chosen = (page: Page) => page.getByRole('button', { pressed: true });

test('the keys move the choice of a grid without a click, and round its ends', async ({
  page,
}) => {
  await page.goto(story('role-choice'));
  await expect(chosen(page)).toHaveAccessibleName('PM, Jo');
  await page.keyboard.press('ArrowRight');
  await expect(chosen(page)).toHaveAccessibleName('Dev, Sam, shipped');
  await page.keyboard.press('s');
  await expect(chosen(page)).toHaveAccessibleName('Dev, Lena');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('a');
  await page.keyboard.press('ArrowLeft');
  await expect(chosen(page)).toHaveAccessibleName('Designer, Kim');
  await expect(chosen(page)).toHaveCount(1);
});

test('the focus goes along with the keys once it is on a face', async ({
  page,
}) => {
  await page.goto(story('role-choice'));
  await face(page, 'PM, Jo').focus();
  await page.keyboard.press('ArrowRight');
  await expect(face(page, 'Dev, Sam, shipped')).toBeFocused();
});

test('a press chooses a face of a grid', async ({ page }) => {
  await page.goto(story('role-choice'));
  await face(page, 'Designer, Theo').click();
  await expect(chosen(page)).toHaveAccessibleName('Designer, Theo');
});

test('a row leaves the arrows alone, and each face is a stop for Tab', async ({
  page,
}) => {
  await page.goto(story('team-row'));
  await face(page, 'Jo').focus();
  await page.keyboard.press('ArrowRight');
  await expect(face(page, 'Jo')).toBeFocused();
  await expect(chosen(page)).toHaveAccessibleName('Bo');
  await page.keyboard.press('Tab');
  await expect(face(page, 'Nadia, placed')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chosen(page)).toHaveAccessibleName('Nadia, placed');
});

test('a disabled face keeps the focus and can’t be picked', async ({
  page,
}) => {
  await page.goto(story('team-row'));
  const walter = face(page, 'Walter');
  await expect(walter).toHaveAttribute('aria-disabled', 'true');
  await walter.focus();
  await expect(walter).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chosen(page)).toHaveAccessibleName('Bo');
});

test('no name is bold or wider than its face', async ({ page }) => {
  for (const [scale, layout] of [
    [3, 'wide'],
    [1.256, 'tall'],
  ] as const) {
    await page.goto(story('overview', scale, layout));
    const off = await page
      .locator('[data-slot=face-name] > span')
      .evaluateAll(names =>
        names
          .filter(name => {
            const portrait = name
              .closest('[data-slot=face]')!
              .querySelector('[data-slot=portrait]')!;
            return (
              name.getBoundingClientRect().width >
                portrait.getBoundingClientRect().width + 0.5 ||
              Number(getComputedStyle(name).fontWeight) > 400
            );
          })
          .map(name => name.textContent),
      );
    expect(off).toEqual([]);
  }
});

// Whether letters are rounded to whole pixels depends on the face's width
test('no name or line is wider than a face of any width', async ({ page }) => {
  await page.goto(story('overview'));
  await expect(face(page, 'Mira, chosen')).toBeVisible();
  const off = await page.locator('[data-slot=face]').evaluateAll(all => {
    const wider: string[] = [];
    for (let width = 36; width <= 80; width++)
      for (const one of all) {
        const portrait = one.querySelector<HTMLElement>(
          '[data-slot=portrait]',
        )!;
        portrait.style.width = `${width}px`;
        const room = portrait.getBoundingClientRect().width;
        for (const text of one.querySelectorAll(
          '[data-slot=face-name] > span, [data-slot=face-info] > span',
        )) {
          const own = text.getBoundingClientRect().width;
          if (own > room + 0.05)
            wider.push(`${text.textContent} on ${room}: ${own}`);
        }
      }
    return wider;
  });
  expect(off).toEqual([]);
});

test('the names of a row have one size, so what is under them lines up', async ({
  page,
}) => {
  await page.goto(story('team-row', 1.256, 'tall'));
  await expect(chosen(page)).toHaveCount(1);
  const [sizes, tops] = await page
    .locator('[data-slot=faces]')
    .evaluate(row => [
      [...row.querySelectorAll('[data-slot=face-name] > span')].map(
        name => getComputedStyle(name).fontSize,
      ),
      [...row.querySelectorAll('[data-slot=face-info]')].map(
        info => info.getBoundingClientRect().y,
      ),
    ]);
  expect(sizes).toHaveLength(4);
  expect(new Set(sizes).size).toBe(1);
  expect(new Set(tops).size).toBe(1);
});

test('no face moves when another is chosen', async ({ page }) => {
  await page.goto(story('role-choice'));
  const places = () =>
    page.locator('[data-slot=portrait]').evaluateAll(all =>
      all.map(one => {
        const { x, y, width } = one.getBoundingClientRect();
        return [x, y, width];
      }),
    );
  await expect(chosen(page)).toHaveCount(1);
  const before = await places();
  await page.keyboard.press('ArrowRight');
  await expect(chosen(page)).toHaveAccessibleName('Dev, Sam, shipped');
  expect(await places()).toEqual(before);
});

for (const [scale, layout, width] of [
  [3, 'wide', 3],
  [1.5, 'tall', 3],
] as const)
  test(`a pick at ${scale}x: ${width} px, dashed for a maybe, the pointed line outside it`, async ({
    page,
  }) => {
    await page.goto(story('overview', scale, layout));
    const frame = (name: string) =>
      page
        .locator('[data-slot=face]', { has: face(page, name) })
        .locator('[data-slot=portrait]');
    const outline = (name: string) =>
      frame(name).evaluate(one => {
        const { outlineStyle, outlineWidth } = getComputedStyle(one);
        return `${outlineWidth} ${outlineStyle}`;
      });
    expect(await outline('Mira, chosen')).toBe(`${width}px solid`);
    expect(await outline('Mira, maybe')).toBe(`${width}px dashed`);

    // It reaches under the frame, so no rounding leaves a gap between them
    const under = await page
      .locator('[data-slot=face]', { has: face(page, 'Mira, both') })
      .evaluate(one => {
        const line = one.querySelector('[data-slot=face-pointed]')!;
        const frame = one.querySelector('[data-slot=portrait]')!;
        const outer = line.getBoundingClientRect().x;
        return (
          outer +
          parseFloat(getComputedStyle(line).borderLeftWidth) -
          frame.getBoundingClientRect().x
        );
      });
    expect(under).toBeGreaterThan(0);
  });

for (const id of ['overview', 'role-choice', 'team-row'])
  for (const [scale, layout] of [
    [3, 'wide'],
    [1, 'wide'],
    [1.256, 'tall'],
  ] as const) {
    test(`${id} at ${scale}x ${layout}: nothing cut off, the cursor has room`, async ({
      page,
    }) => {
      await page.goto(story(id, scale, layout));
      await page.waitForSelector('[data-slot=face]');
      expect(await escapes(page)).toEqual([]);
      expect(await cursorRoom(page)).toEqual([]);
    });
  }
