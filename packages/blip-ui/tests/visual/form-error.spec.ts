import { expect, test } from '@playwright/test';

/** What a `FormError` does, run against the `Form` page's example */
const story =
  '/iframe.html?id=components-form--ordering-a-feast&viewMode=story';
const WORDS = 'Not enough gold. Invite fewer guests.';

test.describe('a form error', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(story);
    await page.locator('form[data-slot=form]').waitFor();
  });

  test('a press that can’t go through shows it, says it and keeps the focus', async ({
    page,
  }) => {
    const error = page.locator('[data-slot=form-error]');
    const order = page.getByRole('button', { name: 'Order' });
    const before = await page.locator('[data-slot=window]').boundingBox();
    await expect(error).toHaveCount(0);

    await order.focus();
    await page.keyboard.press('Enter');
    await expect(error).toHaveText(WORDS);
    await expect(page.locator('[aria-live=polite]')).toHaveText(WORDS);
    await expect(order).toBeFocused();

    // It wraps in the rows' width, so the window only grows down
    const after = await page.locator('[data-slot=window]').boundingBox();
    expect(after!.width).toBe(before!.width);
  });

  test('sent again while it is there, it is said again', async ({ page }) => {
    const live = page.locator('[aria-live=polite]');
    const order = page.getByRole('button', { name: 'Order' });
    await order.click();
    await expect(live).toHaveText(WORDS);
    const first = await live.evaluate(node => node.textContent);
    await order.click();
    await expect
      .poll(() => live.evaluate(node => node.textContent))
      .not.toBe(first);
    await expect(live).toHaveText(WORDS);
  });

  test('it goes once the values are within reach, and the order goes through', async ({
    page,
  }) => {
    const error = page.locator('[data-slot=form-error]');
    await page.getByRole('button', { name: 'Order' }).click();
    await expect(error).toBeVisible();
    await page.getByRole('slider', { name: 'Courses' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(error).toHaveCount(0);
    await page.getByRole('button', { name: 'Order' }).click();
    await expect(page.locator('[aria-live=polite]')).toHaveText(
      'Feast ordered for 16g. 4g left.',
    );
  });
});
