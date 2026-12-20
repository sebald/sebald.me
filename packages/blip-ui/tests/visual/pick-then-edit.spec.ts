import { type Page, expect, test } from '@playwright/test';

const story =
  '/iframe.html?id=patterns-pick-then-edit--name-a-hero&viewMode=story&globals=scale:3';

const current = (page: Page) =>
  page
    .locator('[data-slot=picker-item]:has([aria-current=true])')
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active || active === document.body) return 'nothing';
    if (active.dataset.slot === 'picker-window') return 'the window';
    const labelled = active.getAttribute('aria-labelledby');
    const label =
      (labelled && document.getElementById(labelled)?.textContent) ||
      (active as HTMLInputElement).labels?.[0]?.textContent ||
      (active.closest('[data-slot=picker-item]')
        ? active.innerText.split('\n')[0]
        : active.textContent);
    return label?.trim() ?? active.tagName;
  });

const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

const stacked = (page: Page) => page.locator('[data-slot=picker-window]');
const menu = (page: Page) => page.locator('[data-slot=picker]');

const openMira = async (page: Page) => {
  await page.keyboard.press('ArrowDown');
  expect(await current(page)).toBe('Mira');
  await page.keyboard.press('Enter');
  await expect(stacked(page)).toBeVisible();
};

test.describe('the pick-then-edit pattern', () => {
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
    await page.goto(story);
    await menu(page).waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('in the menu Down visits each row and wraps at the end; Up reverses', async ({
    page,
  }) => {
    expect(await current(page)).toBe('Rowan');
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await current(page));
    }
    expect(seen).toEqual(['Mira', 'Empty', 'Back', 'Rowan']);
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back');
  });

  test('in the menu Left and Right do nothing; Tab visits each row in order', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    expect(await current(page)).toBe('Rowan');
    await expect(stacked(page)).toBeHidden();
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      seen.push(await current(page));
    }
    expect(seen).toEqual(['Rowan', 'Mira', 'Empty', 'Back']);
  });

  test('Enter on a hero stacks its window: titled by it, its name filled in, the menu held under it', async ({
    page,
  }) => {
    await openMira(page);
    await expect(stacked(page).locator('[data-slot=title]')).toHaveText('Mira');
    await expect(stacked(page)).toHaveAccessibleName('Mira');
    await expect(page.locator('input[name=name]')).toHaveValue('Mira');
    expect(await focused(page)).toBe('Name');
    await expect(menu(page)).toBeVisible();
    expect(await current(page)).toBe('Mira');
    await expect(menu(page)).toHaveAttribute('inert');
  });

  test('Enter on the empty seat opens nothing', async ({ page }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Empty');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Empty');
  });

  test('in the window Down visits each row and wraps, Left and Right the buttons; the menu hears none', async ({
    page,
  }) => {
    await openMira(page);
    expect(await focused(page)).toBe('Name');
    const seen = [];
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Save', 'Name']);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Save');
    expect(await current(page)).toBe('Mira');
  });

  test('Save renames the hero; the focus and the keys are back on it', async ({
    page,
  }) => {
    await openMira(page);
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('Mira B');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Mira B');
    expect(await focused(page)).toBe('Mira B');
    await expect(menu(page)).not.toHaveAttribute('inert');
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Rowan');
  });

  test('Enter in the name saves too', async ({ page }) => {
    await openMira(page);
    await page.keyboard.type(' 2');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Mira 2');
  });

  test('Back drops the changes, and the cursor is back on the hero', async ({
    page,
  }) => {
    await openMira(page);
    await page.keyboard.type(' 2');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Mira');
    expect(await focused(page)).toBe('Mira');
    await page.keyboard.press('Enter');
    await expect(page.locator('input[name=name]')).toHaveValue('Mira');
  });

  test('Esc lets go of the name, then closes the window, its changes dropped', async ({
    page,
  }) => {
    await openMira(page);
    expect(await focused(page)).toBe('Name');
    await page.keyboard.type(' 2');
    await page.keyboard.press('Escape');
    await expect(stacked(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Mira');
    expect(await focused(page)).toBe('Mira');
  });

  test('a tap beside the window closes it', async ({ page }) => {
    await openMira(page);
    const title = (await page
      .getByText('Party', { exact: true })
      .first()
      .boundingBox())!;
    await page.mouse.click(title.x + 4, title.y + title.height / 2);
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Mira');
    expect(await focused(page)).toBe('Mira');
  });

  test('Tab visits every control of the window in reading order', async ({
    page,
  }) => {
    await openMira(page);
    const seen = [await focused(page)];
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press('Tab');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Name', 'Save', 'Back']);
  });

  test('only the menu leaves the screen: Esc, Back and a tap in the window never reach it', async ({
    page,
  }) => {
    await openMira(page);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(stacked(page)).toBeHidden();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    await page.keyboard.press('Enter');
    const row = (await page.getByText('Rowan').boundingBox())!;
    await page.mouse.click(row.x + 4, row.y + row.height / 2);
    await expect(stacked(page)).toBeHidden();
    expect(await left(page)).toBe(0);
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(1);
  });

  test('the window hangs from the row: under it, from its name, over the menu', async ({
    page,
  }) => {
    const place = () =>
      page.evaluate(() => {
        const rect = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect();
        const menu = rect('[data-slot=screen] > [data-slot=window]');
        const row = '[data-slot=picker-item]:has([aria-current=true])';
        const line = rect(row);
        const name = rect(`${row} [data-cursor-target]`);
        const window = rect('[data-slot=picker-window]');
        return {
          under: window.top >= line.bottom,
          fromName: Math.abs(window.left - name.left) < 2,
          over: window.left < menu.right && window.top < menu.bottom,
        };
      });
    const hangs = { under: true, fromName: true, over: true };
    await openMira(page);
    expect(await place()).toEqual(hangs);
    await page.setViewportSize({ width: 720, height: 600 });
    await page.goto(story.replace('scale:3', 'scale:2.25'));
    await menu(page).waitFor();
    await openMira(page);
    expect(await place()).toEqual(hangs);
  });
});

test('on a phone: opened by a tap the window takes the focus, not the field; it hangs under the row; a tap beside closes it', async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 402, height: 714 },
  });
  const page = await context.newPage();
  await page.goto(story.replace('scale:3', `scale:${402 / 320};layout:tall`));
  await menu(page).waitFor();
  await page.getByText('Mira').tap();
  await expect(stacked(page)).toBeVisible();
  expect(await focused(page)).toBe('the window');
  const place = await page.evaluate(() => {
    const rect = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect();
    const menu = rect('[data-slot=screen] > [data-slot=window]');
    const line = rect('[data-slot=picker-item]:has([aria-current=true])');
    const window = rect('[data-slot=picker-window]');
    return {
      under: window.top >= line.bottom,
      asWide: Math.abs(window.width - menu.width) < 2,
    };
  });
  expect(place).toEqual({ under: true, asWide: true });
  const row = (await page.getByText('Rowan').boundingBox())!;
  await page.touchscreen.tap(row.x + 4, row.y + row.height / 2);
  await expect(stacked(page)).toBeHidden();
  await page.waitForTimeout(300);
  await expect(stacked(page)).toBeHidden();
  await context.close();
});

test('a second list in the window: Enter gives the charm to the hero, who can have it no longer', async ({
  page,
}) => {
  await page.goto(story.replace('--name-a-hero', '--give-a-charm'));
  await menu(page).waitFor();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(stacked(page)).toHaveAccessibleName('Wolf tooth');
  // The arrows are the second list's, the first holds its cursor
  const inWindow = stacked(page).locator('[aria-current=true]');
  await expect(inWindow).toContainText('Rowan');
  await page.keyboard.press('ArrowDown');
  await expect(inWindow).toContainText('Mira');
  await page.keyboard.press('Enter');
  await expect(stacked(page)).toBeHidden();
  expect(await current(page)).toBe('Wolf tooth');
  expect(await focused(page)).toBe('Wolf tooth');
  await expect(page.getByText('Mira wears it')).toBeVisible();
  // Esc in the second list closes it, the screen's Esc leaves
  await page.keyboard.press('Enter');
  await expect(stacked(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(stacked(page)).toBeHidden();
  expect(await left(page)).toBe(0);
  await page.keyboard.press('Escape');
  expect(await left(page)).toBe(1);
});
