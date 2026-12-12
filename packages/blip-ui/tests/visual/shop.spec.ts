import { type Page, expect, test } from '@playwright/test';

/**
 * The shop pattern's keys, run against its example: Buy and Sell as the
 * tabs of one window, the gold always in sight. Left and Right switch the
 * tab, Enter buys or sells and the gold follows at once, a ware out of
 * reach is refused (the gold stays), and an item the shop would not sell
 * back is asked about first. No screenshots, so it runs on any system
 */
const story = (id = 'buy-and-sell', globals = 'scale:3') =>
  `/iframe.html?id=patterns-shop--${id}&viewMode=story&globals=${globals}`;

/** The row the cursor is on, by its name (the row's first line) */
const current = (page: Page) =>
  page
    .locator(
      '[data-slot=tab-panel]:not([inert]) [data-slot=picker-item]:has([aria-current=true])',
    )
    .first()
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

const gold = (page: Page) => page.locator('[data-slot=readout]').first();
const tab = (page: Page) => page.locator('[role=tab][aria-selected=true]');
const title = (page: Page) =>
  page.locator(
    '[data-slot=tab-panel]:not([inert]) > [data-slot=window] [data-slot=title]',
  );
/** The notification under the window, not the live region that repeats it */
const said = (page: Page, words: string | RegExp) =>
  page.locator('[data-slot=notification] p:visible').filter({ hasText: words });
const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

test.describe('the shop pattern', () => {
  test('the gold is in sight and follows a buy at once; the result is a notification under the window', async ({
    page,
  }) => {
    await page.goto(story());
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await expect(gold(page)).toHaveText(/Gold\s*60/);
    expect(await current(page)).toBe('Tonic');
    await page.keyboard.press('Enter');
    await expect(gold(page)).toHaveText(/Gold\s*35/);
    await expect(said(page, 'Bought a Tonic for 25g. 35g left.')).toBeVisible();
  });

  test('a ware out of reach is refused: the gold and the pack stay', async ({
    page,
  }) => {
    await page.goto(story());
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await page.keyboard.press('Enter'); // a Tonic, 35g left
    await expect(said(page, /^Bought/)).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Rope'); // 45g, 10g short
    // The cursor moved: the Tonic's notification went with the key
    await expect(said(page, /^Bought/)).toHaveCount(0);
    await page.keyboard.press('Enter');
    await expect(gold(page)).toHaveText(/Gold\s*35/);
    // A refusal buys nothing and says nothing of its own: the row does
    await expect(said(page, /^Bought/)).toHaveCount(0);
  });

  test('Left and Right switch between Buy and Sell, round; the window keeps its size', async ({
    page,
  }) => {
    await page.goto(story());
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    const size = () =>
      page.locator('[data-slot=tabs]').evaluate(el => {
        const box = el.getBoundingClientRect();
        return [Math.round(box.width), Math.round(box.height)];
      });
    const first = await size();
    await expect(tab(page)).toHaveText('Buy');
    await expect(title(page)).toHaveText('Wares');
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('Sell');
    await expect(title(page)).toHaveText('Your pack');
    expect(await current(page)).toBe('Tonic');
    expect(await size()).toEqual(first);
    await page.keyboard.press('ArrowRight');
    await expect(tab(page)).toHaveText('Buy');
    await page.keyboard.press('ArrowLeft');
    await expect(tab(page)).toHaveText('Sell');
  });

  test('selling pays at once; an item the shop does not stock is asked about first', async ({
    page,
  }) => {
    await page.goto(story());
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await page.keyboard.press('ArrowRight'); // Sell
    await page.keyboard.press('Enter'); // a Tonic, 12g
    await expect(gold(page)).toHaveText(/Gold\s*72/);
    await expect(said(page, 'Sold a Tonic for 12g. 72g left.')).toBeVisible();
    // The heirloom is the last item: Tonic, Rope, Lucky charm, Heirloom
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Heirloom');
    await page.keyboard.press('Enter');
    const ask = page.getByRole('alertdialog', { name: 'Sell the Heirloom?' });
    await expect(ask).toBeVisible();
    // Esc keeps it
    await page.keyboard.press('Escape');
    await expect(ask).toBeHidden();
    await expect(gold(page)).toHaveText(/Gold\s*72/);
    expect(await left(page)).toBe(0);
    // Down to the sale, Enter
    await page.keyboard.press('Enter');
    await expect(ask).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(ask).toBeHidden();
    await expect(gold(page)).toHaveText(/Gold\s*162/);
  });

  test('selling the last of an item moves the cursor to the row after it', async ({
    page,
  }) => {
    await page.goto(story());
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await page.keyboard.press('ArrowRight'); // Sell
    await page.keyboard.press('ArrowDown'); // Rope, the only one held
    expect(await current(page)).toBe('Rope');
    await page.keyboard.press('Enter');
    await expect.poll(() => current(page)).toBe('Lucky charm');
  });

  test('a full pack refuses every buy, gold or not', async ({ page }) => {
    await page.goto(story('pack-full'));
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await expect(gold(page)).toHaveText(/Gold\s*120/);
    await page.keyboard.press('Enter');
    await expect(gold(page)).toHaveText(/Gold\s*120/);
    await expect(said(page, /^Bought/)).toHaveCount(0);
  });

  test('with nothing to sell a line says why and Back is the only row', async ({
    page,
  }) => {
    await page.goto(story('nothing-to-sell'));
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await expect(tab(page)).toHaveText('Sell');
    await expect(page.getByText('Nothing to sell.')).toBeVisible();
    expect(await current(page)).toBe('Back');
  });

  test('Back and Esc leave', async ({ page }) => {
    await page.goto(story());
    await page
      .locator('[data-slot=tab-panel]:not([inert]) [data-slot=picker]')
      .waitFor();
    await page.keyboard.press('ArrowUp');
    expect(await current(page)).toBe('Back');
    await page.keyboard.press('Enter');
    expect(await left(page)).toBe(1);
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(2);
  });
});
