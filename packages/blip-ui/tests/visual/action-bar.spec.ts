import { type Page, expect, test } from '@playwright/test';

/**
 * The action bar as a screen reader and a player get it, run against its
 * board actions example: a named group of buttons named by their labels,
 * the keys the game binds, a disabled action, a toggle, and the look a
 * finger gets on a phone held upright. No screenshots, so it runs on any
 * system
 */
const story = (globals = '') =>
  `/iframe.html?id=components-actionbar--board-actions&viewMode=story${globals}`;

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const status = (page: Page) => page.locator('p').last();

const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (
      message.type() === 'error' &&
      !message.text().startsWith('Failed to load resource')
    )
      errors.push(message.text());
  });
  return errors;
};

test.describe('an action bar', () => {
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    errors = watchErrors(page);
    await page.goto(story());
    await page.locator('[data-slot=action-bar]').waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('is a named group of buttons named by their labels, with their keys', async ({
    page,
  }) => {
    const bar = page.getByRole('group', { name: 'Actions' });
    await expect(bar.getByRole('button')).toHaveCount(4);
    await expect(button(page, 'Undo')).toHaveAttribute(
      'aria-keyshortcuts',
      'U',
    );
    await expect(button(page, 'Notes')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(button(page, 'Undo')).toContainText('U');
  });

  test('a disabled action takes neither a click nor the focus', async ({
    page,
  }) => {
    await expect(button(page, 'Redo')).toBeDisabled();
    await page.keyboard.press('Tab');
    await expect(button(page, 'Undo')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(button(page, 'Notes')).toBeFocused();
  });

  test("a click and the game's key do the same", async ({ page }) => {
    await button(page, 'Undo').click();
    await expect(status(page)).toContainText('1 moves');
    await expect(button(page, 'Redo')).toBeEnabled();
    await page.keyboard.press('r');
    await expect(status(page)).toContainText('2 moves');
    await expect(button(page, 'Redo')).toBeDisabled();
  });

  test('a toggle flips its pressed state, by click and by key', async ({
    page,
  }) => {
    await button(page, 'Notes').click();
    await expect(button(page, 'Notes')).toHaveAttribute('aria-pressed', 'true');
    await expect(status(page)).toContainText('notes on');
    await page.keyboard.press('n');
    await expect(button(page, 'Notes')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('a click stays with the button', async ({ page }) => {
    const reached = await page.evaluate(() => {
      const seen: string[] = [];
      document.addEventListener('click', () => seen.push('click'));
      document.addEventListener('pointerdown', () => seen.push('pointerdown'));
      (window as unknown as { seen: string[] }).seen = seen;
      return seen.length;
    });
    expect(reached).toBe(0);
    await button(page, 'Hint').click();
    await expect(status(page)).toContainText('1 hints');
    expect(
      await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
    ).toEqual([]);
  });
});

test.describe('on a phone held upright', () => {
  test.use({
    viewport: { width: 402, height: 714 },
    hasTouch: true,
    isMobile: true,
  });

  test('spans the width, shows no keys, and gives a finger 44 pixels', async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto(story(`&globals=scale:${402 / 320};layout:tall`));
    const bar = page.locator('[data-slot=action-bar]');
    await bar.waitFor();
    await expect(bar).toHaveAttribute('data-layout', 'bar');
    await button(page, 'Hint').tap();
    await expect(status(page)).toContainText('1 hints');
    await expect(button(page, 'Undo')).toHaveText('Undo');
    const barBox = await bar.boundingBox();
    const parentWidth = await bar.evaluate(
      element => element.parentElement!.clientWidth,
    );
    expect(barBox!.width).toBeGreaterThanOrEqual(parentWidth - 1);
    for (const name of ['Undo', 'Redo', 'Notes', 'Hint']) {
      const box = await button(page, name).boundingBox();
      expect(box!.width, name).toBeGreaterThanOrEqual(44);
      expect(box!.height, name).toBeGreaterThanOrEqual(44);
    }
    expect(errors).toEqual([]);
  });
});
