import { type Page, expect, test } from '@playwright/test';

/**
 * A form window's keys, the research's table
 * (https://github.com/sebald/sebald.me/blob/blip-harness-final/docs/blip-harness/research/forms-and-navigation.md, section 5) run
 * against the `Form` example: no key code of the example's own, the form
 * moves its rows. No screenshots, so it runs on any system
 */
const story = '/iframe.html?id=components-form--naming-a-hero&viewMode=story';

const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active || active === document.body) return 'nothing';
    return (
      active.getAttribute('name') ??
      active.textContent?.trim() ??
      active.tagName
    );
  });

test.describe('a form window', () => {
  // Every test fails on an error on the page (a missing favicon is not one)
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (
        message.type() === 'error' &&
        !message.text().startsWith('Failed to load resource')
      )
        errors.push(message.text());
    });
    await page.goto(story);
    await page.locator('form[data-slot=form]').waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('Down from nothing visits each row in order and wraps; Up reverses', async ({
    page,
  }) => {
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['name', 'motto', 'Save', 'name']);
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('motto');
  });

  test('in a field Left and Right move the caret, Up and Down leave the row', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type('Mira');
    await page.keyboard.press('ArrowLeft');
    expect(await focused(page)).toBe('name');
    expect(
      await page.evaluate(
        () => (document.activeElement as HTMLInputElement).selectionStart,
      ),
    ).toBe(3);
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('motto');
  });

  test('Esc lets go of a field and the next Down goes back to it', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('motto');
    await page.keyboard.press('Escape');
    expect(await focused(page)).toBe('nothing');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('motto');
  });

  test('a row of buttons moves with Left and Right, round at the ends', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Cancel');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Save');
    await page.keyboard.press('ArrowLeft');
    expect(await focused(page)).toBe('Cancel');
  });

  test('Enter in a field sends the form, and so does the submit button', async ({
    page,
  }) => {
    // Each send counted, so a second one (the browser's own) shows
    await page.evaluate(() => {
      const w = window as unknown as { sends: number };
      w.sends = 0;
      document
        .querySelector('[data-slot=form]')!
        .addEventListener('submit', () => (w.sends += 1));
    });
    const sends = () =>
      page.evaluate(() => (window as unknown as { sends: number }).sends);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type('Cave');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Hero Cave saved.')).toBeVisible();
    expect(await sends()).toBe(1);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Hero Cave saved.')).toBeHidden();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Hero Cave saved.')).toBeVisible();
    expect(await sends()).toBe(2);
  });

  test('Tab visits every control in reading order, unchanged', async ({
    page,
  }) => {
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      seen.push(await focused(page));
    }
    expect(seen).toEqual(['name', 'motto', 'Save', 'Cancel']);
    await page.keyboard.press('Shift+Tab');
    expect(await focused(page)).toBe('Save');
  });
});
