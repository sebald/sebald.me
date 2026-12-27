import type { Page } from '@playwright/test';

import { expect, open, screen, test } from './game';

/**
 * The page as in the installed app. No browser lets a test set the display
 * mode, so the styles that ask for it are changed: in the document of a
 * build and in files on the dev server
 */
const installed = (page: Page) =>
  page.route(/\.css(\?|$)|\/lab\/pushback$/, async route => {
    const response = await route.fetch();
    const text = await response.text();
    await route.fulfill({
      response,
      // As long as before: the document gives the length of the styles it holds
      body: text.replace(/(display-mode:\s*)standalone/g, '$1browser   '),
    });
  });

const siteParts = (page: Page) => [
  page.getByRole('contentinfo'),
  page.getByRole('link', { name: 'Back to home' }),
];

test.describe('the game as an app', () => {
  test('shows only the game once installed, and nothing scrolls', async ({
    page,
  }) => {
    await installed(page);
    await open(page);
    for (const part of siteParts(page)) await expect(part).toBeHidden();
    const size = page.viewportSize()!;
    const stage = (await screen(page).boundingBox())!;
    expect(stage.y).toBeLessThan(2);
    expect(size.height - stage.height).toBeLessThan(4);
    const spare = await page.evaluate(() => {
      const { scrollHeight, clientHeight } = document.documentElement;
      return scrollHeight - clientHeight;
    });
    expect(spare).toBe(0);
  });

  test('keeps the site around it in a tab', async ({ page }) => {
    await open(page);
    for (const part of siteParts(page)) await expect(part).toBeVisible();
  });
});
