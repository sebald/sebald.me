import { expect, test } from '@playwright/test';

/**
 * A dialog opened by a window-level Esc handler, the Pause pattern's camp: the Esc
 * that opened it does not close it (Base UI's own listener hears that same
 * key), and the next one does. No screenshots, so it runs on any system
 */
test.describe('the dialog', () => {
  test('stays open after the Esc that opened it; the next Esc closes it', async ({
    page,
  }) => {
    await page.goto(
      '/iframe.html?id=patterns-pause--camp&viewMode=story&globals=scale:3',
    );
    // The camp is up before the first Esc
    await page.getByText('The fire is low.').waitFor();
    const dialog = page.getByRole('dialog', { name: 'Paused' });
    await expect(dialog).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    // Still there after two frames: the key's own dismissal has had its turn
    await page.evaluate(
      () =>
        new Promise(done =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
