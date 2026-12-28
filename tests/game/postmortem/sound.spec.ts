import { choose, expect, open, press, screen, test } from './game';

const soundSwitch = (page: Parameters<typeof screen>[0]) =>
  screen(page).getByRole('button', { name: 'Sound (M)' });

test.describe('sound', () => {
  test('stays off until the player turns it on', async ({ page }) => {
    await open(page);
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'false');
  });

  test('M turns it on and off, and the choice is kept', async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'phone', 'keys on the desktop');
    await open(page);
    await page.keyboard.press('m');
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'true');

    // Sound kept on but not heard yet: the first M only starts it
    await page.keyboard.press('m');
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('m');
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'false');
  });

  test('the switch and Options agree', async ({ page }) => {
    await open(page);
    await press(page, soundSwitch(page));
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'true');

    await choose(page, 'Options');
    const options = page.getByRole('dialog', { name: 'Options' });
    await expect(options.getByRole('button', { name: /^Sound/ })).toContainText(
      'On',
    );
    await expect(options.getByRole('button', { name: /^Music/ })).toContainText(
      'On',
    );
    await choose(page, /^Music/);
    await expect(options.getByRole('button', { name: /^Music/ })).toContainText(
      'Off',
    );
    await choose(page, 'Close');
    await expect(soundSwitch(page)).toHaveAttribute('aria-pressed', 'true');
  });
});
