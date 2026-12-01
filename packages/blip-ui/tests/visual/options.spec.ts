import { type Page, expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * The options pattern's keys, run against its example: pages of steppers
 * under tabs (Sound, Display, Game). Q and E turn the page, the focus on
 * the same row; the arrows move through the rows and step them, a volume
 * stopping at its ends; each change counts at once, Defaults puts the
 * page back, Back and Esc leave. The window keeps its size as the pages
 * turn. No screenshots, so it runs on any system
 */
const story = (globals = 'scale:3', id = 'game-options') =>
  `/iframe.html?id=patterns-options--${id}&viewMode=story&globals=${globals}`;

const tab = (page: Page) => page.locator('[role=tab][aria-selected=true]');
/** The focused row's label, or the focused button's name */
const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    const field = active?.closest('[data-slot=field]');
    return (
      field?.querySelector('[data-slot=field-label]')?.textContent ??
      active?.textContent ??
      ''
    ).trim();
  });
const value = (page: Page, label: string) =>
  page
    .locator('[data-slot=form-page]:not([inert]) [data-slot=field]', {
      has: page.locator('[data-slot=field-label]', { hasText: label }),
    })
    .getByRole(label === 'Shake' || label === 'Hints' ? 'switch' : 'slider');
const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

test.describe('the options pattern', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(story());
    await page.locator('[data-slot=stepper]').first().waitFor();
    // Into the first page's first row, past the tabs and the panel
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('Music');
  });

  test('Up and Down move through the rows and the buttons, round at the ends', async ({
    page,
  }) => {
    const seen = [];
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['Effects', 'Away', 'Back', 'Music', 'Effects']);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Back');
  });

  test('a volume steps and stops at its ends; a choice goes round', async ({
    page,
  }) => {
    const music = value(page, 'Music');
    await expect(music).toHaveAttribute('aria-valuetext', '7');
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(music).toHaveAttribute('aria-valuetext', '10');
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowLeft');
    await expect(music).toHaveAttribute('aria-valuetext', '0');
    // Away, two words, flips round
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const away = value(page, 'Away');
    await expect(away).toHaveAttribute('aria-valuetext', 'Mute');
    await page.keyboard.press('ArrowRight');
    await expect(away).toHaveAttribute('aria-valuetext', 'Play');
    await page.keyboard.press('ArrowRight');
    await expect(away).toHaveAttribute('aria-valuetext', 'Mute');
  });

  test('Q and E turn the page, round at the ends, the focus on the same row', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown'); // Effects, the second row
    await page.keyboard.press('e');
    await expect(tab(page)).toHaveText('Display');
    await expect.poll(() => focused(page)).toBe('Shake');
    await page.keyboard.press('e');
    await expect(tab(page)).toHaveText('Game');
    await expect.poll(() => focused(page)).toBe('Hints');
    await page.keyboard.press('e');
    await expect(tab(page)).toHaveText('Sound');
    await page.keyboard.press('q');
    await expect(tab(page)).toHaveText('Game');
    // The arrows stay the rows': Left steps the value, the page stays
    await page.keyboard.press('ArrowLeft');
    await expect(tab(page)).toHaveText('Game');
  });

  test('a change stays as the pages turn; Defaults puts the page back', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowLeft'); // Music 6
    await page.keyboard.press('e');
    await page.keyboard.press('q');
    await expect(value(page, 'Music')).toHaveAttribute('aria-valuetext', '6');
    await page.keyboard.press('ArrowUp'); // Back
    await page.keyboard.press('ArrowRight'); // Defaults
    expect(await focused(page)).toBe('Defaults');
    await page.keyboard.press('Enter');
    await expect(value(page, 'Music')).toHaveAttribute('aria-valuetext', '7');
    expect(await left(page)).toBe(0);
  });

  test('Back and Esc leave', async ({ page }) => {
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('Enter');
    expect(await left(page)).toBe(1);
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(2);
  });

  test('Back and Defaults stay in one place on every tab', async ({ page }) => {
    const at = async () => {
      const box = await page
        .getByRole('button', { name: 'Back' })
        .boundingBox();
      return [Math.round(box!.x), Math.round(box!.y)];
    };
    const first = await at();
    for (const key of ['e', 'e']) {
      await page.keyboard.press(key);
      await expect(tab(page)).not.toHaveText('Sound');
      expect(await at()).toEqual(first);
    }
  });

  test('the window keeps its size as the pages turn', async ({ page }) => {
    const size = () =>
      page.locator('[data-slot=tabs]').evaluate(el => {
        const box = el.getBoundingClientRect();
        return [Math.round(box.width), Math.round(box.height)];
      });
    const first = await size();
    for (const key of ['e', 'e']) {
      await page.keyboard.press(key);
      expect(await size()).toEqual(first);
    }
  });

  test('a page not open is out of reach: Tab never reaches its rows', async ({
    page,
  }) => {
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      // Never on a page not open: outside the tabs, or on the open page
      const where = await page.evaluate(() =>
        document.activeElement!.closest('[inert]') ? 'shut' : 'open',
      );
      expect(where).not.toBe('shut');
    }
  });
});

test.describe('the options as a menu and settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(story('scale:3', 'options-menu'));
    await page.locator('[data-slot=picker]').waitFor();
  });

  test('Enter takes the keys into the kind picked, Esc back to the menu, Esc again leaves', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown'); // Display
    await page.keyboard.press('Enter');
    await expect.poll(() => focused(page)).toBe('Text');
    await expect(
      page.locator('[data-slot=window]').nth(1).locator('[data-slot=title]'),
    ).toHaveText('Display');
    // The kind open keeps a hollow cursor while its settings have the keys
    await expect(
      page.locator(
        '[data-slot=picker-item][data-id=Display] [data-slot=cursor][data-held]',
      ),
    ).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(value(page, 'Text')).toHaveAttribute('aria-valuetext', 'Fast');
    await page.keyboard.press('Escape');
    await expect.poll(() => focused(page)).toBe('Display');
    expect(await left(page)).toBe(0);
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(1);
  });

  test('Enter on the kind already open moves the keys in again; Esc follows where the focus is', async ({
    page,
  }) => {
    await page.keyboard.press('Enter'); // Sound
    await expect.poll(() => focused(page)).toBe('Music');
    // Back to the menu by a click, not Esc: Esc then leaves
    await page.getByRole('button', { name: 'Sound' }).focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => focused(page)).toBe('Music');
    await page.getByRole('button', { name: 'Game' }).focus();
    await page.keyboard.press('Escape');
    expect(await left(page)).toBe(1);
  });

  test('the settings window keeps its size, Defaults its place, as the kind changes', async ({
    page,
  }) => {
    const settings = page.locator('[data-slot=window]').nth(1);
    const measure = async () => {
      const box = await settings.boundingBox();
      const defaults = await page
        .getByRole('button', { name: 'Defaults' })
        .boundingBox();
      return [box!.width, box!.height, defaults!.y].map(Math.round);
    };
    const first = await measure();
    for (const kind of ['Display', 'Game']) {
      await page.getByRole('button', { name: kind }).click();
      expect(await measure()).toEqual(first);
    }
  });

  test('upright, one window at a time: the menu, then the settings with a Back', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 402, height: 714 });
    await page.goto(story('scale:1.25625;layout:tall', 'options-menu'));
    await page.locator('[data-slot=picker]').waitFor();
    await expect(page.locator('[data-slot=window]')).toHaveCount(1);
    // By keys: Enter in, Esc out, the menu's cursor on its row
    await page.keyboard.press('ArrowUp'); // Back
    await page.keyboard.press('ArrowUp'); // Game
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-slot=picker]')).toHaveCount(0);
    // Alone on the screen, the settings name it too, and take the focus
    await expect(page.locator('[data-slot=title]')).toHaveText('Options: Game');
    await expect.poll(() => focused(page)).toBe('Mode');
    await page.keyboard.press('Escape');
    await expect.poll(() => focused(page)).toBe('Game');
    // By taps: a kind, then the settings' own Back
    await page.getByRole('button', { name: 'Display' }).click();
    await expect.poll(() => focused(page)).toBe('Text');
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.locator('[data-slot=picker]')).toHaveCount(1);
    expect(await left(page)).toBe(0);
  });
});

for (const shot of [
  {
    name: 'MIN_SCALE',
    globals: 'scale:2.25',
    viewport: { width: 720, height: 405 },
  },
  { name: '3x', globals: 'scale:3', viewport: { width: 960, height: 540 } },
  {
    name: 'tall',
    globals: 'scale:1.25625;layout:tall',
    viewport: { width: 402, height: 714 },
  },
]) {
  test(`every page fits, nothing cut off or crowding the cursor (${shot.name})`, async ({
    page,
  }) => {
    await page.setViewportSize(shot.viewport);
    await page.goto(story(shot.globals));
    await page.locator('[data-slot=stepper]').first().waitFor();
    for (let i = 0; i < 3; i++) {
      expect(await escapes(page)).toEqual([]);
      expect(await cursorRoom(page)).toEqual([]);
      await page
        .locator('[role=tab]')
        .nth((i + 1) % 3)
        .click();
    }
    await page.goto(story(shot.globals, 'options-menu'));
    await page.locator('[data-slot=picker]').waitFor();
    expect(await escapes(page)).toEqual([]);
    expect(await cursorRoom(page)).toEqual([]);
  });
}
