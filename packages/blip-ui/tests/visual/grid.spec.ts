import { type Page, expect, test } from '@playwright/test';

/**
 * The grid as a screen reader and a player get it, run against its
 * seating plan example: roles and names, one tab stop, the keys without a
 * click, a tap, a long press and a right click. No screenshots, so it runs
 * on any system
 */
const story = '/iframe.html?id=components-grid--seating-plan&viewMode=story';

const cell = (page: Page, name: string) =>
  page.getByRole('gridcell', { name, exact: true });
const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute('aria-label'));

test.describe('a grid', () => {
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
    await page.locator('[data-slot=grid-cell]').first().waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('is a grid of rows of named cells, in reading order', async ({
    page,
  }) => {
    const grid = page.getByRole('grid', { name: 'Seating plan' });
    await expect(grid.getByRole('row')).toHaveCount(4);
    await expect(grid.getByRole('gridcell')).toHaveCount(16);
    const names = await grid
      .getByRole('row')
      .nth(1)
      .getByRole('gridcell')
      .evaluateAll(cells => cells.map(c => c.getAttribute('aria-label')));
    expect(names).toEqual([
      'the second row, the left wall',
      'the second row, the second seat',
      'the second row, the third seat',
      'the second row, the right wall',
    ]);
  });

  test('takes the arrows without a click and stops at the edges', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowLeft');
    expect(await focused(page)).toBe('the window row, the left wall');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('the window row, the left wall');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('the second row, the second seat');
    await page.keyboard.press('End');
    expect(await focused(page)).toBe('the second row, the right wall');
    await page.keyboard.press('Home');
    expect(await focused(page)).toBe('the second row, the left wall');
    await page.keyboard.press('ControlOrMeta+End');
    expect(await focused(page)).toBe('the door, the right wall');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('the door, the right wall');
  });

  test('is one stop for Tab, the active cell', async ({ page }) => {
    await expect(
      page.locator('[data-slot=grid-cell][tabindex="0"]'),
    ).toHaveCount(1);
    await page.keyboard.press('ArrowDown');
    await expect(
      page.locator('[data-slot=grid-cell][tabindex="0"]'),
    ).toHaveAttribute('aria-label', 'the second row, the left wall');
  });

  test('presses the active cell on Enter and Space', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(
      cell(page, 'the window row, the second seat, seated'),
    ).toBeVisible();
    await page.keyboard.press(' ');
    await expect(cell(page, 'the window row, the second seat')).toBeVisible();
  });

  test('leaves the other keys to the game', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('x');
    await expect(
      cell(page, 'the window row, the second seat, crossed out'),
    ).toBeVisible();
  });

  test('makes a tapped cell active, then presses it', async ({ page }) => {
    await cell(page, 'the third row, the third seat').click();
    await expect(
      cell(page, 'the third row, the third seat, seated'),
    ).toHaveAttribute('tabindex', '0');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('the second row, the third seat');
  });

  test('shows one mark after a press let go over another cell', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowRight');
    await cell(page, 'the third row, the third seat').hover();
    await page.mouse.down();
    await cell(page, 'the second row, the left wall').hover();
    await page.mouse.up();
    // A key the grid leaves alone: the browser shows the focus from here on
    await page.keyboard.press('l');
    const marked = page.locator(
      '[data-slot=grid-cell]:is([data-current], :focus-visible)',
    );
    await expect(marked).toHaveCount(1);
    await expect(marked).toBeFocused();
    await expect(marked).toHaveAttribute('tabindex', '0');
    // Pressed on, not let go on: the focus moved, nothing was pressed
    await expect(marked).toHaveAccessibleName('the third row, the third seat');
  });

  test('crosses out on a long press, and the tap that ends it is no press', async ({
    page,
  }) => {
    const target = page.locator('[data-row="4"][data-column="1"]');
    await target.dispatchEvent('pointerdown', {
      pointerType: 'touch',
      isPrimary: true,
      clientX: 10,
      clientY: 10,
    });
    await page.waitForTimeout(650);
    await target.dispatchEvent('pointerup', { pointerType: 'touch' });
    await target.dispatchEvent('click', { detail: 1 });
    await expect(
      cell(page, 'the door, the left wall, crossed out'),
    ).toBeVisible();
  });

  test('a short tap under a finger is a press', async ({ page }) => {
    const target = page.locator('[data-row="4"][data-column="1"]');
    await target.dispatchEvent('pointerdown', { pointerType: 'touch' });
    await target.dispatchEvent('pointerup', { pointerType: 'touch' });
    await target.dispatchEvent('click', { detail: 1 });
    await page.waitForTimeout(650);
    await expect(cell(page, 'the door, the left wall, seated')).toBeVisible();
  });

  test('crosses out on a right click', async ({ page }) => {
    await cell(page, 'the third row, the left wall').click({ button: 'right' });
    await expect(
      cell(page, 'the third row, the left wall, crossed out'),
    ).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(
      cell(page, 'the third row, the left wall, seated'),
    ).toBeVisible();
  });

  test('takes the arrows from a focused button, and leaves it its Enter', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const button = document.createElement('button');
      button.textContent = 'Undo';
      document.body.append(button);
      button.focus();
    });
    await page.keyboard.press('Enter');
    await expect(cell(page, 'the window row, the left wall')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('the window row, the second seat');
  });

  test('presses once while Enter is held', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.down('Enter');
    for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(
      cell(page, 'the window row, the second seat, seated'),
    ).toBeVisible();
  });

  test('leaves an arrow with Ctrl, Cmd or Shift to the browser', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press('ControlOrMeta+ArrowDown');
    expect(await focused(page)).toBe('the window row, the second seat');
  });
});
