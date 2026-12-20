import { type Page, expect, test as base } from '@playwright/test';
import {
  POSTMORTEM_EVENT,
  type PostmortemEvent,
} from '@sebald/postmortem/lib/events';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';
import {
  SAVE_KEY,
  type Save,
  emptySave,
  parseSave,
} from '@sebald/postmortem/lib/save';

import inc000 from '../../../packages/postmortem/src/incidents/inc-000.json' with { type: 'json' };

/**
 * Postmortem played through its screens, by what a player and a screen
 * reader get, as `tests/game` plays Pushback: the screen's region
 * (`Postmortem, …`), roles and names, never a class
 */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, run) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (
          message.type() === 'error' &&
          !message.text().startsWith('Failed to load resource')
        )
          errors.push(message.text());
      });
      page.on('response', response => {
        if (response.status() >= 400)
          errors.push(`${response.status()} ${response.url()}`);
      });
      await run(errors);
      expect(errors, 'no errors in the console').toEqual([]);
    },
    { auto: true },
  ],
  page: async ({ page }, run) => {
    // Vercel's analytics script is served on Vercel only
    await page.route('**/_vercel/**', route =>
      route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }),
    );
    await run(page);
  },
});

export { expect };

export const PATH = '/lab/postmortem';

/** The stage of the screen on show, by its region's name */
export const screen = (page: Page, name?: string) =>
  page.getByRole('region', {
    name: name ? `Postmortem, ${name}` : /^Postmortem, /,
  });

/** Every event the game sends, from before it loads */
export const recordEvents = async (page: Page) => {
  await page.addInitScript(name => {
    const store: unknown[] = [];
    Object.assign(window, { __postmortemEvents: store });
    window.addEventListener(name, event =>
      store.push((event as CustomEvent).detail),
    );
  }, POSTMORTEM_EVENT);
  return () =>
    page.evaluate(
      () =>
        (window as unknown as { __postmortemEvents: PostmortemEvent[] })
          .__postmortemEvents,
    );
};

/** The game opened on a save, as a returning player's: written before the page loads */
export const openWith = async (page: Page, save: Save) => {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
    SAVE_KEY,
    JSON.stringify(save),
  ] as const);
  await open(page);
};

/**
 * Open the game on its title and bring it into view, as a player does
 * first: a press on the stage's ground centres it. Blip UI's `Stage`
 * centres on the press itself, so a first press on a menu line would
 * scroll the line from under the pointer and be lost
 */
export const open = async (page: Page) => {
  await page.goto(PATH);
  const title = screen(page, 'Title');
  await expect(title).toBeVisible();
  const touch = await page.evaluate(
    () => matchMedia('(pointer: coarse)').matches,
  );
  if (touch) await title.tap({ position: { x: 4, y: 4 } });
  else await title.click({ position: { x: 4, y: 4 } });
  await expect(title).toBeFocused();
};

/** The save as it is after the player has done these, built by the game's own functions */
export const saveWith = (...steps: ((save: Save) => Save)[]): Save =>
  steps.reduce((save, step) => step(save), emptySave());

/**
 * A line of a menu or a dialog, by its name, as a player picks it: a tap
 * on the phone; on the desktop the arrows bring the cursor to it
 * (`aria-current`) and Enter picks it
 */
export const choose = async (page: Page, name: string | RegExp) => {
  const line = page.getByRole('button', {
    name,
    exact: typeof name === 'string',
  });
  await expect(line).toBeEnabled();
  const touch = await page.evaluate(
    () => matchMedia('(pointer: coarse)').matches,
  );
  if (touch) return line.tap();
  for (let i = 0; i < 12; i++) {
    if ((await line.getAttribute('aria-current')) === 'true') break;
    await page.keyboard.press('ArrowDown');
  }
  await expect(line).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('Enter');
};

/** INC-000 as the game reads it, for names the screens take from the board */
export const dayOne = (): Incident => {
  const result = parseIncident(inc000);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
};

/** The save as the game last wrote it */
export const storedSave = (page: Page) =>
  page.evaluate(key => localStorage.getItem(key), SAVE_KEY).then(parseSave);
