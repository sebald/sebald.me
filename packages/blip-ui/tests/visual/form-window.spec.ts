import { type Page, expect, test } from '@playwright/test';

/**
 * The form window pattern's keys, run against its example: a name, three
 * steppers and two buttons, with no key code of the example's own. Up and
 * Down move the rows and wrap, Left and Right step a choice or move along
 * the buttons, Enter sends, Esc lets go of a field and is Back, Tab is the
 * browser's. No screenshots, so it runs on any system
 */
const story =
  '/iframe.html?id=patterns-form-window--form-window&viewMode=story&globals=scale:3';

/** What has the focus: a field's or stepper's label, or a button's words */
const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active || active === document.body) return 'nothing';
    const labelled = active.getAttribute('aria-labelledby');
    const label =
      (labelled && document.getElementById(labelled)?.textContent) ||
      (active as HTMLInputElement).labels?.[0]?.textContent ||
      active.textContent;
    return label?.trim() ?? active.tagName;
  });

/** The value a stepper shows */
const value = (page: Page, name: string) =>
  page.locator(`input[type=hidden][name=${name}]`).inputValue();

test.describe('the form window pattern', () => {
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

  test('Down visits each row in order and wraps at the end; Up reverses', async ({
    page,
  }) => {
    const seen = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await focused(page));
    }
    expect(seen).toEqual([
      'Name',
      'Class',
      'Difficulty',
      'Hints',
      'Start',
      'Name',
    ]);
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Start');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Hints');
  });

  test('Left and Right step a choice, round at the ends', async ({ page }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Class');
    expect(await value(page, 'class')).toBe('Scout');
    await page.keyboard.press('ArrowRight');
    expect(await value(page, 'class')).toBe('Smith');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    expect(await value(page, 'class')).toBe('Sage');
    // Still on the row: Left and Right never leave it
    expect(await focused(page)).toBe('Class');
  });

  test('Enter steps a choice on, and Right wraps past the last value', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Class');
    await page.keyboard.press('Enter');
    expect(await value(page, 'class')).toBe('Smith');
    await page.keyboard.press('ArrowRight');
    expect(await value(page, 'class')).toBe('Sage');
    await page.keyboard.press('ArrowRight');
    expect(await value(page, 'class')).toBe('Scout');
  });

  test('Esc on a choice is Back', async ({ page }) => {
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(
      page.getByText('Rowan the Scout sets out, normal.'),
    ).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Class');
    await page.keyboard.press('Escape');
    await expect(
      page.getByText('Rowan the Scout sets out, normal.'),
    ).toBeHidden();
  });

  test('Left and Right move along the buttons, round at the ends', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Start');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Back');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Start');
  });

  test('Enter in the name sends the form with every value', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type('Mira');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('Name');
    await page.keyboard.press('Enter');
    await expect(
      page.getByText('Mira the Scout sets out, hard.'),
    ).toBeVisible();
  });

  test('the line it sends wraps in the window, which keeps its place', async ({
    page,
  }) => {
    const box = () =>
      page.locator('[data-slot=screen] > [data-slot=window]').boundingBox();
    const before = await box();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type('Bartholomew');
    await page.keyboard.press('Enter');
    await expect(page.getByText(/^Bartholomew the Scout/)).toBeVisible();
    const after = await box();
    expect(after!.x).toBeCloseTo(before!.x, 0);
    expect(after!.width).toBeCloseTo(before!.width, 0);
  });

  test('Home and End move the caret in the name, never the page', async ({
    page,
  }) => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type('Mira');
    const caret = () =>
      page.evaluate(() => {
        const input = document.activeElement as HTMLInputElement;
        return [input.selectionStart, input.selectionEnd];
      });
    const scrolled = () =>
      page.evaluate(() => document.scrollingElement!.scrollTop);
    // The story's page can scroll, so a scroll would show
    expect(
      await page.evaluate(
        () =>
          document.scrollingElement!.scrollHeight >
          document.scrollingElement!.clientHeight,
      ),
    ).toBe(true);
    // At the end already, End moves nothing, and the page stays put
    await page.keyboard.press('End');
    expect(await caret()).toEqual([4, 4]);
    expect(await scrolled()).toBe(0);
    await page.keyboard.press('Home');
    expect(await caret()).toEqual([0, 0]);
    await page.keyboard.press('Shift+End');
    expect(await caret()).toEqual([0, 4]);
    // From the end, Shift+Home selects back to the start
    await page.keyboard.press('End');
    await page.keyboard.press('Shift+Home');
    expect(await caret()).toEqual([0, 4]);
    // From the middle the caret's place is the anchor, either way
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Shift+End');
    expect(await caret()).toEqual([2, 4]);
    await page.keyboard.press('Shift+Home');
    expect(await caret()).toEqual([0, 2]);
    expect(await scrolled()).toBe(0);
    expect(await focused(page)).toBe('Name');
  });

  test('Esc lets go of the name, then is Back', async ({ page }) => {
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(
      page.getByText('Rowan the Scout sets out, normal.'),
    ).toBeVisible();
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe('Name');
    await page.keyboard.press('Escape');
    expect(await focused(page)).toBe('nothing');
    await expect(
      page.getByText('Rowan the Scout sets out, normal.'),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(
      page.getByText('Rowan the Scout sets out, normal.'),
    ).toBeHidden();
  });

  test('Tab visits every control in reading order, unchanged', async ({
    page,
  }) => {
    const seen = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      seen.push(await focused(page));
    }
    expect(seen).toEqual([
      'Name',
      'Class',
      'Difficulty',
      'Hints',
      'Start',
      'Back',
    ]);
  });
});
