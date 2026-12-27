import type { Page } from '@playwright/test';
import { GROUND } from '@sebald/postmortem/lib/ground';

import { choose, expect, open, screen, test } from './game';

const PATH = '/lab/postmortem';

/**
 * The page as in the installed app. No browser lets a test set the display
 * mode, so what asks for it is changed: the styles, in the document of a
 * build and in files on the dev server, and `matchMedia`
 */
const installed = async (page: Page) => {
  await page.route(/\.css(\?|$)|\/lab\/postmortem$/, async route => {
    const response = await route.fetch();
    const text = await response.text();
    await route.fulfill({
      response,
      // As long as before: the document gives the length of the styles it holds
      body: text.replace(/(display-mode:\s*)standalone/g, '$1browser   '),
    });
  });
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = query =>
      real(query.includes('display-mode: standalone') ? 'all' : query);
  });
};

test.describe('the game as an app', () => {
  test('has a manifest of its own, for its page only', async ({ request }) => {
    const manifestOf = async (path: string) =>
      (await (await request.get(path)).text()).match(
        /<link rel="manifest" href="([^"]+)"/,
      )?.[1];
    for (const path of ['/', '/lab'])
      expect(await manifestOf(path), path).toBeUndefined();
    expect(await manifestOf('/lab/pushback')).not.toContain(PATH);

    const response = await request.get((await manifestOf(PATH))!);
    expect(response.headers()['content-type']).toContain('manifest+json');
    const manifest = await response.json();
    expect(manifest).toMatchObject({
      id: PATH,
      start_url: PATH,
      scope: PATH,
      display: 'standalone',
      background_color: GROUND,
    });
    expect(manifest.icons).toHaveLength(3);
    for (const { src } of manifest.icons) {
      const icon = await request.get(src);
      expect(icon.ok(), src).toBe(true);
      expect(icon.headers()['content-type']).toBe('image/png');
    }
  });

  test('shows only the game once installed, and nothing scrolls', async ({
    page,
  }) => {
    await installed(page);
    await open(page);
    await expect(page.getByRole('contentinfo')).toBeHidden();
    await expect(page.getByRole('link', { name: 'Back to home' })).toBeHidden();
    const size = page.viewportSize()!;
    const stage = (await screen(page, 'Title').boundingBox())!;
    expect(stage.y).toBeLessThan(2);
    expect(size.width - stage.width).toBeLessThan(4);
    expect(size.height - stage.height).toBeLessThan(4);
    const around = await page.evaluate(() => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const canvas = document.createElement('canvas').getContext('2d')!;
      canvas.fillStyle = getComputedStyle(
        document.documentElement,
      ).backgroundColor;
      return { spare: scrollHeight - clientHeight, ground: canvas.fillStyle };
    });
    expect(around).toEqual({ spare: 0, ground: GROUND });

    await choose(page, 'Options');
    await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /home screen|as an app/ }),
    ).toHaveCount(0);
  });

  test('says in the options how to install it', async ({ page }, {
    project,
  }) => {
    const name =
      project.name === 'phone' ? 'Add to home screen' : 'Install as an app';
    await open(page);
    await choose(page, 'Options');
    await choose(page, name);
    const hint = page.getByRole('dialog', { name });
    await expect(hint).toContainText('browser');
    await hint.getByRole('button', { name: 'Close' }).click();
    await expect(hint).toBeHidden();
    await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
  });
});
