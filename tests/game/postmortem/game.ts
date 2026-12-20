import { type Page, expect, test as base } from '@playwright/test';
import {
  POSTMORTEM_EVENT,
  type PostmortemEvent,
} from '@sebald/postmortem/lib/events';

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
