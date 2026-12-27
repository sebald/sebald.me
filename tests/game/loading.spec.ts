import type { Page, Route } from '@playwright/test';
import { SAVE_KEY } from '@sebald/pushback/lib/save';

import {
  current,
  expect,
  opponents,
  openWith,
  press,
  returnWith,
  saveWith,
  screen,
  settle,
  test,
  toContinue,
} from './game';

/**
 * The game's files fail, or never answer: nobody waits for ever without a
 * word, and the save is untouched
 */
const PATH = '/lab/pushback';
const CODE = /\/_next\/static\/chunks\/.*\.js/;
const LATE_MS = 15_000;
const LATE = 'The game is taking too long to load.';

const tryAgain = (page: Page) =>
  screenOf(page).getByRole('button', {
    name: /^(Press Enter|Tap) to try again$/,
  });

/** The stage while it loads has no screen's name yet */
const screenOf = (page: Page) => page.locator('[data-game=pushback]');

const save = saveWith({ beaten: 1 });

const stored = (page: Page) =>
  page.evaluate(key => JSON.parse(localStorage.getItem(key)!), SAVE_KEY);

/** What the page's own HTML asks for; the rest is asked for by the code */
const named = async (page: Page) => {
  const html = await (await page.request.get(PATH)).text();
  test.skip(
    html.includes('__next_hmr') || html.includes('[turbopack]_browser_dev'),
    'the dev server names its scripts another way',
  );
  return (url: string) => html.includes(new URL(url).pathname);
};

/** The page's clock does not move what only CSS times */
const waitedFor = (page: Page, ms: number) =>
  page.evaluate(time => {
    for (const animation of document.getAnimations())
      if (
        animation instanceof CSSAnimation &&
        animation.animationName.startsWith('late-')
      )
        animation.currentTime = time;
  }, ms);

const goesOn = async (page: Page) => {
  await tryAgain(page).click();
  await expect(screen(page)).toHaveAccessibleName('Pushback, title');
  await settle(page, 500);
  await toContinue(page);
  await expect(current(page)).toHaveText(/Tier 2/);
};

test.describe('files that do not come', () => {
  test.afterEach(({ errors }) => {
    // The browser reports the requests that are meant to fail
    errors.length = 0;
  });

  for (const [how, answer] of [
    ['fail', (route: Route) => route.abort()],
    ['never answer', () => {}],
  ] as const) {
    test(`the page's own scripts ${how}: it says so and can be tried again`, async ({
      page,
    }) => {
      await returnWith(page, save);
      await page.route(CODE, answer);
      await page.goto(PATH, { waitUntil: 'commit' });
      await expect(screenOf(page)).toContainText('Loading');
      await expect(tryAgain(page)).toHaveCount(0);
      await waitedFor(page, LATE_MS - 100);
      await expect(tryAgain(page)).toHaveCount(0);
      await waitedFor(page, LATE_MS + 1);
      await expect(tryAgain(page)).toBeVisible();
      await expect(screenOf(page).getByRole('alert')).toContainText(LATE);
      await expect(screenOf(page).getByRole('status')).toHaveCount(0);
      expect(await stored(page)).toEqual(save);
      await page.unroute(CODE);
      await goesOn(page);
    });

    test(`the game itself, asked for by the page, ${how}: the same`, async ({
      page,
    }) => {
      await returnWith(page, save);
      const own = await named(page);
      let asked = 0;
      await page.route(CODE, route => {
        if (own(route.request().url())) return route.continue();
        asked++;
        return answer(route);
      });
      await page.goto(PATH, { waitUntil: 'commit' });
      await expect.poll(() => asked).toBeGreaterThan(0);
      // The page's code has taken over from the server's page
      await expect(page.locator('[data-opening=true]')).toHaveCount(0);
      if (how === 'never answer') {
        await expect(tryAgain(page)).toHaveCount(0);
        await expect(screenOf(page)).toContainText('Loading a better comeback');
        await waitedFor(page, LATE_MS + 1);
        await expect(screenOf(page).getByRole('alert')).toContainText(LATE);
      }
      await expect(tryAgain(page)).toBeVisible();
      expect(await stored(page)).toEqual(save);
      await page.unroute(CODE);
      await goesOn(page);
    });
  }

  test('Enter tries again, too', async ({ page }) => {
    await page.route(CODE, () => {});
    await page.goto(PATH, { waitUntil: 'commit' });
    await expect(screenOf(page)).toContainText('Loading');
    await waitedFor(page, LATE_MS + 1);
    await page.clock.fastForward(LATE_MS + 100);
    await expect(tryAgain(page)).toBeFocused();
    await page.unroute(CODE);
    await page.keyboard.press('Enter');
    await expect(screen(page)).toHaveAccessibleName('Pushback, title');
  });

  test('the game opens all the same when it comes late', async ({ page }) => {
    const own = await named(page);
    const held: Route[] = [];
    await page.route(CODE, route =>
      own(route.request().url()) ? route.continue() : void held.push(route),
    );
    await page.goto(PATH, { waitUntil: 'commit' });
    await expect.poll(() => held.length).toBeGreaterThan(0);
    await expect(page.locator('[data-opening=true]')).toHaveCount(0);
    await waitedFor(page, LATE_MS + 1);
    await expect(tryAgain(page)).toBeVisible();
    await Promise.all(held.map(route => route.continue()));
    await expect(screen(page)).toHaveAccessibleName('Pushback, title');
  });

  for (const [how, answer] of [
    ['fail', (route: Route) => route.abort()],
    ['never answer', () => {}],
  ] as const)
    test(`the fight's files ${how}: both are there, and the duel goes on`, async ({
      page,
    }) => {
      await openWith(page, save);
      await toContinue(page);
      const drawn: string[] = [];
      page.on('request', request => {
        const url = request.url();
        if (/\/media\/(pm|dev|designer)-[a-z]+\..*\.png/.test(url))
          drawn.push(url);
      });
      await page.route(CODE, answer);
      await opponents(page).nth(1).click();
      await expect(screen(page)).toHaveAccessibleName(/duel against/);
      // The sheets every duel can fall back on: the player's and the colleague's
      await settle(page, 11_000);
      await expect.poll(() => new Set(drawn).size).toBe(2);
      await press(page, 'Escape');
      await expect(
        screen(page).getByRole('list', { name: 'Pause' }),
      ).toBeVisible();
      expect((await stored(page)).run.beaten).toEqual(save.run!.beaten);
    });
});
