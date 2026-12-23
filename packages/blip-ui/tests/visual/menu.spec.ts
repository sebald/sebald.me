import { type Page, expect, test } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test('an action that asks first: the question takes the focus, and gives it back', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
  );
  await button(page, 'More').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('The clock stands')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitem', { name: 'Leave' })).toBeFocused();
  await page.keyboard.press('Enter');
  const question = page.getByRole('alertdialog');
  await expect(question).toBeVisible();
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(question).toBeFocused();
  await expect(page.getByText('The clock runs')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(question).toBeHidden();
  await expect(button(page, 'More')).toBeFocused();
});

for (const from of ['nowhere', 'a button of the screen'])
  test(`opened by the game's key with the focus on ${from}, a question from a row gives it back`, async ({
    page,
  }) => {
    await page.goto(
      '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
    );
    await button(page, 'More').waitFor();
    if (from !== 'nowhere') await button(page, 'Hint').focus();
    await page.keyboard.press('o');
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    const question = page.getByRole('alertdialog');
    await expect(question).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(question).toBeHidden();
    await expect(
      button(page, from === 'nowhere' ? 'More' : 'Hint'),
    ).toBeFocused();
  });

test.describe('on a page zoomed to 200%', () => {
  // A laptop's window, 1280 by 800
  test.use({ viewport: { width: 640, height: 400 } });

  test('every row can be reached and seen, and the page is where it was after', async ({
    page,
  }) => {
    await page.goto('/iframe.html?id=components-menu--small&viewMode=story');
    await button(page, 'More').focus();
    await expect(button(page, 'More')).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Enter');
    const rows = page.locator('[role^=menuitem]');
    await expect(rows).toHaveCount(4);
    for (let at = 0; at < 4; at++) {
      await expect(rows.nth(at)).toBeFocused();
      await expect(rows.nth(at)).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Escape');
    await expect(button(page, 'More')).toBeFocused();
    await expect(button(page, 'More')).toBeInViewport({ ratio: 1 });
  });
});

for (const layout of ['wide', 'tall'])
  test(`a slow click on the button only opens it, on the ${layout} stage`, async ({
    page,
  }) => {
    if (layout === 'tall')
      await page.setViewportSize({ width: 402, height: 714 });
    await page.goto(
      `/iframe.html?id=components-actionbar--main-step&viewMode=story&globals=scale:${layout === 'tall' ? 402 / 320 : 3};layout:${layout}`,
    );
    await button(page, 'More').hover();
    await page.mouse.down();
    await expect(page.getByRole('menu')).toBeVisible();
    // Base UI takes a release for a choice from 200 ms on
    await page.waitForTimeout(400);
    await page.mouse.up();
    await page.waitForTimeout(100);
    await expect(page.getByRole('menu')).toBeVisible();
    await expect(page.locator('p').last()).toHaveText('3 placed');
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(page.locator('p').last()).toContainText('Left');
  });
