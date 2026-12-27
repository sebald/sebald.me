import type { Page } from '@playwright/test';

import { expect, playDuel, press, screen, test, toRoster } from './game';

/**
 * Every time the music is faded out, and whether the duel's call was on
 * screen by then (hidden from the roles, so by its slot). Only a fade clears
 * a level's plans and then ramps it to 0
 */
const recordFades = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem(
      'pushback-sound',
      JSON.stringify({ sound: true, music: true }),
    );
    const { cancelScheduledValues: cancel, linearRampToValueAtTime: ramp } =
      AudioParam.prototype;
    const cleared = new WeakSet<AudioParam>();
    const fades: boolean[] = [];
    Object.assign(window, { __fades: fades });
    AudioParam.prototype.cancelScheduledValues = function (time) {
      cleared.add(this);
      return cancel.call(this, time);
    };
    AudioParam.prototype.linearRampToValueAtTime = function (value, time) {
      if (value === 0 && cleared.has(this))
        fades.push(document.querySelector('[data-slot="round-call"]') !== null);
      return ramp.call(this, value, time);
    };
  });

const fadesOf = (page: Page) =>
  page.evaluate(() => (window as unknown as { __fades: boolean[] }).__fades);

test.describe('the music of a duel', () => {
  test.skip(({ isMobile }) => isMobile, 'played by keys');

  for (const wrong of [false, true])
    test(`runs through to ${wrong ? 'YOU LOSE' : 'YOU WIN'}`, async ({
      page,
    }) => {
      // The blows are played out, tick by tick
      test.setTimeout(90_000);
      // Without movement nobody strikes, and nothing is left to be cut
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await recordFades(page);
      await toRoster(page);
      await press(page, 'Enter');
      await expect(screen(page)).toHaveAccessibleName(/duel against/);
      const before = (await fadesOf(page)).length;
      await playDuel(page, {
        wrong,
        until: async () => (await fadesOf(page)).length > before,
      });
      const [first] = (await fadesOf(page)).slice(before);
      expect(first, 'the first fade comes with the call').toBe(true);
    });
});
