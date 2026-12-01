import { type Page, expect, test } from '@playwright/test';

/**
 * The pause pattern's keys, run against its example: Esc opens the pause
 * over the camp and closes it (Resume), the cursor starts on Resume, the
 * controls open over it and Esc closes only them, and leaving the run
 * asks first with the safe answer selected. No screenshots, so it runs on
 * any system
 */
const story = (id = 'pause-menu', globals = 'scale:3') =>
  `/iframe.html?id=patterns-pause--${id}&viewMode=story&globals=${globals}`;

/** The row the cursor is on in the top menu, by its name (the row's first line) */
const current = (page: Page) =>
  page
    .locator('[data-slot=picker-item]:has([aria-current=true])')
    .last()
    .evaluate(row => (row as HTMLElement).innerText.split('\n')[0]!.trim());

const pause = (page: Page) => page.getByRole('dialog', { name: 'Paused' });
const count = (page: Page, name: string) =>
  page.evaluate(
    key => Number((document.documentElement.dataset as never)[key] ?? 0),
    name,
  );

test.describe('the pause pattern', () => {
  test('Esc opens the pause over the camp and Esc is Resume; the game is told', async ({
    page,
  }) => {
    await page.goto(story('camp'));
    await page.getByText('The fire is low.').waitFor();
    await expect(pause(page)).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(pause(page)).toBeVisible();
    // The very Esc that opened it must not close it
    await page.waitForTimeout(300);
    await expect(pause(page)).toBeVisible();
    expect(await count(page, 'paused')).toBe(1);
    await page.keyboard.press('Escape');
    await expect(pause(page)).toBeHidden();
    expect(await count(page, 'resumed')).toBe(1);
  });

  test('the cursor starts on Resume, first; Down visits the rows and wraps; Enter resumes', async ({
    page,
  }) => {
    await page.goto(story());
    await expect(pause(page)).toBeVisible();
    expect(await current(page)).toBe('Resume');
    const seen = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await current(page));
    }
    expect(seen).toEqual([
      'Music',
      'Sound',
      'Messages',
      'Controls',
      'Leave the run',
      'Resume',
    ]);
    await page.keyboard.press('Enter');
    await expect(pause(page)).toBeHidden();
  });

  test('the controls open over the pause, and Esc closes only them', async ({
    page,
  }) => {
    await page.goto(story());
    await expect(pause(page)).toBeVisible();
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
    expect(await current(page)).toBe('Controls');
    await page.keyboard.press('Enter');
    const controls = page.getByRole('dialog', { name: 'Controls' });
    await expect(controls).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(controls).toBeHidden();
    await expect(pause(page)).toBeVisible();
    expect(await count(page, 'resumed')).toBe(0);
  });

  test('leaving the run asks first, the safe answer selected; Esc keeps playing', async ({
    page,
  }) => {
    await page.goto(story());
    await expect(pause(page)).toBeVisible();
    await page.keyboard.press('ArrowUp'); // Leave the run, the last row
    expect(await current(page)).toBe('Leave the run');
    await page.keyboard.press('Enter');
    const ask = page.getByRole('alertdialog', { name: 'Leave the run?' });
    await expect(ask).toBeVisible();
    expect(await current(page)).toBe('Keep playing');
    await page.keyboard.press('Escape');
    await expect(ask).toBeHidden();
    await expect(pause(page)).toBeVisible();
    expect(await count(page, 'left')).toBe(0);
    // Asked again and answered: the run ends and the pause with it
    await page.keyboard.press('Enter');
    await expect(ask).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(ask).toBeHidden();
    await expect(pause(page)).toBeHidden();
    expect(await count(page, 'left')).toBe(1);
  });

  test('the story of leaving the run shows the question, asked as a player asks it', async ({
    page,
  }) => {
    await page.goto(story('leaving-the-run'));
    await expect(
      page.getByRole('alertdialog', { name: 'Leave the run?' }),
    ).toBeVisible();
  });
});
