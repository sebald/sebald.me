import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

import {
  expect,
  holdClock,
  open,
  openWith,
  said,
  saveWith,
  screen,
  settle,
  takenOffline,
  test,
} from './game';
import { type Hands, handsOf, startRunBy } from './hands';

/**
 * Each of the game's screens as a picture, for what the flows can't
 * see: a screen that still works but looks wrong. Linux only, in the
 * Playwright image (`pnpm vrt:game`), like the site's baselines; a
 * baseline is looked at before it is committed. The phone is played by
 * taps only: after a key its screens show the keys' hints.
 */
test.describe('screens', { tag: '@screens' }, () => {
  let hands: Hands;
  test.beforeEach(async ({ page, isMobile }) => {
    await holdClock(page);
    hands = handsOf(page, isMobile);
  });

  /** The stage, the screen's region: the page around it is the site's */
  const shot = (page: Page, name: string) =>
    expect(screen(page)).toHaveScreenshot(`${name}.png`);

  /** Every colleague beaten and every pair known */
  const toBossRoster = async (page: Page) => {
    await openWith(page, saveWith({ beaten: 'colleagues', glossary: true }));
    await hands.begin();
    await hands.pick(/^Continue/);
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
  };

  test('the title and its windows', async ({ page }) => {
    await open(page);
    await shot(page, 'title-splash');
    await hands.begin();
    await shot(page, 'title-menu');
    await hands.pick('How to play');
    await shot(page, 'title-how-to-play');
    await hands.back();
    await hands.pick('Options');
    await shot(page, 'title-options');
  });

  test('the demo, left alone on the title', async ({ page }) => {
    await open(page);
    await hands.begin();
    // One jump on purpose: the demo sends no score, and a jump is the same every run
    await page.clock.runFor(21_000);
    await settle(page, 500);
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    await shot(page, 'demo');
  });

  test('a run: the role, the roster, a duel and its windows', async ({
    page,
  }) => {
    await open(page);
    await hands.begin();
    await hands.pick('Start');
    await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    await shot(page, 'select');
    await hands.play();
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    await shot(page, 'roster');

    await hands.fight();
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    await shot(page, 'duel-line');
    // On to the first choice
    await hands.toChoice();
    await shot(page, 'duel-choice');

    await hands.pause();
    await expect(
      screen(page).getByRole('list', { name: 'Pause' }),
    ).toBeVisible();
    await shot(page, 'duel-pause');
    await hands.pick('Back to the roster');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await shot(page, 'duel-leave');
    await hands.stay();
    await hands.resume();

    await hands.playDuel();
    await shot(page, 'duel-won');
    await hands.pick('Back to the roster');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    await shot(page, 'roster-after-a-win');
  });

  test("a duel's first lines: their answer, and what should have been said", async ({
    page,
  }) => {
    await startRunBy(page, hands);
    await hands.fight();
    await expect(said(page)).toContainText(/^You: /);
    // Past the scene before the first duel, and the question
    for (let i = 0; i < 6 && /^You: /.test(await said(page).innerText()); i++)
      await hands.goOn();
    await expect(said(page)).not.toContainText(/^You: /);
    await expect(screen(page).getByRole('list')).toHaveCount(0);
    await shot(page, 'duel-opening');

    const missed = screen(page).getByText('Should have said').first();
    await hands.playDuel({ wrong: true, until: () => missed.isVisible() });
    // Longer than any line stays by itself: this one waits for the player
    await settle(page, 10_000);
    await expect(missed).toBeVisible();
    await shot(page, 'duel-missed');
    await hands.goOn();
    await expect(missed).toHaveCount(0);
  });

  test('a colleague still locked: its note clear of the window', async ({
    page,
  }) => {
    await startRunBy(page, hands);
    await hands.tryLocked();
    await expect(said(page)).toContainText('One at a time');
    await shot(page, 'roster-locked');
  });

  test('what a won duel adds: the glossary, and erasing the save', async ({
    page,
  }) => {
    await startRunBy(page, hands);
    await hands.fight();
    await hands.playDuel();
    await hands.pick('Back to the roster');
    await hands.back();
    await hands.begin();
    await hands.pick(/^Glossary/);
    await expect(
      screen(page).getByLabel('Glossary', { exact: true }),
    ).toBeVisible();
    await shot(page, 'glossary');
    await hands.back();
    await hands.pick('Options');
    await hands.pick('Erase save');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await shot(page, 'options-erase');
  });

  test('the end of a run: the Stakeholder and the result card', async ({
    page,
  }) => {
    await toBossRoster(page);
    await shot(page, 'roster-boss-open');
    await hands.fight();
    await expect(screen(page)).toHaveAccessibleName(/Stakeholder/);
    await shot(page, 'duel-boss');
    await hands.playDuel();
    await hands.pick('See the result');
    await expect(screen(page)).toHaveAccessibleName('Pushback, result');
    await shot(page, 'result');
    // The card as the picture a player saves: the same on every device,
    // so once, compared pixel for pixel as the screens are
    if (test.info().project.name !== 'desktop') return;
    const download = page.waitForEvent('download');
    await hands.pick('Save image');
    const card = await readFile((await (await download).path())!);
    expect(card).toMatchSnapshot('result-card.png');
  });

  test('the Stakeholder wins: the run taken offline', async ({ page }) => {
    await toBossRoster(page);
    await hands.fight();
    await hands.playDuel({ wrong: true, until: () => takenOffline(page) });
    await settle(page, 1500);
    await shot(page, 'duel-boss-lost');
  });
});
