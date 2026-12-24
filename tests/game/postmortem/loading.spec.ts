import type { Page } from '@playwright/test';

import { BUILT } from '../server';
import { PATH, arrive, callToPlay, expect, screen, test } from './game';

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
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(screen(page, 'Briefing')).toBeVisible();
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
