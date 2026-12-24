import { type Page, expect, test } from '@playwright/test';

const story = (id = 'browse-wares', globals = 'scale:3') =>
  `/iframe.html?id=patterns-filtered-list--${id}&viewMode=story&globals=${globals}`;

const current = (page: Page) =>
  page
    .locator('[data-slot=picker]')
    .first()
    .locator('[data-slot=picker-item]:has([aria-current=true])')
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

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
  page.locator('[data-slot=tab-panel] > [data-slot=window] [data-slot=title]');
const tab = (page: Page) => page.locator('[role=tab][aria-selected=true]');
const position = (page: Page) => page.locator('[data-slot=picker-position]');
const searchWindow = (page: Page) => page.locator('[data-slot=picker-window]');
const menu = (page: Page) => page.locator('[data-slot=picker]').first();
const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

const toRow = async (page: Page, name: 'Search' | 'Back to village') => {
  for (let i = 0; i < 3 && (await current(page)) !== name; i++)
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

  test('the cursor starts on the first ware; Down visits each, then Back, Search over them, and wraps; Up reverses', async ({
    page,
  }) => {
    expect(await current(page)).toBe('Tonic');
    const seen = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await current(page));
    }
    expect(seen).toEqual([
      ...ALL.slice(1),
      'Back to village',
      'Search',
      'Tonic',
    ]);
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Search');
  });

  test('the position counts the wares only: on Search or Back it says how many', async ({
    page,
  }) => {
    await expect(position(page)).toHaveText('1 of 10');
    await page.keyboard.press('ArrowDown');
    await expect(position(page)).toHaveText('2 of 10');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Search');
    await expect(position(page)).toHaveText('– of 10');
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back to village');
    await expect(position(page)).toHaveText('– of 10');
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Lamp oil');
    await expect(position(page)).toHaveText('10 of 10');
  });

  test('Left and Right switch the tab from any row; the list follows, the cursor on a row that is there', async ({
    page,
  }) => {
    await expect(tab(page)).toHaveText('All');
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('Sale');
    expect(await wares(page)).toEqual(['Lantern', 'Old map', 'Compass']);
    expect(await current(page)).toBe('Lantern');
    await expect(position(page)).toHaveText('1 of 3');
    await expect(title(page)).toHaveText('Wares');
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('All');
    expect(await wares(page)).toEqual(ALL);
    expect(await current(page)).toBe('Lantern');
    await page.keyboard.press('ArrowLeft');
    await expect(tab(page)).toHaveText('Sale');
    await toRow(page, 'Search');
    await page.keyboard.press('ArrowLeft');
    await expect(tab(page)).toHaveText('All');
    expect(await current(page)).toBe('Search');
  });

  test('a tap on a tab switches it; the arrows still move the cursor', async ({
    page,
  }) => {
    await page.getByRole('tab', { name: 'Sale' }).click();
    await expect(tab(page)).toHaveText('Sale');
    expect(await wares(page)).toEqual(['Lantern', 'Old map', 'Compass']);
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Old map');
    await expect(position(page)).toHaveText('2 of 3');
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

  test('the window keeps its width as the count of characters left goes from 10 to 9', async ({
    page,
  }) => {
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    const width = () =>
      searchWindow(page).evaluate(window =>
        Math.round(window.getBoundingClientRect().width),
      );
    await page.keyboard.type('ab');
    const ten = await width();
    await page.keyboard.type('c');
    expect(await width()).toBe(ten);
  });

  test('with a search set, Clear in its window shows every ware again in one press', async ({
    page,
  }) => {
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    await expect(
      searchWindow(page).getByRole('button', { name: 'Clear' }),
    ).toHaveCount(0);
    await page.keyboard.type('oil');
    await page.keyboard.press('Enter');
    expect(await wares(page)).toEqual(['Snake oil', 'Lamp oil']);
    await page.keyboard.press('Enter');
    await expect(
      searchWindow(page).getByRole('button', { name: 'Clear' }),
    ).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(searchWindow(page)).toBeHidden();
    expect(await wares(page)).toEqual(ALL);
    await expect(page.locator('[data-slot=picker-item-field]')).toHaveText(
      'Any name',
    );
    expect(await current(page)).toBe('Search');
  });

  test('the window’s Back and a tap beside it close it too, the list as it was', async ({
    page,
  }) => {
    await toRow(page, 'Search');
    await page.keyboard.press('Enter');
    await page.keyboard.type('rope');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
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

  test('a screen reader counts what the eye does: the wares, not Search or Back', async ({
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
    expect(await place('search')).toEqual([null, null]);
    expect(await place('back')).toEqual([null, null]);
  });

  test('a row out of reach scrolled under the columns’ names stays under them', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 600 });
    await page.goto(story('browse-wares', 'scale:2.25'));
    await menu(page).waitFor();
    await page.keyboard.press('Enter');
    const top = await page.evaluate(() => {
      const list = document.querySelector('[data-slot=picker] ul')!;
      const rope = document.querySelector('[data-id=rope]')!;
      const header = document
        .querySelector('[data-slot=picker-header]')!
        .getBoundingClientRect();
      list.scrollTop += rope.getBoundingClientRect().top - header.top;
      const under = rope.getBoundingClientRect();
      if (Math.abs(under.top - header.top) > 2) return 'not under';
      if (rope.querySelector('[aria-disabled=true]')) return 'dimmed';
      const hit = document.elementFromPoint(
        header.left + header.width / 2,
        header.top + header.height / 2,
      );
      return hit?.closest('[data-slot=picker-header]') !== null;
    });
    expect(top).toBe(true);
  });

  test('Enter in the window narrows the list: the title, the Search field and the position say so', async ({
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
    await expect(page.locator('[data-slot=picker-item-field]')).toHaveText(
      'oil',
    );
    await expect(position(page)).toHaveText('– of 2');
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('Sale');
    await expect(title(page)).toHaveText('Wares: oil');
    expect(await current(page)).toBe('Search');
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
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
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
    await expect(page.locator('[data-slot=picker-item-field]')).toHaveText(
      'Any name',
    );
  });

  test('Enter on a ware buys it: the gold and its count follow, one out of reach is refused in its note', async ({
    page,
  }) => {
    await page.keyboard.press('Enter');
    await expect(page.getByText('35g to spend.')).toBeVisible();
    const tonic = page.locator('[data-slot=picker-item][data-id=tonic]');
    await expect(
      tonic.locator('[data-slot=picker-item-value]').nth(1),
    ).toHaveText(/4$/);
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Rope');
    // Not dimmed: it reads as any, its price red, its note says the rest
    const rope = page.locator('[data-slot=picker-item][data-id=rope]');
    await expect(rope.getByRole('button')).not.toHaveAttribute('aria-disabled');
    const note = (text: string) => page.locator('p', { hasText: text });
    await expect(note('Strong enough. 10g short.')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByText('35g to spend.')).toBeVisible();
    await expect(note('Not enough gold: 10g short.')).toBeVisible();
    // Read out at each refusal, the same words again too
    const live = page.locator('[aria-live]').last();
    await expect(live).toHaveText('Not enough gold: 10g short.');
    const before = await live.evaluate(el => el.textContent);
    await page.keyboard.press('Enter');
    await expect
      .poll(() => live.evaluate(el => el.textContent))
      .not.toBe(before);
    await page.keyboard.press('ArrowDown');
    await expect(note('Not enough gold: 10g short.')).toBeHidden();
  });

  test('Tab visits the tabs, then each row in order; the menu’s Back and Esc leave the screen', async ({
    page,
  }) => {
    // The tabs first, then their panel, as Base UI orders them
    await page.keyboard.press('Tab');
    await expect(page.getByRole('tab', { name: 'All' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-slot=tab-panel]')).toBeFocused();
    const seen = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      seen.push(await current(page));
    }
    expect(seen).toEqual(['Search', ...ALL, 'Back to village']);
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
        const search = list
          .querySelector('[data-leading]')!
          .getBoundingClientRect();
        const header = list
          .querySelector('[data-slot=picker-header]')!
          .getBoundingClientRect();
        const pinned = list.querySelector('[data-trailing=first]')!;
        const isPinned = Boolean(
          document.querySelector(
            ':is([data-leading], [data-trailing]) [data-slot=picker-item]:has([aria-current=true])',
          ),
        );
        const top = isPinned ? box.top : header.bottom;
        const floor = isPinned
          ? box.bottom
          : pinned.getBoundingClientRect().top;
        return {
          scrolls: list.scrollHeight > list.clientHeight,
          inView: row.top >= top - 1 && row.bottom <= floor + 1,
          header:
            Math.abs(search.top - box.top) < 1 &&
            Math.abs(header.top - search.bottom) < 1,
        };
      });
    expect((await inView()).scrolls).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('ArrowDown');
      const seen = await inView();
      expect(seen.inView).toBe(true);
      expect(seen.header).toBe(true);
    }
  });

  test('narrowed, nothing moves: the window keeps its size, Search and Back their place, the values their columns', async ({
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
          window: box('[data-slot=tab-panel]'),
          search: box('[data-slot=picker-item][data-id=search]'),
          back: box('[data-slot=picker-item][data-id=back]'),
          price: box('[data-slot=picker-header] > :nth-child(3)'),
        };
      });
    const all = await layout();
    await page.keyboard.press('ArrowRight');
    await expect(position(page)).toHaveText('1 of 3');
    expect(await layout()).toEqual(all);
    await toRow(page, 'Search');
    await page.keyboard.press('ArrowLeft');
    await expect(position(page)).toHaveText('– of 10');
    expect(await layout()).toEqual(all);
    await page.keyboard.press('Enter');
    await page.keyboard.type('zzz');
    await page.keyboard.press('Enter');
    await expect(position(page)).toHaveText('– of 0');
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
  await page.locator('[data-slot=picker-item][data-id=search] button').tap();
  await expect(searchWindow(page)).toBeVisible();
  expect(
    await page.evaluate(
      () => (document.activeElement as HTMLElement).dataset.slot,
    ),
  ).toBe('picker-window');
  await page.locator('input[name=query]').tap();
  await page.locator('input[name=query]').fill('');
  await searchWindow(page)
    .getByRole('button', { name: 'Search', exact: true })
    .tap();
  await expect(searchWindow(page)).toBeHidden();
  await expect(
    page.locator(
      '[data-slot=tab-panel] > [data-slot=window] [data-slot=title]',
    ),
  ).toHaveText('Wares');
  await context.close();
});
