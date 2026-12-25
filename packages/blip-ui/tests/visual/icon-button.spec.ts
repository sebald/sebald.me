import { type Page, expect, test } from '@playwright/test';

/**
 * A button of the controls over a menu (the shop): Enter and Space are the
 * button's while it has the focus, which a click on it does not give it. No screenshots, so it runs on any system
 */
const open = async (page: Page, globals = 'scale:3') => {
  await page.goto(
    `/iframe.html?id=components-notification--bought-a-rope&viewMode=story&globals=${globals}`,
  );
  await sound(page).waitFor();
  await sound(page).evaluate(button => {
    button.addEventListener('click', () => {
      button.dataset.pressed = String(Number(button.dataset.pressed ?? 0) + 1);
    });
  });
};

const sound = (page: Page) => page.getByRole('button', { name: 'Sound (M)' });
const pressed = (page: Page) =>
  sound(page).evaluate(button => Number(button.dataset.pressed ?? 0));
/** The menu's pick buys and says so */
const bought = (page: Page) =>
  page.locator('[data-slot=notification]').getByText('Bought a Rope for 45g.');

for (const [where, globals, viewport] of [
  ['in a corner', 'scale:3', { width: 960, height: 600 }],
  ['in the bar', 'scale:1.125;layout:tall', { width: 402, height: 714 }],
] as const)
  test.describe(`a button of the controls ${where}, over a menu`, () => {
    test.use({ viewport });

    for (const key of ['Enter', 'Space'])
      test(`${key} presses it while it has the focus, and picks nothing`, async ({
        page,
      }) => {
        await open(page, globals);
        await sound(page).focus();
        await page.keyboard.press(key);
        expect(await pressed(page)).toBe(1);
        await expect(bought(page)).toBeHidden();
      });

    for (const key of ['Enter', 'Space'])
      test(`after a click on it ${key} is the menu's`, async ({ page }) => {
        await open(page, globals);
        await sound(page).click();
        expect(await pressed(page)).toBe(1);
        await page.keyboard.press(key);
        await expect(bought(page)).toBeVisible();
        expect(await pressed(page)).toBe(1);
      });
  });

test('the arrows are still the menu’s from a focused button', async ({
  page,
}) => {
  await open(page);
  await sound(page).focus();
  await page.keyboard.press('ArrowDown');
  await expect(
    page.locator('[data-slot=picker-item] [aria-current=true]'),
  ).toHaveText('Tonic');
});
