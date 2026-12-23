import { type Page, expect, test } from '@playwright/test';

/**
 * Tabs over a menu (the filtered list): Enter and Space are the focused
 * tab's until it is open, then the menu's. No screenshots, so it runs on
 * any system
 */
const open = async (page: Page) => {
  await page.goto(
    '/iframe.html?id=patterns-filtered-list--browse-wares&viewMode=story&globals=scale:3',
  );
  await tab(page, 'All').waitFor();
};

const tab = (page: Page, name: string) => page.getByRole('tab', { name });
const expectOpen = (page: Page, name: string) =>
  expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
/** A menu's pick buys, so the gold tells whether the key reached the menu */
const gold = (page: Page) => page.getByText(/\d+g to spend\./);

test.describe('a focused tab over a menu', () => {
  for (const key of ['Enter', 'Space'])
    test(`${key} opens the tab the arrows reached, and picks nothing`, async ({
      page,
    }) => {
      await open(page);
      await tab(page, 'All').focus();
      await page.keyboard.press('ArrowRight');
      await expect(tab(page, 'Sale')).toBeFocused();
      await page.keyboard.press(key);
      await expectOpen(page, 'Sale');
      await expect(gold(page)).toHaveText('60g to spend.');
    });

  test('so does Enter after a click on another tab', async ({ page }) => {
    await open(page);
    await tab(page, 'Sale').click();
    await expectOpen(page, 'Sale');
    await page.keyboard.press('ArrowLeft');
    await expect(tab(page, 'All')).toBeFocused();
    await page.keyboard.press('Enter');
    await expectOpen(page, 'All');
    await expect(gold(page)).toHaveText('60g to spend.');
  });

  for (const key of ['Enter', 'Space'])
    test(`on the open tab ${key} is the menu's, as after a click on it`, async ({
      page,
    }) => {
      await open(page);
      await tab(page, 'Sale').click();
      await expect(tab(page, 'Sale')).toBeFocused();
      await page.keyboard.press(key);
      await expect(gold(page)).not.toHaveText('60g to spend.');
      await expectOpen(page, 'Sale');
    });

  test('Enter picks the menu’s row with no tab focused', async ({ page }) => {
    await open(page);
    await page.keyboard.press('Enter');
    await expect(gold(page)).not.toHaveText('60g to spend.');
  });
});
