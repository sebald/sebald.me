import { type Locator, type Page, expect, test } from '@playwright/test';

/**
 * The menu's cursor and a mouse: it follows one that moves or turns its
 * wheel, never one that lies still while a list opens or scrolls under it,
 * which the browser tells as a pointer entering a row. No screenshots, so
 * it runs on any system
 */
const go = (page: Page, id: string, scale = 3) =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=scale:${scale}`);

const middle = async (row: Locator) => {
  const box = (await row.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Two frames and a bit: the browser looks for what is under a still mouse only after it has painted */
const settle = (page: Page) => page.waitForTimeout(250);

const current = (within: Locator) => within.locator('[aria-current=true]');

test.describe('a list opened under a resting mouse', () => {
  const pause = async (page: Page, row: string) => {
    await go(page, 'patterns-pause--camp');
    await page.getByText('The fire is low.').waitFor();
    const dialog = page.getByRole('dialog', { name: 'Paused' });
    await page.keyboard.press('Escape');
    const at = await middle(dialog.getByRole('button', { name: row }));
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.mouse.move(at.x, at.y);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await settle(page);
    return { dialog, at };
  };

  for (const row of ['Controls', 'Leave the run'])
    test(`keeps its cursor on the first row, over ${row}`, async ({ page }) => {
      const { dialog } = await pause(page, row);
      await expect(current(dialog)).toHaveText('Resume');
      await page.keyboard.press('Enter');
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('alertdialog')).toBeHidden();
    });

  test('gives it to the row under the mouse once that moves', async ({
    page,
  }) => {
    const { dialog, at } = await pause(page, 'Leave the run');
    await page.mouse.move(at.x + 1, at.y);
    await expect(current(dialog)).toHaveText('Leave the run');
  });

  test('a question keeps it on the safe answer', async ({ page }) => {
    const { dialog } = await pause(page, 'Leave the run');
    const question = page.getByRole('alertdialog');
    const ask = async () => {
      // From whichever row Pause opened on: this is about the question
      await expect(async () => {
        await page.keyboard.press('ArrowUp');
        await expect(current(dialog)).toHaveText('Leave the run', {
          timeout: 100,
        });
      }).toPass();
      await page.keyboard.press('Enter');
      await expect(question).toBeVisible();
    };
    await ask();
    const at = await middle(
      question.getByRole('button', { name: 'Leave the run' }),
    );
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.mouse.move(at.x, at.y);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await settle(page);
    await ask();
    await settle(page);
    await expect(current(question)).toHaveText('Keep playing');
  });
});

test.describe('a list that scrolls under a resting mouse', () => {
  const list = (page: Page) => page.locator('[data-slot=picker] > ul');
  const at = async (page: Page) =>
    list(page)
      .locator('button')
      .evaluateAll(rows =>
        rows.findIndex(row => row.getAttribute('aria-current') === 'true'),
      );
  const open = async (page: Page) => {
    await go(page, 'components-screen--long-list', 1);
    await list(page).waitFor();
    const rows = list(page).locator('button');
    const over = await middle(rows.nth(1));
    await page.mouse.move(over.x, over.y);
    await expect(rows.nth(1)).toHaveAttribute('aria-current', 'true');
    return over;
  };

  test('the arrows go on row by row', async ({ page }) => {
    await open(page);
    const count = await list(page).locator('button').count();
    for (let row = 2; row < count; row++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(60);
      expect(await at(page)).toBe(row);
    }
    expect(
      await list(page).evaluate(element => element.scrollTop),
    ).toBeGreaterThan(0);
  });

  test('the wheel brings the cursor along, so it is never on a row out of sight', async ({
    page,
  }) => {
    const over = await open(page);
    await page.mouse.wheel(0, 2000);
    await expect
      .poll(() => list(page).evaluate(element => element.scrollTop))
      .toBeGreaterThan(0);
    await settle(page);
    const under = await page.evaluate(
      ({ x, y }) =>
        document.elementFromPoint(x, y)?.closest('button')?.ariaCurrent,
      over,
    );
    expect(under).toBe('true');
  });
});
