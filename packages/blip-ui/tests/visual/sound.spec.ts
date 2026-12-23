import { type Page, expect, test } from '@playwright/test';

/**
 * The kit's sound as a player gets it, run against the guide's switches
 * in a `SoundProvider`: nothing is heard until the player turns it on, the
 * switches are kept under the provider's key, and M mutes and unmutes.
 * Audio can't be listened to here, so `AudioContext` is wrapped before the
 * page loads to count the contexts made and the sources started.
 */
const story = '/iframe.html?id=guides-sound--sound-switches&viewMode=story';
const KEY = 'blip-ui:storybook-sound';

const heard = (page: Page) =>
  page.evaluate(() => {
    const counts = (window as { audio?: { made: number; started: number } })
      .audio;
    return counts ? { ...counts } : { made: 0, started: 0 };
  });

const stored = (page: Page) =>
  page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null'), KEY);

test.describe('sound', () => {
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (
        message.type() === 'error' &&
        !message.text().startsWith('Failed to load resource')
      )
        errors.push(message.text());
    });
    await page.addInitScript(() => {
      const audio = { made: 0, started: 0 };
      (window as { audio?: typeof audio }).audio = audio;
      const Real = window.AudioContext;
      window.AudioContext = class extends Real {
        constructor(options?: AudioContextOptions) {
          super(options);
          audio.made++;
        }
      };
      for (const Node of [OscillatorNode, AudioBufferSourceNode]) {
        const start = Node.prototype.start;
        Node.prototype.start = function (...args: [number?]) {
          audio.started++;
          return start.apply(this, args);
        };
      }
    });
    await page.goto(story);
    await page.getByRole('switch', { name: 'Sound' }).waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('is off, and no audio is made, until the player turns it on', async ({
    page,
  }) => {
    await expect(page.getByRole('switch', { name: 'Sound' })).not.toBeChecked();
    await expect(page.getByRole('switch', { name: 'Music' })).not.toBeChecked();
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowDown');
    expect(await heard(page)).toEqual({ made: 0, started: 0 });
    expect(await stored(page)).toBeNull();
  });

  test('turned on, keeps the switch under the key and plays the kit’s sounds', async ({
    page,
  }) => {
    const sound = page.getByRole('switch', { name: 'Sound' });
    await sound.focus();
    await page.keyboard.press('ArrowRight');
    await expect(sound).toBeChecked();
    expect(await stored(page)).toEqual({ sound: true, music: false });
    expect((await heard(page)).made).toBe(1);
    const before = (await heard(page)).started;
    await page.keyboard.press('ArrowDown');
    await expect
      .poll(async () => (await heard(page)).started)
      .toBeGreaterThan(before);
  });

  test('M turns everything off, and back on as it was', async ({ page }) => {
    const sound = page.getByRole('switch', { name: 'Sound' });
    await sound.focus();
    await page.keyboard.press('ArrowRight');
    await expect(sound).toBeChecked();
    await page.keyboard.press('m');
    await expect(sound).not.toBeChecked();
    expect(await stored(page)).toEqual({ sound: false, music: false });
    await page.keyboard.press('m');
    await expect(sound).toBeChecked();
    expect(await stored(page)).toEqual({ sound: true, music: false });
  });

  test('a returning player’s switches come back', async ({ page }) => {
    await page.evaluate(
      key => localStorage.setItem(key, '{"sound":false,"music":true}'),
      KEY,
    );
    await page.reload();
    await expect(page.getByRole('switch', { name: 'Music' })).toBeChecked();
    await expect(page.getByRole('switch', { name: 'Sound' })).not.toBeChecked();
  });
});
