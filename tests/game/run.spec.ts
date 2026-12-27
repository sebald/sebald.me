import { PAIRS } from '@sebald/pushback/lib/lines';

import {
  afterDuel,
  choose,
  current,
  eventsOf,
  expect,
  holdClock,
  openWith,
  opponents,
  playDuel,
  press,
  recordEvents,
  said,
  saveWith,
  screen,
  settle,
  test,
  toBossDuel,
  toContinue,
  toFirstChoice,
  toMenu,
  toRoster,
} from './game';

test.describe('a run', () => {
  test.skip(({ isMobile }) => isMobile, 'played by keys');

  test('picking a role: the arrows change role and look, Escape goes back', async ({
    page,
  }) => {
    await toMenu(page);
    await choose(page, 'Start');
    await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    const picked = screen(page).locator('[aria-pressed=true]');
    await expect(picked).toHaveAccessibleName('PM, Jo');
    await page.keyboard.press('ArrowDown');
    await expect(picked).toHaveAccessibleName('PM, Piet');
    await page.keyboard.press('ArrowRight');
    await expect(picked).toHaveAccessibleName(/^Dev, /);
    await page.keyboard.press('Escape');
    await expect(screen(page)).toHaveAccessibleName('Pushback, title');
  });

  test('the roster: only the first colleague is open, the boss locked', async ({
    page,
  }) => {
    await toRoster(page);
    const roster = opponents(page);
    await expect(roster).toHaveCount(4);
    await expect(roster.nth(0)).toBeEnabled();
    for (const i of [1, 2, 3]) await expect(roster.nth(i)).toBeDisabled();
    await expect(roster.nth(3)).toHaveAccessibleName(
      /^locked, The Stakeholder ?Boss$/,
    );
    await page.keyboard.press('Escape');
    await expect(screen(page)).toHaveAccessibleName('Pushback, title');
  });

  test('a duel won by the right counters, and the roster after it', async ({
    page,
  }) => {
    await toRoster(page);
    const first = opponents(page).first();
    const name = (await first.textContent())!.replace(/Tier \d$/, '').trim();
    await page.keyboard.press('Enter');
    await expect(screen(page)).toHaveAccessibleName(
      `Pushback, duel against ${name}`,
    );
    await playDuel(page);
    await choose(page, 'Back to the roster');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    await expect(
      screen(page).getByRole('button', {
        name: new RegExp(`^beaten, ${name}`),
      }),
    ).toBeVisible();
    // The next colleague is open now, and the keys are on them
    await expect(current(page)).toHaveText(/Tier 2/);
  });

  test('the card at the end shows the lines learned with their comebacks', async ({
    page,
  }) => {
    await toRoster(page);
    await press(page, 'Enter');
    const learned = screen(page).getByRole('region', {
      name: 'For the rematch',
    });
    await playDuel(page, { wrong: true, until: () => learned.isVisible() });
    const pairs = learned.getByRole('listitem');
    await expect(pairs).toHaveCount(2);
    for (const text of await pairs.allInnerTexts()) {
      const pair = PAIRS.find(({ phrase }) => text.includes(phrase))!;
      expect(text).toContain(pair.counter);
    }
  });

  test('a duel lost: the colleague is still to beat', async ({ page }) => {
    await toRoster(page);
    await page.keyboard.press('Enter');
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    await playDuel(page, { wrong: true });
    await choose(page, 'Back to the roster');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
    await expect(current(page)).toHaveText(/Tier 1/);
    await expect(
      screen(page).getByRole('button', { name: /^beaten/ }),
    ).toHaveCount(0);
  });

  test('a comeback missed for the first time is called new, and is on the card', async ({
    page,
  }) => {
    await toRoster(page);
    await press(page, 'Enter');
    const news = screen(page).getByText('New phrase learned.').first();
    await playDuel(page, { wrong: true, until: () => news.isVisible() });
    // Said once, with the comeback
    await expect(said(page)).toHaveText(
      /^Should have said: .+ New phrase learned\.$/,
    );
    const line = (await said(page).textContent())!;
    const { counter } = PAIRS.find(pair => line.includes(pair.counter))!;
    await playDuel(page, { wrong: true });
    await expect(
      screen(page).getByRole('region', { name: 'For the rematch' }),
    ).toContainText(counter);
  });

  test('a comeback missed that the player has is not called new', async ({
    page,
  }) => {
    await openWith(page, saveWith({ glossary: true }));
    await toContinue(page);
    await press(page, 'Enter');
    const missed = screen(page).getByText('Should have said').first();
    await playDuel(page, { wrong: true, until: () => missed.isVisible() });
    await expect(missed).toBeVisible();
    await expect(screen(page).getByText('New phrase learned')).toHaveCount(0);
    await expect(said(page)).not.toContainText('New phrase learned');
  });

  test('what should have been said stays until Enter', async ({ page }) => {
    await toRoster(page);
    await holdClock(page);
    await press(page, 'Enter');
    const missed = screen(page).getByText('Should have said');
    const offer = screen(page).getByRole('list').getByRole('button');
    // To the wrong reply, just picked
    let offered = false;
    await playDuel(page, {
      wrong: true,
      until: async () => {
        const before = offered;
        offered = (await offer.count()) > 0;
        return before && !offered;
      },
    });
    const skip = async () => {
      await page.keyboard.press('Enter');
      await settle(page, 110);
    };
    for (let i = 0; i < 60 && (await missed.count()) === 0; i++) await skip();
    // Presses meant for the line before it
    for (let i = 0; i < 5; i++) await skip();
    await expect(missed.first()).toBeVisible();
    await settle(page, 10_000);
    await expect(missed.first()).toBeVisible();
    await press(page, 'Enter');
    await expect(missed).toHaveCount(0);
  });

  for (const way of ['pressed again and again', 'held down'])
    test(`Enter ${way} to skip a line picks no reply`, async ({ page }) => {
      await toRoster(page);
      await holdClock(page);
      await press(page, 'Enter');
      await expect(screen(page)).toHaveAccessibleName(/duel against/);
      await settle(page, 500);
      const offer = screen(page).getByRole('list').getByRole('button');
      const skip = async () => {
        // A key that is down already repeats
        if (way === 'held down') await page.keyboard.down('Enter');
        else await page.keyboard.press('Enter');
        await settle(page, 110);
      };
      for (let i = 0; i < 80 && (await offer.count()) === 0; i++) await skip();
      const replies = await offer.allTextContents();
      expect(replies.length).toBeGreaterThan(1);
      for (let i = 0; i < 8; i++) await skip();
      expect(await offer.allTextContents()).toEqual(replies);

      // Let go and pressed anew, it picks
      await page.keyboard.up('Enter');
      await settle(page, 500);
      await press(page, 'Enter');
      await expect(offer).toHaveCount(0);
    });

  for (const way of ['left from the pause', 'cut off by a reload'])
    test(`a duel won counts once, ${way} on its card`, async ({ page }) => {
      await recordEvents(page);
      await toRoster(page);
      await press(page, 'Enter');
      const card = screen(page)
        .getByText('Exchanges won')
        .filter({ visible: true });
      await playDuel(page, { until: () => card.isVisible() });
      await expect(card).toBeVisible();
      const ends = (await eventsOf(page)).filter(e => e.type === 'duel:end');
      expect(ends).toHaveLength(1);
      if (way === 'left from the pause') {
        await press(page, 'Escape');
        // The card under the pause offers it too
        await screen(page)
          .getByRole('list', { name: 'Pause' })
          .getByRole('button', { name: 'Back to the roster' })
          .click();
        const after = (await eventsOf(page)).map(e => e.type);
        expect(after.filter(type => type === 'duel:end')).toHaveLength(1);
        expect(after).not.toContain('duel:leave');
      } else {
        await page.reload();
        await settle(page, 500);
        await toContinue(page);
      }
      await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
      await expect(
        screen(page).getByRole('button', { name: /^beaten/ }),
      ).toHaveCount(1);
    });

  test('after a win the next colleague is one Enter away', async ({ page }) => {
    await recordEvents(page);
    await toRoster(page);
    await press(page, 'Enter');
    await playDuel(page);
    const label = (await current(page).textContent())!.trim();
    expect(label).toMatch(/^Next: /);
    await settle(page, 1000);
    await press(page, 'Enter');
    await expect(screen(page)).toHaveAccessibleName(
      `Pushback, duel against ${label.replace('Next: ', '')}`,
    );
    await expect(afterDuel(page)).toBeHidden();
    // It counts as one started from the roster does
    const events = await eventsOf(page);
    expect(events.slice(-3).map(e => e.type)).toEqual([
      'duel:end',
      'duel:start',
      'screen',
    ]);
    expect(events.at(-2)).toMatchObject({ tier: 2, attempt: 'first' });
    expect(events.at(-1)).toEqual({ type: 'screen', name: 'duel' });
  });

  test('after a loss the same colleague is one Enter away', async ({
    page,
  }) => {
    await recordEvents(page);
    await toRoster(page);
    await press(page, 'Enter');
    const name = await screen(page).getAttribute('aria-label');
    await playDuel(page, { wrong: true });
    await expect(current(page)).toHaveText('Try again');
    await settle(page, 1000);
    await press(page, 'Enter');
    await expect(afterDuel(page)).toBeHidden();
    await expect(screen(page)).toHaveAccessibleName(name!);
    const start = (await eventsOf(page)).findLast(e => e.type === 'duel:start');
    expect(start).toMatchObject({ tier: 1, attempt: 'retry', tutorial: false });
    // A fresh duel, not the old one: it plays to an end of its own
    await playDuel(page);
    await expect(current(page)).toHaveText(/^Next: /);
  });

  for (const way of ['pressed again and again', 'held down'])
    test(`Enter ${way} to skip the end starts no other duel`, async ({
      page,
    }) => {
      await toRoster(page);
      await holdClock(page);
      await press(page, 'Enter');
      await playDuel(page, {
        until: async () =>
          /(You|They) lead, (\d) of \2/.test(
            (await said(page).textContent()) ?? '',
          ),
      });
      const name = await screen(page).getAttribute('aria-label');
      for (let i = 0; i < 40; i++) {
        if (way === 'held down') await page.keyboard.down('Enter');
        else await page.keyboard.press('Enter');
        // Slower than a line is skipped, as a player who reads along
        await settle(page, way === 'held down' ? 110 : 500);
        if (await afterDuel(page).isVisible()) break;
      }
      await expect(afterDuel(page)).toBeVisible();
      if (way === 'held down') await page.keyboard.down('Enter');
      else await page.keyboard.press('Enter');
      await settle(page, 110);
      await expect(afterDuel(page)).toBeVisible();
      await expect(screen(page)).toHaveAccessibleName(name!);
    });

  test('leaving fullscreen pauses a duel', async ({ page }) => {
    await toRoster(page);
    await page.keyboard.press('Enter');
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    const pause = screen(page).getByRole('list', { name: 'Pause' });
    await page.keyboard.press('Escape');
    await choose(page, 'Fullscreen Off');
    await expect(
      pause.getByRole('button', { name: 'Fullscreen On' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(pause).toBeHidden();

    // As the browser does on Escape, without a key for the page
    await page.evaluate(() => document.exitFullscreen());
    await expect(pause).toBeVisible();
    await expect(current(page)).toHaveText('Resume');

    await choose(page, 'Fullscreen Off');
    await choose(page, 'Fullscreen On');
    await page.keyboard.press('Escape');
    await expect(pause).toBeHidden();
  });

  test('the same time plays the same duel', async ({ page }) => {
    const firsts: string[] = [];
    for (let round = 0; round < 2; round++) {
      if (round) await page.evaluate(() => localStorage.clear());
      await toRoster(page);
      await page.keyboard.press('Enter');
      await expect(screen(page)).toHaveAccessibleName(/duel against/);
      // On to the first choice: what was said, and what is on offer
      const offer = await toFirstChoice(page);
      firsts.push(
        [
          await screen(page).getAttribute('aria-label'),
          await screen(page).locator('p').first().textContent(),
          ...(await offer.allTextContents()),
        ].join('\n'),
      );
    }
    expect(firsts[0]).toContain('duel against');
    expect(firsts[1]).toBe(firsts[0]);
  });

  test('Escape pauses the duel; its menu has the keys until it closes', async ({
    page,
  }) => {
    await toRoster(page);
    await page.keyboard.press('Enter');
    await expect(screen(page)).toHaveAccessibleName(/duel against/);
    const line = await said(page).textContent();
    await page.keyboard.press('Escape');
    const pause = screen(page).getByRole('list', { name: 'Pause' });
    await expect(pause).toBeVisible();
    await expect(current(page)).toHaveText('Resume');
    // Enter picks in the pause menu, not the duel's line under it
    await page.keyboard.press('ArrowDown');
    await expect(current(page)).toHaveText(/^Sound/);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(pause).toBeHidden();
    await expect(said(page)).toHaveText(line!);

    // Fullscreen is switched in the pause, and the duel stays paused
    await page.keyboard.press('Escape');
    await choose(page, 'Fullscreen Off');
    await expect(
      pause.getByRole('button', { name: 'Fullscreen On' }),
    ).toBeVisible();
    await choose(page, 'Fullscreen On');
    await expect(
      pause.getByRole('button', { name: 'Fullscreen Off' }),
    ).toBeVisible();

    // Leaving asks first; Escape there answers no, back in the pause menu
    await choose(page, 'Back to the roster');
    const ask = page.getByRole('alertdialog', { name: 'Leave the duel?' });
    await expect(ask).toBeVisible();
    await expect(ask.locator('[aria-current=true]')).toHaveText('Cancel');
    await page.keyboard.press('Escape');
    await expect(ask).toBeHidden();
    await expect(pause).toBeVisible();
    await expect(screen(page)).toHaveAccessibleName(/duel against/);

    await choose(page, 'Back to the roster');
    await expect(ask).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(ask.locator('[aria-current=true]')).toHaveText('Leave');
    await page.keyboard.press('Enter');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
  });

  test('Continue picks the run up again after a reload', async ({ page }) => {
    await toRoster(page);
    await page.reload();
    await toMenu(page);
    await expect(
      screen(page).getByRole('button', { name: 'Continue' }),
    ).toBeEnabled();
    await choose(page, 'Continue');
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
  });

  test('erasing the save asks first, then empties it', async ({ page }) => {
    await toRoster(page);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await choose(page, 'Options');
    await choose(page, 'Erase save');
    const ask = page.getByRole('alertdialog');
    await expect(ask).toBeVisible();
    // The keys start on the safe answer, in the question, not the menu under it
    await expect(ask.locator('[aria-current=true]')).toHaveText(/cancel|keep/i);
    await page.keyboard.press('Enter');
    await expect(ask).toBeHidden();
    await expect(
      screen(page).getByRole('button', { name: 'Erase save' }),
    ).toBeEnabled();

    await choose(page, 'Erase save');
    await expect(ask).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(ask).toBeHidden();
    await expect(
      screen(page).getByRole('button', { name: 'Erase save' }),
    ).toBeDisabled();
  });

  test('the glossary: the arrows switch the pool, after a click on one too', async ({
    page,
  }) => {
    await toRoster(page);
    await press(page, 'Enter');
    await playDuel(page);
    await choose(page, 'Back to the roster');
    await press(page, 'Escape');
    await press(page, 'Enter');
    await choose(page, /^Glossary/);
    const pool = (name: string) =>
      screen(page).getByRole('tab', { name: new RegExp(`^${name}`) });
    await expect(pool('PM')).toHaveAttribute('aria-selected', 'true');
    await press(page, 'ArrowRight');
    await expect(pool('Dev')).toHaveAttribute('aria-selected', 'true');
    // A click puts the focus on the tab; the arrows still switch
    await pool('Designer').click();
    await expect(pool('Designer')).toHaveAttribute('aria-selected', 'true');
    await press(page, 'ArrowLeft');
    await expect(pool('Dev')).toHaveAttribute('aria-selected', 'true');
    await press(page, 'Escape');
    await expect(
      screen(page).getByRole('list', { name: 'Title menu' }),
    ).toBeVisible();
  });
});

test('the Stakeholder starts the last duel, and every line takes one press', async ({
  page,
}) => {
  // Each line also goes on by itself: only the presses may move them here
  await holdClock(page);
  await toBossDuel(page);
  for (const line of [
    'Here is my new user story for you.',
    'As a stakeholder, I want one more tiny change.',
    'So that...?',
    'So that your boss is happy.',
    'My boss is never happy.',
    "I know. I'm your boss.",
    'Can I make a tiny change to my last sentence?',
  ]) {
    await expect(said(page)).toContainText(line);
    await press(page, 'Enter');
  }
  await expect(said(page)).not.toContainText('tiny change');
});

test('a run says what it is about once, and one press goes on to the duel', async ({
  page,
}) => {
  await openWith(page, saveWith());
  await toContinue(page);
  await press(page, 'Enter');
  await expect(said(page)).toContainText('I want to cancel one meeting');
  await press(page, 'Enter');
  await expect(said(page)).toContainText(
    /^You: (Got a minute|Quick question|This won't take long)/,
  );
  await playDuel(page, { wrong: true });
  await choose(page, 'Try again');
  await expect(said(page)).toContainText(
    /^You: (Me again|Same question|About earlier)/,
  );
});
