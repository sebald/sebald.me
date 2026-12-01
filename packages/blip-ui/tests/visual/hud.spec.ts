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

  test('every member has their HP and MP as current out of max', async ({
    page,
  }) => {
    const hp = page.getByRole('meter', { name: 'HP', exact: true });
    await expect(hp).toHaveCount(3);
    await expect(hp.nth(0)).toHaveAttribute('aria-valuenow', '42');
    await expect(hp.nth(0)).toHaveAttribute('aria-valuemax', '50');
    await expect(hp.nth(1)).toHaveAttribute('aria-valuenow', '18');
    const mp = page.getByRole('meter', { name: 'MP', exact: true });
    await expect(mp).toHaveCount(3);
    await expect(mp.nth(0)).toHaveAttribute('aria-valuenow', '6');
    // Each bar is named for its member
    for (const name of ['Rowan', 'Mira', 'Tobias'])
      await expect(
        page.getByRole('meter', { name: `${name} HP` }),
      ).toBeVisible();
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

  test('nothing on it takes the keys: no control to focus', async ({
    page,
  }) => {
    expect(
      await page
        .locator(
          'button, input, [role=slider], [role=button], [data-slot=picker], [tabindex]:not([tabindex="-1"])',
        )
        .count(),
    ).toBe(0);
  });
});
