import { type Page, expect, test } from '@playwright/test';

/**
 * The saves pattern's keys, run against its example: Save and Load as the
 * tabs of one window over three slots. Left and Right switch the tab,
 * Enter saves or loads and the screen says so; saving over a game asks
 * first, naming it; an empty slot cannot be loaded. No screenshots, so it
 * runs on any system
 */
const story = (id = 'save-or-load', globals = 'scale:3') =>
  `/iframe.html?id=patterns-saves--${id}&viewMode=story&globals=${globals}`;

/** The row the cursor is on, by its name (the row's first line) */
const current = (page: Page) =>
  page
    .locator('[data-slot=picker-item]:has([aria-current=true])')
    .first()
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

const tab = (page: Page) => page.locator('[role=tab][aria-selected=true]');
const title = (page: Page) =>
  page.locator('[data-slot=tab-panel] > [data-slot=window] [data-slot=title]');
/** The visible line under the window, not the live region that repeats it */
const said = (page: Page, words: string | RegExp) =>
  page.locator('[data-slot=text]').filter({ hasText: words });
const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

test.describe('the saves pattern', () => {
  test('the slots say what they hold; an empty one says Empty', async ({
    page,
  }) => {
    await page.goto(story());
    await page.locator('[data-slot=picker]').waitFor();
    await expect(tab(page)).toHaveText('Save');
    await expect(title(page)).toHaveText('Save to a slot');
    expect(await current(page)).toBe('Slot 1: Hollow Gate');
    const picker = page.locator('[data-slot=picker]');
    await expect(picker).toContainText('3:25:00');
    await expect(picker).toContainText('Rowan, level 4 · 1 Dec, 18:40');
    await expect(picker).toContainText('Slot 3: Empty');
  });

  test('saving into an empty slot writes it at once and says so', async ({
    page,
  }) => {
    await page.goto(story());
    await page.locator('[data-slot=picker]').waitFor();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Slot 3: Empty');
    await page.keyboard.press('Enter');
    await expect(said(page, 'Saved to slot 3.')).toBeVisible();
    await expect(page.locator('[data-slot=picker]')).toContainText(
      'Slot 3: The old well',
    );
  });

  test('saving over a game asks first, naming it; Esc keeps it', async ({
    page,
  }) => {
    await page.goto(story());
    await page.locator('[data-slot=picker]').waitFor();
    await page.keyboard.press('Enter'); // Slot 1 holds Hollow Gate
    const ask = page.getByRole('alertdialog', { name: 'Save over slot 1?' });
    await expect(ask).toBeVisible();
    await expect(ask).toContainText('Hollow Gate');
    await page.keyboard.press('Escape');
    await expect(ask).toBeHidden();
    await expect(said(page, 'Saved to slot 1.')).toHaveCount(0);
    expect(await left(page)).toBe(0);
    // Asked again, answered: the safe option is first, the save second
    await page.keyboard.press('Enter');
    await expect(ask).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(ask).toBeHidden();
    await expect(said(page, 'Saved to slot 1.')).toBeVisible();
    await expect(page.locator('[data-slot=picker]')).toContainText(
      'Slot 1: The old well',
    );
  });

  test('Left and Right switch between Save and Load, round; the window keeps its size', async ({
    page,
  }) => {
    await page.goto(story());
    await page.locator('[data-slot=picker]').waitFor();
    const size = () =>
      page.locator('[data-slot=tabs]').evaluate(el => {
        const box = el.getBoundingClientRect();
        return [Math.round(box.width), Math.round(box.height)];
      });
    const first = await size();
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('Load');
    await expect(title(page)).toHaveText('Load a slot');
    expect(await size()).toEqual(first);
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('Save');
  });

  test('loading a slot says so; an empty slot is refused', async ({ page }) => {
    await page.goto(story('loading'));
    await page.locator('[data-slot=picker]').waitFor();
    await expect(tab(page)).toHaveText('Load');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Slot 3: Empty');
    await page.keyboard.press('Enter');
    await expect(said(page, /^Loaded/)).toHaveCount(0);
    await page.keyboard.press('ArrowDown'); // Back
    await page.keyboard.press('ArrowDown'); // Slot 1
    expect(await current(page)).toBe('Slot 1: Hollow Gate');
    await page.keyboard.press('Enter');
    await expect(said(page, 'Loaded slot 1.')).toBeVisible();
  });

  test('with nothing saved no slot can be loaded', async ({ page }) => {
    await page.goto(story('no-saves'));
    await page.locator('[data-slot=picker]').waitFor();
    const picker = page.locator('[data-slot=picker]');
    for (const slot of [1, 2, 3])
      await expect(picker).toContainText(`Slot ${slot}: Empty`);
    await page.keyboard.press('Enter');
    await expect(said(page, /^Loaded/)).toHaveCount(0);
  });

  test('Back and Esc leave', async ({ page }) => {
    await page.goto(story());
    await page.locator('[data-slot=picker]').waitFor();
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back');
    await page.keyboard.press('Enter');
    expect(await left(page)).toBe(1);
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(2);
  });
});
