import { type Page, expect, test } from '@playwright/test';

/**
 * The pick-then-edit pattern's flow, run against its example: a menu of
 * saves, and a window about the one picked, stacked beside its row. Enter
 * on a save opens it; the menu stays, its cursor held on the save, and
 * hears no key. Save, Back, Esc and a tap beside it close it, and the
 * focus and the keys are on that save again. Esc in the menu leaves the
 * screen, which the example leaves to the game (it does nothing here), so
 * it has no test. No screenshots, so it runs on any system
 */
const story =
  '/iframe.html?id=patterns-pick-then-edit--name-a-save&viewMode=story&globals=scale:3';

/** The menu's row the cursor is on, by its name (the row's first line) */
const current = (page: Page) =>
  page
    .locator('[data-slot=picker-item]:has([aria-current=true])')
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

/** What has the focus: a field's label, a button's words, a row's name */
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

const stacked = (page: Page) => page.locator('[data-slot=picker-window]');
const menu = (page: Page) => page.locator('[data-slot=picker]');

/** From the first save, Down to The mill and open its window */
const openTheMill = async (page: Page) => {
  await page.keyboard.press('ArrowDown');
  expect(await current(page)).toBe('The mill');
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
    expect(await current(page)).toBe('Hollow Gate');
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await current(page));
    }
    expect(seen).toEqual(['The mill', 'Empty', 'Back', 'Hollow Gate']);
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back');
  });

  test('in the menu Left and Right do nothing; Tab visits each row in order', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    expect(await current(page)).toBe('Hollow Gate');
    await expect(stacked(page)).toBeHidden();
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      seen.push(await current(page));
    }
    expect(seen).toEqual(['Hollow Gate', 'The mill', 'Empty', 'Back']);
  });

  test('Enter on a save stacks its window: titled by it, its name filled in, the menu held under it', async ({
    page,
  }) => {
    await openTheMill(page);
    await expect(stacked(page).locator('[data-slot=title]')).toHaveText(
      'The mill',
    );
    await expect(stacked(page)).toHaveAccessibleName('The mill');
    await expect(page.locator('input[name=name]')).toHaveValue('The mill');
    expect(await focused(page)).toBe('the window');
    // The menu stays in sight, its cursor held on the save, out of reach
    await expect(menu(page)).toBeVisible();
    expect(await current(page)).toBe('The mill');
    await expect(menu(page)).toHaveAttribute('inert');
  });

  test('Enter on the empty slot opens nothing', async ({ page }) => {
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
    await openTheMill(page);
    const seen = [];
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Name', 'Save', 'Name']);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Save');
    expect(await current(page)).toBe('The mill');
  });

  test('Save names the save; the focus and the keys are back on it', async ({
    page,
  }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('Old mill');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('Old mill');
    expect(await focused(page)).toBe('Old mill');
    await expect(menu(page)).not.toHaveAttribute('inert');
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Hollow Gate');
  });

  test('Enter in the name saves too', async ({ page }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type(' 2');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('The mill 2');
  });

  test('Back drops the changes, and the cursor is back on the save', async ({
    page,
  }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type(' 2');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('Enter');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('The mill');
    expect(await focused(page)).toBe('The mill');
    // Opened again, the window has the old name
    await page.keyboard.press('Enter');
    await expect(page.locator('input[name=name]')).toHaveValue('The mill');
  });

  test('Esc lets go of the name, then closes the window, its changes dropped', async ({
    page,
  }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Name');
    await page.keyboard.type(' 2');
    await page.keyboard.press('Escape');
    await expect(stacked(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('The mill');
    expect(await focused(page)).toBe('The mill');
  });

  test('a tap beside the window closes it', async ({ page }) => {
    await openTheMill(page);
    // On the menu's first save: under the window it is out of reach, the
    // tap only closes the window
    const row = (await page.getByText('Hollow Gate').boundingBox())!;
    await page.mouse.click(row.x + 4, row.y + row.height / 2);
    await expect(stacked(page)).toBeHidden();
    expect(await current(page)).toBe('The mill');
  });

  test('Tab visits every control of the window in reading order', async ({
    page,
  }) => {
    await openTheMill(page);
    const seen = [];
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Name', 'Save', 'Back']);
  });

  test('beside the menu where there is room, over it from the row down where there is not', async ({
    page,
  }) => {
    const boxes = () =>
      page.evaluate(() => {
        const rect = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect();
        const menu = rect('[data-slot=screen] > [data-slot=window]');
        const row = rect('[data-slot=picker-item]:has([aria-current=true])');
        const window = rect('[data-slot=picker-window]');
        return {
          beside: window.left >= menu.right,
          under: window.top >= row.bottom,
        };
      });
    // At 3x the window fits on the menu's right
    await openTheMill(page);
    expect((await boxes()).beside).toBe(true);
    // A form wider than the room beside: over the menu, under the row
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 720, height: 600 });
    await page.goto(story.replace('scale:3', 'scale:2.25'));
    await menu(page).waitFor();
    await openTheMill(page);
    expect(await boxes()).toEqual({ beside: false, under: true });
  });
});
