import type { Page, Route } from '@playwright/test';

import { INCIDENTS } from '../../../packages/postmortem/src/ui/incidents';
import { BUILT } from '../server';
import {
  LATE,
  LATE_MS,
  PATH,
  arrive,
  callToPlay,
  choose,
  expect,
  returnWith,
  saveWith,
  pressTryAgain,
  screen,
  startDayOne,
  storedSave,
  test,
  tryAgain,
} from './game';

const CODE = /\/_next\/static\/chunks\/.*\.js/;

/** The scripts the page itself names: what comes after them the game asks for */
const named = async (page: Page) =>
  new Set((await (await page.request.get(PATH)).text()).match(/[\w.~-]+\.js/g));

const isNamed = (scripts: Set<string>, url: string) =>
  scripts.has(new URL(url).pathname.split('/').at(-1)!);

/** The splash, while the screens behind the title never come */
const arriveWithoutScreens = async (page: Page) => {
  const scripts = await named(page);
  let asked = () => {};
  const listening = new Promise<void>(resolve => (asked = resolve));
  await page.route(CODE, route => {
    if (isNamed(scripts, route.request().url())) return route.continue();
    asked();
  });
  // Not `arrive`: a script held back before the page's load event keeps
  // that from ever coming
  await page.goto(PATH, { waitUntil: 'commit' });
  await expect(callToPlay(page)).toBeVisible();
  // The title asks for them in the effects that also make it hear a press
  await listening;
};

test.describe('the game while it loads', () => {
  test('shows the wall over the whole window before its code is there', async ({
    page,
  }) => {
    // Held back, not refused: the page stays as it is at its first paint
    await page.route(CODE, () => {});
    await page.goto(PATH, { waitUntil: 'commit' });
    const wall = page.locator('[data-opening-wall]');
    // React sends it twice, the second hidden, and puts that in the first's
    // place a frame later
    await expect(wall).toHaveCount(1);
    await expect(wall).toHaveCSS('background-image', /title|tall|wide/);
    await expect(screen(page, 'Loading')).toBeInViewport({ ratio: 0.99 });
    const box = (await wall.boundingBox())!;
    const { width, height } = page.viewportSize()!;
    expect(box.width).toBeGreaterThanOrEqual(width);
    expect(box.height).toBeGreaterThanOrEqual(height);
  });

  test('loads the wall of this window only', async ({ page }, { project }) => {
    const pictures: string[] = [];
    page.on('request', request => pictures.push(request.url()));
    await arrive(page);
    const of = (name: string) =>
      pictures.filter(url => url.includes(`/${name}.`)).length;
    const phone = project.name === 'phone';
    expect(of('wide')).toBe(phone ? 0 : 1);
    expect(of('tall')).toBe(phone ? 1 : 0);
  });

  test('leaves the incidents to come after the title', async ({ page }) => {
    test.skip(!BUILT, 'the dev server names its scripts another way');
    const urls: string[] = [];
    page.on('request', request => urls.push(request.url()));
    await arrive(page);
    const scripts = await named(page);
    const holding = async (own: boolean) => {
      const code = await Promise.all(
        urls
          .filter(url => CODE.test(url) && isNamed(scripts, url) === own)
          .map(async url => (await page.request.get(url)).text()),
      );
      return INCIDENTS.filter(({ intro }) =>
        code.some(text => text.includes(intro)),
      ).map(({ id }) => id);
    };
    expect(await holding(true)).toEqual([]);
    await expect
      .poll(() => holding(false))
      .toEqual(INCIDENTS.map(({ id }) => id));
  });

  test('says so when the screens behind the title do not come, and tries again', async ({
    page,
  }) => {
    test.skip(!BUILT, 'the dev server names its scripts another way');
    const scripts = await named(page);
    let offline = true;
    await page.route(CODE, route =>
      offline && !isNamed(scripts, route.request().url())
        ? route.abort()
        : route.continue(),
    );
    await arrive(page);
    await callToPlay(page).click();
    await screen(page, 'Title').getByRole('button', { name: 'Start' }).click();
    await expect(screen(page, 'Loading')).toContainText('could not be loaded');
    offline = false;
    await pressTryAgain(page);
    await expect(screen(page, 'Briefing')).toBeVisible();
  });

  test.describe('a player with a save', () => {
    const save = saveWith(startDayOne);
    const press = async (page: Page, name: string) => {
      await callToPlay(page).click();
      await screen(page, 'Title').getByRole('button', { name }).click();
    };

    test('continues after the screens failed, with the save as it was', async ({
      page,
    }) => {
      test.skip(!BUILT, 'the dev server names its scripts another way');
      await returnWith(page, save);
      const scripts = await named(page);
      let offline = true;
      await page.route(CODE, route =>
        offline && !isNamed(scripts, route.request().url())
          ? route.abort()
          : route.continue(),
      );
      await arrive(page);
      await press(page, 'Continue');
      await expect(tryAgain(page)).toBeVisible();
      expect(await storedSave(page)).toEqual(save);
      offline = false;
      await pressTryAgain(page);
      await expect(screen(page, 'Board')).toBeVisible();
    });

    test.describe('whose screens never answer', () => {
      const arriveHeld = async (page: Page) => {
        const held: Route[] = [];
        let hold = true;
        const scripts = await named(page);
        await page.clock.install();
        await page.route(CODE, route => {
          if (!hold || isNamed(scripts, route.request().url()))
            return route.continue();
          held.push(route);
        });
        await page.goto(PATH, { waitUntil: 'commit' });
        await expect(callToPlay(page)).toBeVisible();
        await expect.poll(() => held.length).toBeGreaterThan(0);
        return async () => {
          hold = false;
          await Promise.all(held.map(route => route.continue()));
        };
      };

      test('is told so and can try again', async ({ page }) => {
        test.skip(!BUILT, 'the dev server names its scripts another way');
        await returnWith(page, save);
        await arriveHeld(page);
        await press(page, 'Continue');
        await expect(screen(page, 'Loading')).toBeVisible();
        await expect(tryAgain(page)).toHaveCount(0);
        await page.clock.fastForward(LATE_MS);
        await expect(screen(page, 'Loading')).toContainText(LATE);
        expect(await storedSave(page)).toEqual(save);
        await page.unroute(CODE);
        await pressTryAgain(page);
        await expect(callToPlay(page)).toBeVisible();
        await press(page, 'Continue');
        await expect(screen(page, 'Board')).toBeVisible();
      });

      test('gets there all the same when the answer comes late', async ({
        page,
      }) => {
        test.skip(!BUILT, 'the dev server names its scripts another way');
        await returnWith(page, save);
        const release = await arriveHeld(page);
        await press(page, 'Continue');
        await page.clock.fastForward(LATE_MS);
        await expect(tryAgain(page)).toBeVisible();
        await release();
        await expect(screen(page, 'Board')).toBeVisible();
      });

      test('gets the menu back from a dialog that does not come', async ({
        page,
      }) => {
        test.skip(!BUILT, 'the dev server names its scripts another way');
        await returnWith(page, save);
        await arriveHeld(page);
        await press(page, 'Options');
        await page.clock.fastForward(LATE_MS);
        await choose(page, 'Continue');
        await expect(screen(page, 'Loading')).toContainText(LATE);
      });
    });

    for (const [how, answer] of [
      ['fail', (route: Route) => route.abort()],
      ['never answer', () => {}],
    ] as const)
      test(`can reload when the page’s own scripts ${how}`, async ({
        page,
      }) => {
        await returnWith(page, save);
        await page.route(CODE, answer);
        await page.goto(PATH, { waitUntil: 'commit' });
        await expect(page.locator('[data-opening-wall]')).toHaveCount(1);
        await expect(screen(page, 'Loading')).toBeVisible();
        await expect(tryAgain(page)).toHaveCount(0);
        // The page’s clock does not move what only CSS times. It runs on by itself
        const waitedFor = (ms: number) =>
          page.evaluate(time => {
            for (const animation of document.getAnimations())
              animation.currentTime = time;
          }, ms);
        const line = page
          .getByText(/^(Loading\b.+|Finding a free slot.+)/)
          .filter({ visible: true });
        await waitedFor(1000);
        await expect(line).toHaveText('Loading. This could be an email.');
        await waitedFor(LATE_MS - 5000);
        await page.evaluate(() => Object.assign(window, { same: true }));
        await page.keyboard.press('Enter');
        await expect(tryAgain(page)).toHaveCount(0);
        expect(await page.evaluate(() => 'same' in window)).toBe(true);
        await waitedFor(LATE_MS + 1);
        await expect(tryAgain(page)).toBeVisible();
        await expect(page.getByRole('alert')).toContainText(LATE);
        await expect(page.getByRole('status')).toHaveCount(0);
        await expect(line).toHaveCount(0);
        expect(await storedSave(page)).toEqual(save);
        await page.unroute(CODE);
        await pressTryAgain(page);
        await press(page, 'Continue');
        await expect(screen(page, 'Board')).toBeVisible();
      });
  });

  test.describe('the light of the title’s lamp', () => {
    const LIT = /-lit\./;

    test('waits for the screens, and nobody waits for it', async ({ page }) => {
      test.skip(!BUILT, 'the dev server names its scripts another way');
      const lit: string[] = [];
      page.on('request', request => {
        if (LIT.test(request.url())) lit.push(request.url());
      });
      await arriveWithoutScreens(page);
      await callToPlay(page).click();
      await expect(
        screen(page, 'Title').getByRole('button', { name: 'Start' }),
      ).toBeVisible();
      expect(lit).toEqual([]);
    });

    test.describe('with motion', () => {
      test.use({ reducedMotion: 'no-preference' });

      test('without it the call still goes for good', async ({ page }) => {
        test.skip(!BUILT, 'the dev server names its scripts another way');
        await arriveWithoutScreens(page);
        const back = page.evaluate(
          () =>
            new Promise<boolean>(resolve => {
              let gone = 0;
              let shown = false;
              const look = () => {
                const call = document.querySelector('p[data-title="call"]');
                const blink = call?.getAnimations()[0];
                if (call && (!blink || blink.playState === 'finished')) {
                  gone++;
                  shown ||= getComputedStyle(call).opacity !== '0';
                }
                if (gone && !call) resolve(shown);
                else requestAnimationFrame(look);
              };
              look();
            }),
        );
        await callToPlay(page).click();
        expect(await back).toBe(false);
      });
    });

    test('is there for whoever takes a moment', async ({ page }) => {
      const loaded = page.waitForResponse(LIT);
      await arrive(page);
      expect((await loaded).ok()).toBe(true);
    });
  });
});
