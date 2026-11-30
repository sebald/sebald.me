import { type Page, expect, test } from '@playwright/test';

/**
 * The pick-then-edit pattern's flow, run against its example: a menu of
 * saves, then a form window about the one picked. Enter on a save opens
 * its form; Save, Back and Esc close it and the cursor is on that save
 * again. In the menu Up and Down move and wrap; in the form the arrows
 * move the rows, Left and Right step a choice. Esc in the menu leaves the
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

/** What has the focus in the form: a field's label, or a button's words */
const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active || active === document.body) return 'nothing';
    const labelled = active.getAttribute('aria-labelledby');
    const label =
      (labelled && document.getElementById(labelled)?.textContent) ||
      (active as HTMLInputElement).labels?.[0]?.textContent ||
      active.textContent;
    return label?.trim() ?? active.tagName;
  });

const form = (page: Page) => page.locator('form[data-slot=form]');
const menu = (page: Page) => page.locator('[data-slot=picker]');

/** From the first save, Down to The mill and open its form */
const openTheMill = async (page: Page) => {
  await page.keyboard.press('ArrowDown');
  expect(await current(page)).toBe('The mill');
  await page.keyboard.press('Enter');
  await expect(form(page)).toBeVisible();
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

  test('Enter on a save opens its form: titled by it, its name filled in', async ({
    page,
  }) => {
    await openTheMill(page);
    await expect(menu(page)).toBeHidden();
    await expect(
      page.locator('[data-slot=window] [data-slot=title]'),
    ).toHaveText('The mill');
    await expect(page.locator('input[name=name]')).toHaveValue('The mill');
    await expect(page.locator('input[name=locked]')).toHaveValue('On');
  });

  test('Enter on the empty slot opens nothing', async ({ page }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Empty');
    await page.keyboard.press('Enter');
    await expect(form(page)).toBeHidden();
    expect(await current(page)).toBe('Empty');
  });

  test('in the form Down visits each row and wraps; Left and Right step Locked', async ({
    page,
  }) => {
    await openTheMill(page);
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Name', 'Locked', 'Save', 'Name']);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('input[name=locked]')).toHaveValue('Off');
    expect(await focused(page)).toBe('Locked');
  });

  test('Save changes the save, and the cursor is back on it', async ({
    page,
  }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('Old mill');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('Enter');
    await expect(form(page)).toBeHidden();
    expect(await current(page)).toBe('Old mill');
    await expect(
      page.locator('[data-slot=picker-item]:has([aria-current=true])'),
    ).not.toContainText('locked');
    await expect(page.getByText('Saved as Old mill.')).toBeAttached();
    // The menu has the keys again, from that save
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Hollow Gate');
  });

  test('Enter in the name saves too', async ({ page }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type(' 2');
    await page.keyboard.press('Enter');
    await expect(form(page)).toBeHidden();
    expect(await current(page)).toBe('The mill 2');
  });

  test('Back drops the changes, and the cursor is back on the save', async ({
    page,
  }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type(' 2');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('Enter');
    await expect(form(page)).toBeHidden();
    expect(await current(page)).toBe('The mill');
    // Opened again, the form has the old name
    await page.keyboard.press('Enter');
    await expect(page.locator('input[name=name]')).toHaveValue('The mill');
  });

  test('Esc lets go of the name, then closes the form on the save, its changes dropped', async ({
    page,
  }) => {
    await openTheMill(page);
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Name');
    await page.keyboard.type(' 2');
    await page.keyboard.press('Escape');
    await expect(form(page)).toBeVisible();
    expect(await focused(page)).toBe('nothing');
    await page.keyboard.press('Escape');
    await expect(form(page)).toBeHidden();
    expect(await current(page)).toBe('The mill');
  });

  test('in the menu Left and Right do nothing; Tab visits each row in order', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    expect(await current(page)).toBe('Hollow Gate');
    await expect(form(page)).toBeHidden();
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      seen.push(await current(page));
    }
    expect(seen).toEqual(['Hollow Gate', 'The mill', 'Empty', 'Back']);
  });

  test('Tab visits every control of the form in reading order', async ({
    page,
  }) => {
    await openTheMill(page);
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Name', 'Locked', 'Save', 'Back']);
  });
});
