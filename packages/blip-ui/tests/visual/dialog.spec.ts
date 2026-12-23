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

test.describe('a dialog in a small window, the page free to scroll', () => {
  for (const hasTouch of [false, true])
    for (const role of ['dialog', 'alertdialog'] as const)
      test(`a ${hasTouch ? 'tap' : 'click'} beside the ${role} presses nothing under it`, async ({
        browser,
      }) => {
        const page = await browser.newPage({
          // Lower, a touch screen is a phone on its side
          viewport: { width: 640, height: hasTouch ? 560 : 400 },
          hasTouch,
        });
        const story = role === 'dialog' ? 'small' : 'small-alert';
        await page.goto(
          `/iframe.html?id=components-dialog--${story}&viewMode=story`,
        );
        const press = async (name: string) => {
          const button = page.getByRole('button', {
            name,
            includeHidden: true,
          });
          await button.scrollIntoViewIfNeeded();
          const { x, y, width, height } = (await button.boundingBox())!;
          const at = [x + width / 2, y + height / 2] as const;
          await (hasTouch
            ? page.touchscreen.tap(...at)
            : page.mouse.click(...at));
        };
        const dialog = page.getByRole(role, { name: 'Asked' });
        await page.getByRole('button', { name: 'Open' }).waitFor();
        await press('Open');
        await expect(dialog).toBeVisible();
        await press('Under');
        if (role === 'dialog') await expect(dialog).toBeHidden();
        else await expect(dialog).toBeVisible();
        await expect(page.getByText('Pressed 0')).toBeAttached();

        // The next press is the player's again
        if (role === 'alertdialog') await press('Answer');
        await expect(dialog).toBeHidden();
        await press('Under');
        await expect(page.getByText('Pressed 1')).toBeVisible();
        await page.close();
      });
});
