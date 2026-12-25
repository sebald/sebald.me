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

const openTall = async (page: Page) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await page.goto(
    `/iframe.html?id=components-actionbar--main-step&viewMode=story&globals=scale:${402 / 320};layout:tall`,
  );
  const box = (await button(page, 'More').boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};

/** The row that lies where the button was */
const rowAt = (page: Page, [x, y]: readonly [number, number]) =>
  page.evaluate(
    at =>
      document
        .elementFromPoint(at[0]!, at[1]!)
        ?.closest('[role^=menuitem]')
        ?.textContent?.trim(),
    [x, y],
  );

test.describe('under a finger', () => {
  test.use({ hasTouch: true });

  test('a double tap on the button opens it and chooses nothing', async ({
    page,
  }) => {
    const at = await openTall(page);
    await page.touchscreen.tap(...at);
    await page.touchscreen.tap(...at);
    expect(await rowAt(page, at)).toBeTruthy();
    // Longer than a chosen row takes to close it
    await page.waitForTimeout(300);
    await expect(page.getByRole('menu')).toBeVisible();
    await expect(page.locator('p').last()).toHaveText('3 placed');
    // A tap that no longer belongs to the first is one on the row
    await page.waitForTimeout(300);
    await page.touchscreen.tap(...at);
    await expect(page.getByRole('menu')).toBeHidden();
  });

  test('a quick tap on a row beside the button chooses it', async ({
    page,
  }) => {
    const at = await openTall(page);
    await page.touchscreen.tap(...at);
    const leave = (await page
      .getByRole('menuitem', { name: 'Leave' })
      .boundingBox())!;
    await page.touchscreen.tap(leave.x + 20, leave.y + leave.height / 2);
    await expect(page.locator('p').last()).toContainText('Left');
  });
});

test('a key chooses at once, however fast', async ({ page }) => {
  await openTall(page);
  await button(page, 'More').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.locator('p').last()).toContainText('Left');
});

test.describe('in motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  const menu = (page: Page) => page.locator('[data-slot=menu]');

  /** Slow enough to press a key on the way */
  const slowly = (page: Page) =>
    page.addStyleTag({
      content:
        '[data-slot=menu], [role=presentation] { transition-duration: 20s !important; }',
    });

  /** On its way: the menu has the focus, and there is something to turn round */
  const underWay = (page: Page) =>
    expect
      .poll(() =>
        menu(page).evaluate(
          element =>
            element.contains(document.activeElement) &&
            Number(getComputedStyle(element).opacity) > 0.1,
        ),
      )
      .toBe(true);

  test('Escape and the button turn it round on the way', async ({ page }) => {
    await page.goto(
      '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
    );
    await button(page, 'More').waitFor();
    await slowly(page);
    await button(page, 'More').click();
    await expect(menu(page)).toHaveAttribute('data-open');
    await underWay(page);
    await page.keyboard.press('Escape');
    await expect(menu(page)).toHaveAttribute('data-closed');
    // Not only once it has gone
    await expect(button(page, 'More')).toBeFocused();
    await expect(page.getByText('The clock runs')).toBeVisible();
    await button(page, 'More').click();
    await expect(menu(page)).toHaveAttribute('data-open');
    await underWay(page);
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem', { name: 'Leave' })).toBeFocused();
  });

  const scrim = (page: Page) =>
    page.locator('[role=presentation].bg-\\(--bui-scrim\\)');

  test('a chosen row lets it go over what it leads to, which is there already', async ({
    page,
  }) => {
    await page.goto(
      '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
    );
    await button(page, 'More').waitFor();
    await button(page, 'More').click();
    await expect(menu(page)).toHaveCSS('opacity', '1');
    await slowly(page);
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    await expect(page.getByRole('alertdialog')).toBeFocused();
    await expect(menu(page)).toHaveAttribute('data-ending-style');
    // The stage is dimmed once, by the menu's
    const dialog = page.locator('[data-slot=dialog]');
    await expect(scrim(page)).toHaveCSS('opacity', '1');
    await expect(dialog).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    // The question lies over the menu, not under it
    expect(
      await page.getByRole('alertdialog').evaluate(element => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(x + width / 2, y + height / 2),
        );
      }),
    ).toBe(true);
    // No press is lost on it
    expect(
      await menu(page).evaluate(element => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(x + width / 2, y + height - 5),
        );
      }),
    ).toBe(false);
    await menu(page).evaluate(element =>
      element.getAnimations().forEach(animation => animation.finish()),
    );
    await expect(menu(page)).toHaveCount(0);
    await expect(dialog).toHaveCSS('background-color', 'rgba(7, 8, 13, 0.8)');
  });

  test('once gone it leaves the focus with the dialog', async ({ page }) => {
    await page.goto(
      '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
    );
    await button(page, 'More').click();
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    await expect(menu(page)).toHaveCount(0);
    await expect(page.getByRole('alertdialog')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(button(page, 'More')).toBeFocused();
  });

  for (const key of ['Enter', 'o'])
    test(`opened by ${key} it is there at once, and still has a way out`, async ({
      page,
    }) => {
      await page.goto(
        '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
      );
      await button(page, 'More').focus();
      await slowly(page);
      await page.keyboard.press(key);
      await expect(menu(page)).toHaveCSS('opacity', '1', { timeout: 1000 });
      await expect(scrim(page)).toHaveCSS('opacity', '1', { timeout: 1000 });
      await page.keyboard.press('Escape');
      await expect(menu(page)).toHaveAttribute('data-ending-style');
      await expect(button(page, 'More')).toBeFocused();
    });

  test('opened by a key it scrolls nothing', async ({ page }) => {
    await openTall(page);
    await slowly(page);
    await button(page, 'More').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[role^=menuitem]').first()).toBeFocused();
    const scrolled = await menu(page).evaluate(element => {
      let sum = 0;
      for (let at = element.parentElement; at; at = at.parentElement)
        sum += at.scrollTop;
      return sum;
    });
    expect(scrolled).toBe(0);
  });
});

test('with reduced motion it is there and gone at once', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=components-menu--more-menu&viewMode=story&globals=scale:3',
  );
  await button(page, 'More').click();
  const panel = page.locator('[data-slot=menu]');
  await expect(panel).toBeVisible();
  for (const part of [
    panel,
    page.locator('[role=presentation][data-open]').first(),
  ])
    expect(
      await part.evaluate(
        element => getComputedStyle(element).transitionProperty,
      ),
    ).toBe('none');
});
