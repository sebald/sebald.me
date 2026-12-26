import type { Locator, Page } from '@playwright/test';

import {
  afterDuel,
  choose,
  current,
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
  toMenu,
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

  const toResult = async (page: Page) => {
    await toBossDuel(page);
    await playDuel(page);
    await settle(page, 1000);
    await tap(page, 'See the result');
    await expect(screen(page)).toHaveAccessibleName('Pushback, result');
  };

  test("the run's result is as wide as the phone", async ({ page }) => {
    await toResult(page);
    const list = (await screen(page)
      .getByRole('list', { name: 'Result' })
      .boundingBox())!;
    const stage = (await screen(page).boundingBox())!;
    const left = list.x - stage.x;
    const right = stage.width - left - list.width;
    expect(list.width).toBeGreaterThan(stage.width * 0.85);
    expect(Math.abs(left - right)).toBeLessThan(stage.width * 0.05);
  });

  // An iPhone SE under Safari's bars
  test.describe('on the smallest phone', () => {
    test.use({ viewport: { width: 375, height: 553 } });

    test("the result's menu is in reach, by touch", async ({ page }) => {
      await toResult(page);
      await tap(page, 'Save image');
      await expect(
        screen(page).getByRole('button', { name: 'Saved' }),
      ).toBeInViewport({ ratio: 0.9 });
      await tap(page, /^Cop(y result|ied)$/);
      await tap(page, 'New run');
      await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    });

    test("the result's menu is in reach, by keys", async ({ page }) => {
      await toResult(page);
      for (const name of ['Copy result', 'Save image', 'New run']) {
        await expect(current(page)).toHaveText(name);
        await expect(current(page)).toBeInViewport({ ratio: 0.9 });
        await press(page, 'ArrowDown');
      }
      await press(page, 'ArrowUp');
      await press(page, 'Enter');
      await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    });
  });

  for (const viewport of [
    { width: 375, height: 553 },
    { width: 360, height: 640 },
    { width: 320, height: 568 },
  ])
    test.describe(`at ${viewport.width} by ${viewport.height}`, () => {
      test.use({ viewport });

      test('all of How to play can be read', async ({ page }) => {
        await toMenu(page);
        await choose(page, 'How to play');
        const bar = (await screen(page)
          .getByRole('button', { name: /^Back/ })
          .boundingBox())!;
        const inSight = async (part: Locator) => {
          await expect(part).toBeInViewport({ ratio: 0.99, timeout: 1000 });
          const box = (await part.boundingBox())!;
          expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
        };
        await inSight(
          screen(page).getByRole('heading', { name: 'How it works' }),
        );
        const points = screen(page).getByRole('listitem');
        await expect(points).toHaveCount(5);
        await inSight(points.first());
        for (const point of await points.all())
          await expect(async () => {
            try {
              await inSight(point);
            } catch (hidden) {
              await press(page, 'ArrowDown');
              throw hidden;
            }
          }).toPass({ timeout: 20_000 });
        // A tap still goes back
        await points.last().tap();
        await expect(
          screen(page).getByRole('list', { name: 'Title menu' }),
        ).toBeVisible();
      });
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
