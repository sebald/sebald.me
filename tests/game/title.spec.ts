import type { Page } from '@playwright/test';
import type { Save } from '@sebald/pushback/lib/save';
import { PLAYER_IDS, PLAYER_SHEETS } from '@sebald/pushback/lib/sprites';

import {
  choose,
  current,
  expect,
  open,
  openWith,
  press,
  said,
  saveWith,
  screen,
  test,
  toMenu,
} from './game';

test.describe('the title', { tag: '@desktop-only' }, () => {
  test('fetches who can be picked once the menu opens, not on the splash', async ({
    page,
  }) => {
    const requested: string[] = [];
    page.on('request', request => requested.push(request.url()));
    await open(page);
    expect(
      PLAYER_IDS.filter(sheet =>
        requested.some(url => url.includes(`/${sheet}.`)),
      ),
    ).toEqual([]);
    await page.keyboard.press('Enter');
    // Next adds a hash to a file's name: match on its base name
    await expect
      .poll(() =>
        PLAYER_IDS.filter(
          sheet => !requested.some(url => url.includes(`/${sheet}.`)),
        ),
      )
      .toEqual([]);
  });

  test('with a saved run, fetches only the active character sheet on menu open', async ({
    page,
  }) => {
    const requested: string[] = [];
    page.on('request', request => requested.push(request.url()));
    const save = saveWith({});
    const active = PLAYER_SHEETS[save.run!.role][save.run!.look];
    await openWith(page, save);
    await page.keyboard.press('Enter');
    await expect
      .poll(() => requested.some(url => url.includes(`/${active}.`)))
      .toBe(true);
    expect(
      PLAYER_IDS.filter(
        sheet =>
          sheet !== active && requested.some(url => url.includes(`/${sheet}.`)),
      ),
    ).toEqual([]);
  });

  test('opens on the splash, Enter shows the menu', async ({ page }) => {
    await open(page);
    await expect(screen(page).getByText('Press Enter to play')).toBeVisible();
    await page.keyboard.press('Enter');
    const menu = screen(page).getByRole('list', { name: 'Title menu' });
    // No run yet: no Continue
    await expect(menu.getByRole('button')).toHaveText([
      'Start',
      /^Glossary/,
      'How to play',
      'Options',
    ]);
    await expect(current(page)).toHaveText('Start');
  });

  test('the menu takes a key while it is still opening', async ({ page }) => {
    await open(page);
    // Not `press`, which waits for the page to rest
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowUp');
    await expect(current(page)).toHaveText('Options');
    // The call does not come back over it
    await expect(screen(page).getByText('Press Enter to play')).toHaveCount(0);
  });

  test('the arrows move through the menu and say what an item does', async ({
    page,
  }) => {
    await toMenu(page);
    await page.keyboard.press('ArrowDown');
    await expect(current(page)).toHaveText(/^Glossary/);
    // Shown beside the menu, and said
    await expect(
      screen(page)
        .getByText('Nothing collected yet.', { exact: false })
        .first(),
    ).toBeVisible();
    await expect(said(page)).toContainText('Nothing collected yet.');
    await page.keyboard.press('ArrowUp');
    await expect(current(page)).toHaveText('Start');
    // Round past the top to the bottom
    await page.keyboard.press('ArrowUp');
    await expect(current(page)).toHaveText('Options');
  });

  test('How to play opens in place of the logo, and Escape goes back', async ({
    page,
  }) => {
    await toMenu(page);
    const logo = screen(page).getByRole('img', { name: 'Pushback' });
    await choose(page, 'How to play');
    await expect(
      screen(page).getByRole('heading', { name: 'How it works' }),
    ).toBeVisible();
    await expect(logo).toBeHidden();
    // Still the title for a screen reader
    await expect(screen(page)).toHaveAccessibleName('Pushback, title');
    await page.keyboard.press('Escape');
    await expect(
      screen(page).getByRole('list', { name: 'Title menu' }),
    ).toBeVisible();
    await expect(logo).toBeVisible();
  });

  test('Options change the mode, and the save keeps it', async ({ page }) => {
    await toMenu(page);
    await choose(page, 'Options');
    const options = screen(page).getByRole('list', { name: 'Options' });
    await expect(
      options.getByRole('button', { name: 'Mode Easy' }),
    ).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(
      options.getByRole('button', { name: 'Mode Normal' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(
      screen(page).getByRole('list', { name: 'Title menu' }),
    ).toBeVisible();

    await page.reload();
    await toMenu(page);
    await choose(page, 'Options');
    await expect(
      screen(page).getByRole('button', { name: 'Mode Normal' }),
    ).toBeVisible();
  });

  test('Options switch fullscreen, and follow it when it is left', async ({
    page,
  }) => {
    await toMenu(page);
    await choose(page, 'Options');
    const options = screen(page).getByRole('list', { name: 'Options' });
    await choose(page, 'Fullscreen Off');
    await expect(
      options.getByRole('button', { name: 'Fullscreen On' }),
    ).toBeVisible();
    // The browser's own way out: Escape there never reaches the page
    await page.evaluate(() => document.exitFullscreen());
    await expect(
      options.getByRole('button', { name: 'Fullscreen Off' }),
    ).toBeVisible();
  });

  test('the game fills the window, the middle of the page', async ({
    page,
  }) => {
    for (const { width, height } of [
      { width: 1440, height: 790 },
      { width: 1900, height: 830 },
      { width: 780, height: 700 },
    ]) {
      await page.setViewportSize({ width, height });
      await open(page);
      const box = (await screen(page).boundingBox())!;
      // But for less than a stage pixel at its edges
      expect(width - box.width).toBeLessThan(10);
      expect(height - box.height).toBeLessThan(10);
      expect(Math.abs(box.y)).toBeLessThan(10);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
  });

  test('without fullscreen in the browser, Options leave it out', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      Object.defineProperty(document, 'fullscreenEnabled', { value: false }),
    );
    await toMenu(page);
    await choose(page, 'Options');
    const options = screen(page).getByRole('list', { name: 'Options' });
    await expect(options.getByRole('button', { name: /^Mode/ })).toBeVisible();
    await expect(
      options.getByRole('button', { name: /^Fullscreen/ }),
    ).toHaveCount(0);
  });

  /** Options on a save, the mode switched: the question it asks first */
  const switchMode = async (page: Page, save: Save) => {
    await openWith(page, save);
    await press(page, 'Enter');
    await choose(page, 'Options');
    await page.keyboard.press('ArrowRight');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    return dialog;
  };

  test('switching the mode with a run in play says it goes', async ({
    page,
  }) => {
    await expect(await switchMode(page, saveWith())).toContainText(
      'so switching starts over and deletes your run as PM.',
    );
  });

  test('switching the mode lists everything it deletes', async ({ page }) => {
    await expect(
      await switchMode(page, saveWith({ glossary: true })),
    ).toContainText(
      /so switching starts over and deletes your run as PM and \d+ collected lines\./,
    );
  });

  test('M mutes and unmutes, anywhere', async ({ page }) => {
    await toMenu(page);
    const sound = screen(page).getByRole('button', { name: 'Sound (M)' });
    const before = await sound.getAttribute('aria-pressed');
    await page.keyboard.press('m');
    await expect(sound).not.toHaveAttribute('aria-pressed', before!);
    await page.keyboard.press('m');
    await expect(sound).toHaveAttribute('aria-pressed', before!);
  });

  test('a window too small for the menus asks to grow, then plays', async ({
    page,
  }) => {
    // Under the smallest scale (2.25): 700 wide is about 2x
    await page.setViewportSize({ width: 700, height: 500 });
    await open(page);
    await expect(
      screen(page).getByText('Make the window bigger to play.'),
    ).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(screen(page).getByText('Press Enter to play')).toBeVisible();
  });

  test('left alone, it plays the demo; a key brings the menu back', async ({
    page,
  }) => {
    await toMenu(page);
    // One jump on purpose: the demo sends no score, and a jump is the same every run
    await page.clock.runFor(21_000);
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    await page.keyboard.press('Space');
    await expect(
      screen(page).getByRole('list', { name: 'Title menu' }),
    ).toBeVisible();
  });
});

test('the licence opens without starting play', async ({ page, isMobile }) => {
  await open(page);
  const link = screen(page).getByRole('link', { name: /Game licence/ });
  await expect(link).toHaveText('© 2026 Sebastian Sebald');
  const popup = page.waitForEvent('popup');
  if (isMobile) await link.tap();
  else await link.press('Enter');
  const licence = await popup;
  await expect(licence.getByText(/Non-commercial game licence/)).toBeVisible();
  await licence.close();
  await expect(
    screen(page).getByText(/(Press Enter|Tap) to play/),
  ).toBeVisible();
});
