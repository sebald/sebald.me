import type { Page } from '@playwright/test';

import {
  afterDuel,
  expect,
  holdClock,
  open,
  opponents,
  playDuel,
  press,
  screen,
  settle,
  test,
  toBossDuel,
  toRoster,
} from './game';

test.describe('on a phone, by touch', () => {
  test.skip(({ isMobile }) => !isMobile, 'a phone held upright');

  const tap = (page: Page, name: string | RegExp) =>
    screen(page)
      .getByRole('button', { name, exact: typeof name === 'string' })
      .first()
      .tap();

  test('from the title to a duel and back, all by taps', async ({ page }) => {
    await open(page);
    await expect(screen(page).getByText('Tap to play')).toBeVisible();
    await screen(page).tap();
    await expect(screen(page).getByText('Tap a line')).toBeVisible();
    await tap(page, 'Start');
    await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    // A tap picks a face, a second one on it plays
    await tap(page, 'PM, Jo');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    await opponents(page).first().tap();
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    // A tap anywhere on the stage goes on with the duel
    const line = await screen(page).locator('p').first().textContent();
    await screen(page).tap();
    await settle(page, 700);
    await expect(screen(page).locator('p').first()).not.toHaveText(line!);
  });

  test('a tap to skip a line picks no reply that has just come up', async ({
    page,
  }) => {
    await toRoster(page);
    await holdClock(page);
    await press(page, 'Enter');
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    const offer = screen(page).getByRole('list').getByRole('button');
    for (let i = 0; i < 200 && (await offer.count()) === 0; i++) {
      if (i % 6 === 0) await page.keyboard.press('Enter');
      await settle(page, 125);
    }
    const count = await offer.count();
    expect(count).toBeGreaterThan(1);
    const box = (await offer.first().boundingBox())!;
    const tapIt = () =>
      page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await tapIt();
    await settle(page, 500);
    await expect(offer).toHaveCount(count);
    await tapIt();
    await settle(page, 500);
    await expect(offer).toHaveCount(0);
  });

  test('the game fills the width in fullscreen, and is its old size after it', async ({
    page,
  }) => {
    await open(page);
    const width = () =>
      screen(page).evaluate(stage => stage.getBoundingClientRect().width);
    const before = await width();
    const full = screen(page).getByRole('button', { name: 'Fullscreen' });
    await full.tap();
    await expect(full).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(width).toBe(await page.evaluate(() => innerWidth));
    expect(before).toBeLessThan(await width());
    await full.tap();
    await expect.poll(width).toBe(before);
  });

  test('the corner Back leaves the roster', async ({ page }) => {
    await open(page);
    await screen(page).tap();
    await tap(page, 'Start');
    await tap(page, 'PM, Jo');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    await tap(page, /^Back/);
    await expect(screen(page)).toHaveAccessibleName('Pushback, title');
  });

  test("the duel's card goes on by a tap on a line, not beside it", async ({
    page,
  }) => {
    await toRoster(page);
    await press(page, 'Enter');
    const card = screen(page)
      .getByText('Exchanges won')
      .filter({ visible: true });
    await playDuel(page);
    await settle(page, 1000);
    const box = (await card.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await settle(page);
    await expect(afterDuel(page)).toBeVisible();
    await tap(page, 'Back to the roster');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
  });

  test.describe('on a short phone', () => {
    test.use({ viewport: { width: 402, height: 714 } });

    test("the run's result keeps every line in reach", async ({ page }) => {
      await toBossDuel(page);
      await playDuel(page);
      await settle(page, 1000);
      await tap(page, 'See the result');
      await expect(screen(page)).toHaveAccessibleName('Pushback, result');
      // Its last line, under the controls bar before: the list scrolls it
      // into reach, and a tap lands on it, not on the bar
      await screen(page)
        .getByRole('button', { name: 'Back to the roster' })
        .tap();
      await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    });
  });
});
