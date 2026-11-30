import { type Page, expect, test } from '@playwright/test';

/**
 * The filtered-list pattern's keys, run against its example: a shop's
 * wares in columns, Show and Search under them, Back last. Show steps by
 * Left and Right and the list follows, the cursor always on a row that is
 * there; Search opens a window hung from its row, whose Enter narrows the
 * list and whose Esc leaves it as it was. The position counts the wares
 * only. No screenshots, so it runs on any system
 */
const story = (id = 'browse-wares', globals = 'scale:3') =>
  `/iframe.html?id=patterns-filtered-list--${id}&viewMode=story&globals=${globals}`;

/** The menu's row the cursor is on, by its name (the row's first line) */
const current = (page: Page) =>
  page
    .locator('[data-slot=picker]')
    .first()
    .locator('[data-slot=picker-item]:has([aria-current=true])')
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

/** The wares the list shows, by name, in order */
const wares = (page: Page) =>
  page
    .locator('[data-slot=picker-item]:has([data-slot=picker-item-value])')
    .evaluateAll(rows =>
      rows.map(row =>
        row
          .querySelector('[data-slot=picker-item-name]')!
          .firstChild!.textContent!.trim(),
      ),
    );

const title = (page: Page) =>
  page.locator('[data-slot=screen] > [data-slot=window] [data-slot=title]');
const position = (page: Page) => page.locator('[data-slot=picker-position]');
const searchWindow = (page: Page) => page.locator('[data-slot=picker-window]');
const menu = (page: Page) => page.locator('[data-slot=picker]').first();
const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

/** Up from the first ware: Back, Search, Show (the list wraps) */
const toRow = async (page: Page, name: 'Show' | 'Search' | 'Back') => {
  for (let i = 0; i < 4 && (await current(page)) !== name; i++)
    await page.keyboard.press('ArrowUp');
  expect(await current(page)).toBe(name);
};

const ALL = [
  'Tonic',
  'Lantern',
  'Lucky charm',
  'Rope',
  'Old map',
  'Whistle',
  'Tent',
  'Compass',
  'Snake oil',
  'Lamp oil',
];

test.describe('the filtered-list pattern', () => {
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (
        message.type() === 'error' &&
        !message.text().startsWith('Failed to load resource')
      )
        errors.push(message.text());
    });
    await page.goto(story());
    await menu(page).waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('Down visits each ware, then Show, Search and Back, and wraps; Up reverses', async ({
    page,
  }) => {
    expect(await current(page)).toBe('Tonic');
    const seen = [];
    for (let i = 0; i < 13; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await current(page));
    }
    expect(seen).toEqual([...ALL.slice(1), 'Show', 'Search', 'Back', 'Tonic']);
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back');
  });

  test('the position counts the wares only: on Show, Search or Back it says how many', async ({
    page,
  }) => {
    await expect(position(page)).toHaveText('1 of 10');
    await page.keyboard.press('ArrowDown');
    await expect(position(page)).toHaveText('2 of 10');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back');
    await expect(position(page)).toHaveText('– of 10');
    // The last ware is the last of the count
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Lamp oil');
    await expect(position(page)).toHaveText('10 of 10');
  });

  test('Left and Right on a ware do nothing; on Show they step it, and the list and the title follow', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    expect(await wares(page)).toEqual(ALL);
    await toRow(page, 'Show');
    await page.keyboard.press('ArrowRight');
    expect(await wares(page)).toEqual(['Lantern', 'Old map', 'Compass']);
    await expect(title(page)).toHaveText('Wares on sale');
    await expect(position(page)).toHaveText('– of 3');
    // A choice of two goes round both ways
    await page.keyboard.press('ArrowRight');
    expect(await wares(page)).toEqual(ALL);
    await page.keyboard.press('ArrowLeft');
    expect(await wares(page)).toEqual(['Lantern', 'Old map', 'Compass']);
    // Enter steps it on too
    await page.keyboard.press('Enter');
    await expect(title(page)).toHaveText('Wares');
    expect(await current(page)).toBe('Show');
  });

  test('a tap on Show steps it, the cursor on it; the rows on sale follow, the count with them', async ({
    page,
  }) => {
    // Tonic, not on sale, under the cursor; Show stepped by a tap
    expect(await current(page)).toBe('Tonic');
    await page.locator('[data-slot=picker-item][data-id=show] button').click();
    // The tap put the cursor on Show and stepped it
    expect(await wares(page)).toEqual(['Lantern', 'Old map', 'Compass']);
    expect(await current(page)).toBe('Show');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Lantern');
    await expect(position(page)).toHaveText('1 of 3');
  });

  test('Enter on Search stacks its window, the query in it, the menu held under it', async ({
    page,
  }) => {
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    await expect(searchWindow(page)).toBeVisible();
    await expect(searchWindow(page)).toHaveAccessibleName('Search');
    await expect(page.locator('input[name=query]')).toBeFocused();
    expect(await current(page)).toBe('Search');
    await expect(menu(page)).toHaveAttribute('inert');
    // The row's note hides under the window, and shows again after it
    await expect(
      page.locator('[data-slot=window]', {
        hasText: 'Find wares by their name.',
      }),
    ).toBeHidden();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(searchWindow(page)).toBeHidden();
    await expect(
      page.locator('[data-slot=window]', {
        hasText: 'Find wares by their name.',
      }),
    ).toBeVisible();
  });

  test('the window’s Back and a tap beside it close it too, the list as it was', async ({
    page,
  }) => {
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    await page.keyboard.type('rope');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter'); // Back
    await expect(searchWindow(page)).toBeHidden();
    expect(await wares(page)).toEqual(ALL);
    expect(await current(page)).toBe('Search');
    await page.keyboard.press('Enter');
    await page.keyboard.type('rope');
    const shop = (await page.getByText('Shop', { exact: true }).boundingBox())!;
    await page.mouse.click(shop.x + 4, shop.y + shop.height / 2);
    await expect(searchWindow(page)).toBeHidden();
    expect(await wares(page)).toEqual(ALL);
    expect(await current(page)).toBe('Search');
    expect(await left(page)).toBe(0);
  });

  test('a screen reader counts what the eye does: the wares, not Show, Search or Back', async ({
    page,
  }) => {
    const place = (id: string) =>
      page
        .locator(`[data-slot=picker-item][data-id=${id}]`)
        .evaluate(row => [
          row.getAttribute('aria-posinset'),
          row.getAttribute('aria-setsize'),
        ]);
    expect(await place('tonic')).toEqual(['1', '10']);
    expect(await place('oil')).toEqual(['10', '10']);
    expect(await place('show')).toEqual([null, null]);
    expect(await place('back')).toEqual([null, null]);
  });

  test('a dimmed row scrolled under the columns’ names stays under them', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 600 });
    await page.goto(story('browse-wares', 'scale:2.25'));
    await menu(page).waitFor();
    await page.keyboard.press('Enter'); // Tonic: 35g left, Rope and Tent out of reach
    // Rope, dimmed, scrolled to sit right under the names
    const top = await page.evaluate(() => {
      const list = document.querySelector('[data-slot=picker] ul')!;
      const rope = document.querySelector('[data-id=rope]')!;
      list.scrollTop +=
        rope.getBoundingClientRect().top - list.getBoundingClientRect().top;
      const header = document
        .querySelector('[data-slot=picker-header]')!
        .getBoundingClientRect();
      // Rope is under the names: the check below is about it
      const under = rope.getBoundingClientRect();
      if (Math.abs(under.top - header.top) > 2) return 'not under';
      if (!rope.querySelector('[aria-disabled=true]')) return 'not dimmed';
      const hit = document.elementFromPoint(
        header.left + header.width / 2,
        header.top + header.height / 2,
      );
      return hit?.closest('[data-slot=picker-header]') !== null;
    });
    expect(top).toBe(true);
  });

  test('Enter in the window narrows the list: the title, the Search row and the position say so', async ({
    page,
  }) => {
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    await page.keyboard.type('oil');
    await page.keyboard.press('Enter');
    await expect(searchWindow(page)).toBeHidden();
    expect(await wares(page)).toEqual(['Snake oil', 'Lamp oil']);
    await expect(title(page)).toHaveText('Wares: oil');
    expect(await current(page)).toBe('Search');
    await expect(page.locator('[data-slot=picker-item-detail]')).toHaveText(
      'oil',
    );
    await expect(position(page)).toHaveText('– of 2');
    // Show narrows it further, both in the title
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await expect(title(page)).toHaveText('Wares on sale: oil');
    expect(await wares(page)).toEqual([]);
    await expect(position(page)).toHaveText('– of 0');
  });

  test('Esc in the window leaves the list as it was; a blank search shows every ware again', async ({
    page,
  }) => {
    await page.goto(story('browse-wares-found'));
    await menu(page).waitFor();
    expect(await wares(page)).toEqual(['Snake oil', 'Lamp oil']);
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('rope');
    await page.keyboard.press('Escape'); // lets go of the field
    await page.keyboard.press('Escape'); // closes the window
    await expect(searchWindow(page)).toBeHidden();
    expect(await wares(page)).toEqual(['Snake oil', 'Lamp oil']);
    expect(await current(page)).toBe('Search');
    expect(await left(page)).toBe(0);
    await page.keyboard.press('Enter');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Enter');
    await expect(searchWindow(page)).toBeHidden();
    expect(await wares(page)).toEqual(ALL);
    await expect(title(page)).toHaveText('Wares');
  });

  test('Enter on a ware buys it: the gold and its count follow, one out of reach bumps', async ({
    page,
  }) => {
    await page.keyboard.press('Enter'); // Tonic, 25g
    await expect(page.getByText('35g to spend.')).toBeVisible();
    const tonic = page.locator('[data-slot=picker-item][data-id=tonic]');
    await expect(
      tonic.locator('[data-slot=picker-item-value]').nth(1),
    ).toHaveText(/4$/);
    // Rope, 45g, is out of reach now
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Rope');
    await page.keyboard.press('Enter');
    await expect(page.getByText('35g to spend.')).toBeVisible();
  });

  test('Tab visits each row in order; the menu’s Back and Esc leave the screen', async ({
    page,
  }) => {
    const seen = [];
    for (let i = 0; i < 13; i++) {
      await page.keyboard.press('Tab');
      seen.push(await current(page));
    }
    expect(seen).toEqual([...ALL, 'Show', 'Search', 'Back']);
    await page.keyboard.press('Enter');
    expect(await left(page)).toBe(1);
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(2);
  });

  test('the list scrolls in its window: the cursor’s row always in view, under the columns’ names, which stay', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 600 });
    await page.goto(story('browse-wares', 'scale:2.25'));
    await menu(page).waitFor();
    const inView = () =>
      page.evaluate(() => {
        const list = document.querySelector('[data-slot=picker] ul')!;
        const row = document
          .querySelector('[data-slot=picker-item]:has([aria-current=true])')!
          .getBoundingClientRect();
        const box = list.getBoundingClientRect();
        // Under the columns' names, which stay at the top
        const header = list
          .querySelector('[data-slot=picker-header]')!
          .getBoundingClientRect();
        // Over Show, Search and Back, pinned to the bottom, unless it is one
        const pinned = list.querySelector('[data-trailing=first]')!;
        const isPinned = Boolean(
          document.querySelector(
            '[data-trailing] [data-slot=picker-item]:has([aria-current=true])',
          ),
        );
        const floor = isPinned
          ? box.bottom
          : pinned.getBoundingClientRect().top;
        return {
          scrolls: list.scrollHeight > list.clientHeight,
          inView: row.top >= header.bottom - 1 && row.bottom <= floor + 1,
          header: Math.abs(header.top - box.top) < 1,
        };
      });
    expect((await inView()).scrolls).toBe(true);
    for (let i = 0; i < 13; i++) {
      await page.keyboard.press('ArrowDown');
      const seen = await inView();
      expect(seen.inView).toBe(true);
      expect(seen.header).toBe(true);
    }
  });

  test('narrowed, nothing moves: the window keeps its size, Show, Search and Back their place, the values their columns', async ({
    page,
  }) => {
    const layout = () =>
      page.evaluate(() => {
        const box = (selector: string) => {
          const { x, y, width, height } = document
            .querySelector(selector)!
            .getBoundingClientRect();
          return [x, y, width, height].map(Math.round);
        };
        return {
          window: box('[data-slot=screen] > [data-slot=window]'),
          show: box('[data-slot=picker-item][data-id=show]'),
          back: box('[data-slot=picker-item][data-id=back]'),
          // The Price column's right edge, where its values end
          price: box('[data-slot=picker-header] > :nth-child(3)'),
        };
      });
    await toRow(page, 'Show');
    const all = await layout();
    await page.keyboard.press('ArrowRight');
    await expect(position(page)).toHaveText('– of 3');
    expect(await layout()).toEqual(all);
    expect(await current(page)).toBe('Show');
    await page.keyboard.press('ArrowLeft');
    await expect(position(page)).toHaveText('– of 10');
    expect(await layout()).toEqual(all);
  });
});

test('on a phone: a tap on Search opens its window under the row, focused itself, not the field', async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 402, height: 714 },
  });
  const page = await context.newPage();
  await page.goto(
    story('browse-wares-found', `scale:${402 / 320};layout:tall`),
  );
  await menu(page).waitFor();
  await page.getByText('Search', { exact: true }).tap();
  await expect(searchWindow(page)).toBeVisible();
  expect(
    await page.evaluate(
      () => (document.activeElement as HTMLElement).dataset.slot,
    ),
  ).toBe('picker-window');
  // The name tapped, cleared and taken back: every ware again
  await page.locator('input[name=query]').tap();
  await page.locator('input[name=query]').fill('');
  await searchWindow(page)
    .getByRole('button', { name: 'Search', exact: true })
    .tap();
  await expect(searchWindow(page)).toBeHidden();
  await expect(
    page.locator('[data-slot=screen] > [data-slot=window] [data-slot=title]'),
  ).toHaveText('Wares');
  await context.close();
});
