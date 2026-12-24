import { type Page, expect, test } from '@playwright/test';

const story = (id: string, globals = 'scale:3') =>
  `/iframe.html?id=components-wayout--${id}&viewMode=story&globals=${globals}`;
const WIDE = { width: 1008, height: 700 };

const wayOut = (page: Page) => page.locator('[data-slot=way-out]');
const row = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const left = (page: Page, times: number) =>
  expect(page.locator('output', { hasText: 'Left' })).toHaveText(
    `Left ${times} times`,
  );

/** The names of what shows a cursor: never more than one */
const cursors = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('button')]
      .filter(button => {
        if (button.matches('[data-slot=way-out]'))
          return (
            getComputedStyle(button.querySelector('[data-slot=cursor]')!)
              .opacity === '1'
          );
        const mark = button.querySelector('[data-slot=cursor]');
        return (
          button.closest('[data-slot=picker]') &&
          mark &&
          getComputedStyle(mark).opacity === '1' &&
          getComputedStyle(mark).visibility === 'visible'
        );
      })
      .map(button => button.textContent!.replace('(Esc)', '').trim()),
  );
const cursorOn = (page: Page, name: string) =>
  expect.poll(() => cursors(page)).toEqual([name]);

const open = async (page: Page, id: string) => {
  await page.setViewportSize(WIDE);
  await page.goto(story(id));
  await wayOut(page).waitFor();
};

for (const [down, up] of [
  ['ArrowDown', 'ArrowUp'],
  ['s', 'w'],
] as const)
  test(`${down} and ${up} reach it past both ends of the list, and go on round`, async ({
    page,
  }) => {
    await open(page, 'under-a-list');
    await cursorOn(page, 'The first day');
    await page.keyboard.press(up);
    await cursorOn(page, 'Main menu');
    await expect(wayOut(page)).toBeFocused();
    // The last one is disabled: a stop as any other
    await page.keyboard.press(up);
    await cursorOn(page, 'The day after');
    await page.keyboard.press(down);
    await cursorOn(page, 'Main menu');
    await page.keyboard.press(down);
    await cursorOn(page, 'The first day');
    await page.keyboard.press(down);
    await cursorOn(page, 'The standup');
    await left(page, 0);
  });

for (const key of ['Enter', ' '])
  test(`"${key}" on it leaves, and is not the list's`, async ({ page }) => {
    await open(page, 'asked-first');
    await page.keyboard.press('ArrowUp');
    await cursorOn(page, 'Chapters');
    await page.keyboard.press(key);
    await left(page, 1);
    await expect(page.getByRole('alertdialog')).toBeHidden();
  });

test('with one choice the arrows go to and fro between the two', async ({
  page,
}) => {
  await open(page, 'asked-first');
  for (let round = 0; round < 2; round++)
    for (const key of ['ArrowDown', 'ArrowUp']) {
      await page.keyboard.press(key);
      await cursorOn(page, 'Chapters');
      await page.keyboard.press(key);
      await cursorOn(page, 'Start over');
      await expect(row(page, 'Start over')).toBeFocused();
    }
});

test('Escape leaves from anywhere, but is a question’s while one is open, held down too', async ({
  page,
}) => {
  await open(page, 'asked-first');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.keyboard.down('Escape');
  await expect(page.getByRole('alertdialog')).toBeHidden();
  // A held key: each further `down` is a repeat
  for (let at = 0; at < 5; at++) {
    await page.keyboard.down('Escape');
    await page.evaluate(() => new Promise(done => setTimeout(done, 20)));
  }
  await page.keyboard.up('Escape');
  await left(page, 0);
  await page.keyboard.press('Escape');
  await left(page, 1);
});

test('under a question neither the arrows nor Enter reach it', async ({
  page,
}) => {
  await open(page, 'asked-first');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  for (let at = 0; at < 3; at++) {
    await page.keyboard.press('ArrowDown');
    await expect(wayOut(page)).not.toBeFocused();
  }
});

test('the mouse over a row takes the cursor back, and Enter with it', async ({
  page,
}) => {
  await open(page, 'asked-first');
  await page.keyboard.press('ArrowDown');
  await cursorOn(page, 'Chapters');
  await page.mouse.move(5, 5);
  await row(page, 'Start over').hover();
  await cursorOn(page, 'Start over');
  await expect(wayOut(page)).not.toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await left(page, 0);
});

test('a mouse that only passes over it takes nothing from the list', async ({
  page,
}) => {
  await open(page, 'under-a-list');
  await wayOut(page).hover();
  await page.mouse.move(60, 400);
  await cursorOn(page, 'The first day');
  await page.keyboard.press('ArrowDown');
  await cursorOn(page, 'The standup');
});

test('pressed and let go of beside it, it shows the cursor it took', async ({
  page,
}) => {
  await open(page, 'under-a-list');
  await wayOut(page).hover();
  await page.mouse.down();
  await page.mouse.move(60, 400);
  await page.mouse.up();
  await left(page, 0);
  await cursorOn(page, 'Main menu');
});

test('from a form Tab reaches it, and an arrow goes back into the form', async ({
  page,
}) => {
  await open(page, 'under-a-form');
  await page.getByRole('button', { name: 'Back', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(wayOut(page)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByLabel('Name')).toBeFocused();
});

test('with a modifier the letters are the browser’s', async ({ page }) => {
  await open(page, 'under-a-list');
  await page.keyboard.press('ArrowUp');
  await cursorOn(page, 'Main menu');
  await page.keyboard.press('Alt+ArrowDown');
  await cursorOn(page, 'Main menu');
});

test('a list with its position keeps its size, and the way out its place, however few rows', async ({
  page,
}) => {
  await open(page, 'under-a-long-list');
  const long = (await wayOut(page).boundingBox())!;
  const window = await page.locator('[data-slot=window]').boundingBox();
  await open(page, 'a-short-list');
  expect((await wayOut(page).boundingBox())!.y).toBeCloseTo(long.y, 0);
  expect(
    (await page.locator('[data-slot=window]').boundingBox())!.height,
  ).toBeCloseTo(window!.height, 0);
});

test('a press beside everything gives the cursor back to the list', async ({
  page,
}) => {
  await open(page, 'under-a-list');
  await page.keyboard.press('ArrowUp');
  await cursorOn(page, 'Main menu');
  await page.mouse.click(60, 400);
  await cursorOn(page, 'The first day');
});

test('left and right still switch the tab: the cursor goes into the new list, or stays where there is none', async ({
  page,
}) => {
  await open(page, 'under-tabs');
  await cursorOn(page, 'The lost key');
  await page.keyboard.press('ArrowUp');
  await cursorOn(page, 'Town');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Done' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await cursorOn(page, 'The first day');
  await page.keyboard.press('ArrowDown');
  await cursorOn(page, 'Town');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('No quest has failed.')).toBeVisible();
  await cursorOn(page, 'Town');
  await page.keyboard.press('ArrowRight');
  await cursorOn(page, 'The lost key');
});

test('a tab with no list: the arrows go straight to it, and nowhere from it', async ({
  page,
}) => {
  await open(page, 'under-tabs');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText('No quest has failed.')).toBeVisible();
  await expect.poll(() => cursors(page)).toEqual([]);
  // Enter with the focus nowhere leaves nothing
  await page.keyboard.press('Enter');
  await left(page, 0);
  await page.keyboard.press('ArrowDown');
  await cursorOn(page, 'Town');
  await page.keyboard.press('ArrowDown');
  await cursorOn(page, 'Town');
  await page.keyboard.press('Enter');
  await left(page, 1);
});

test('a pinned row is a stop before it', async ({ page }) => {
  await open(page, 'under-tabs');
  for (const name of [
    'A letter for Ada',
    'The noise upstairs',
    'Show on the map',
    'Town',
    'The lost key',
  ]) {
    await page.keyboard.press('ArrowDown');
    await cursorOn(page, name);
  }
});

test('beside a second list it is the first one’s, which it stands under', async ({
  page,
}) => {
  await open(page, 'under-two-lists');
  await row(page, 'Fix the build').hover();
  await cursorOn(page, 'Fix the build');
  for (const name of ['Demo day', 'Fix the build']) {
    await page.keyboard.press('ArrowDown');
    await cursorOn(page, name);
  }
  await page.getByRole('button', { name: /^Ada/ }).hover();
  await page.keyboard.press('ArrowDown');
  await cursorOn(page, 'Village');
  // The other list takes the keys as well as its own
  await row(page, 'Demo day').hover();
  await cursorOn(page, 'Demo day');
  await expect(wayOut(page)).not.toBeFocused();
});

for (const [id, box] of [
  ['under-a-list', 'window'],
  ['under-tabs', 'tab-panel'],
  ['under-two-lists', 'window'],
  ['under-a-long-list', 'window'],
  ['under-a-form', 'window'],
] as const)
  for (const [scale, viewport] of [
    [2.25, { width: 768, height: 530 }],
    [3, WIDE],
    [4, { width: 1328, height: 904 }],
  ] as const)
    test(`${id}, ${scale}x: right under the window, level with its left edge, all of it on the stage`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(story(id, `scale:${scale}`));
      await wayOut(page).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const { gap, side, below } = await wayOut(page).evaluate(
        (button, slot) => {
          const rect = (one: Element) => one.getBoundingClientRect();
          const face = rect(button.querySelector('[data-cursor-target]')!);
          const over = rect(document.querySelector(`[data-slot=${slot}]`)!);
          return {
            gap: face.top - over.bottom,
            side: face.left - over.left,
            below:
              rect(button.closest('[data-stage]')!).bottom -
              rect(button).bottom,
          };
        },
        box,
      );
      expect(below).toBeGreaterThanOrEqual(0);
      // The window's box starts with a stage pixel of ink round its frame
      expect(Math.abs(side - scale)).toBeLessThanOrEqual(1);
      expect(gap).toBeGreaterThan(0);
      expect(Math.abs(gap - 2 * scale)).toBeLessThanOrEqual(1);
    });

test('its key is not in its name, and gone for a finger, who gets a thumb’s height', async ({
  page,
}) => {
  await open(page, 'under-a-list');
  await expect(row(page, 'Main menu')).toHaveAttribute(
    'aria-keyshortcuts',
    'Escape',
  );
  await expect(page.getByText('(Esc)')).toBeVisible();
  await page.evaluate(() =>
    window.dispatchEvent(
      new PointerEvent('pointerdown', { pointerType: 'touch' }),
    ),
  );
  await expect(page.getByText('(Esc)')).toBeHidden();
  const box = (await wayOut(page).boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test('upright the bar shows it, with the same word, and nothing stands under the window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await page.goto(story('under-a-list', `scale:${402 / 320};layout:tall`));
  const button = page
    .locator('[data-slot=controls]')
    .getByRole('button', { name: 'Main menu', exact: true });
  await expect(button).toHaveText('Main menu');
  await expect(wayOut(page)).toHaveCount(0);
  await button.click();
  await left(page, 1);
  await page.keyboard.press('Escape');
  await left(page, 2);
});
