import { expect, test } from '@playwright/test';

/**
 * The HUD pattern, run against its example: what a screen reader and a
 * player get, in words. Every member with their HP and MP, whose turn it
 * is and who is down in words, the status in words, and each enemy's
 * condition in words, never a number. No screenshots, so it runs on any
 * system
 */
const story = (globals = 'scale:3') =>
  `/iframe.html?id=patterns-hud--fight-hud&viewMode=story&globals=${globals}`;

test.describe('the HUD pattern', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(story());
    await page.locator('[data-slot=readout]').first().waitFor();
  });

  test('every member has their HP and MP as current out of max, named for them', async ({
    page,
  }) => {
    const hp = page.getByRole('meter', { name: 'Rowan HP' });
    await expect(hp).toHaveAttribute('aria-valuenow', '42');
    await expect(hp).toHaveAttribute('aria-valuemax', '50');
    await expect(page.getByRole('meter', { name: 'Mira HP' })).toHaveAttribute(
      'aria-valuenow',
      '18',
    );
    await expect(page.getByRole('meter', { name: 'Rowan MP' })).toHaveAttribute(
      'aria-valuenow',
      '6',
    );
    // The bars repeat them: hidden, so each number is read once
    await expect(
      page.locator('[data-slot=meter][aria-hidden=true]'),
    ).toHaveCount(3);
  });

  test('whose turn, who is down and any status are words', async ({ page }) => {
    const card = (name: string) =>
      page.locator('[data-slot=window]', {
        has: page.locator('[data-slot=title]', { hasText: name }),
      });
    await expect(card('Rowan')).toContainText('Turn');
    await expect(card('Mira')).not.toContainText('Turn');
    await expect(card('Mira')).toContainText('Poisoned');
    await expect(card('Tobias')).toContainText('Down');
    await expect(page.getByText('Turn', { exact: true })).toHaveCount(1);
    await expect(page.getByText('Down', { exact: true })).toHaveCount(1);
  });

  test('an enemy is how hurt it is in words, and no number', async ({
    page,
  }) => {
    await expect(page.getByRole('meter', { name: 'Gremlin' })).toHaveAttribute(
      'aria-valuetext',
      'unhurt',
    );
    await expect(
      page.getByRole('meter', { name: 'Hollow imp' }),
    ).toHaveAttribute('aria-valuetext', 'badly hurt');
    const enemies = page.locator('[data-slot=window]', {
      has: page.locator('[data-slot=title]', { hasText: 'Enemies' }),
    });
    expect(await enemies.innerText()).not.toMatch(/\d/);
  });

  test('nothing on it takes the keys: Tab has nowhere to go', async ({
    page,
  }) => {
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() => document.activeElement === document.body),
    ).toBe(true);
  });
});
