import type { Locator, Page } from '@playwright/test';

import {
  afterDuel,
  choose,
  current,
  expect,
  open,
  opponents,
  playDuel,
  press,
  replyTo,
  screen,
  settle,
  toFirstChoice,
} from './game';

/**
 * How the game is played on a device: by keys at a desk, by taps on a
 * phone. The two show different hints ("Enter confirm", "Tap a line") from
 * the first key or tap on, so a phone's picture must never have had a key
 */
export interface Hands {
  /** From the title's splash to its menu */
  begin: () => Promise<void>;
  pick: (name: string | RegExp) => Promise<void>;
  /** As the first face on the role screen */
  play: () => Promise<void>;
  /** The colleague next in the run */
  fight: () => Promise<void>;
  /** At a colleague who is still locked */
  tryLocked: () => Promise<void>;
  back: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stay: () => Promise<void>;
  /** On from the line on screen */
  goOn: () => Promise<void>;
  toChoice: () => Promise<void>;
  playDuel: (options?: {
    wrong?: boolean;
    until?: () => Promise<boolean>;
  }) => Promise<void>;
}

const keys = (page: Page): Hands => {
  const key = (name: string) => () => press(page, name);
  return {
    begin: key('Enter'),
    pick: name => choose(page, name),
    play: key('Enter'),
    fight: key('Enter'),
    tryLocked: key('ArrowDown'),
    back: key('Escape'),
    pause: key('Escape'),
    resume: key('Escape'),
    stay: key('Escape'),
    goOn: key('Enter'),
    toChoice: async () => void (await toFirstChoice(page)),
    playDuel: options => playDuel(page, options),
  };
};

const taps = (page: Page): Hands => {
  const touch = async (target: Locator, ms?: number) => {
    // A locked colleague is `aria-disabled`, and a tap on them still counts
    await target.tap({ force: true });
    await settle(page, ms);
  };
  const button = (name: string | RegExp) =>
    screen(page)
      .getByRole('button', { name, exact: typeof name === 'string' })
      .first();
  const offer = screen(page).getByRole('list').getByRole('button');
  const pick = (name: string | RegExp) => touch(button(name));
  return {
    begin: () => touch(screen(page)),
    pick,
    play: () => pick('Tap to start as Jo, PM'),
    fight: () => touch(current(page)),
    tryLocked: () => touch(opponents(page).nth(1)),
    back: () => pick(/^Back/),
    pause: () => pick(/^Pause/),
    resume: () => pick('Resume'),
    stay: () =>
      touch(page.getByRole('alertdialog').getByRole('button').first()),
    goOn: () => touch(screen(page)),
    toChoice: async () => {
      for (let i = 0; i < 20 && (await offer.count()) === 0; i++)
        await touch(screen(page), 700);
    },
    playDuel: async ({ wrong = false, until } = {}) => {
      for (let i = 0; i < 300; i++) {
        // The card takes no tap at first: one meant for a line would pick
        if (await afterDuel(page).isVisible()) return settle(page, 1000);
        if (until && (await until())) return;
        const replies = await offer.allTextContents();
        const counter = await replyTo(page);
        const at = counter
          ? replies.findIndex(reply => (reply.trim() === counter) !== wrong)
          : 0;
        await touch(replies.length ? offer.nth(at) : screen(page), 700);
      }
      throw new Error('the duel did not end in 300 taps');
    },
  };
};

export const handsOf = (page: Page, isMobile: boolean): Hands =>
  isMobile ? taps(page) : keys(page);

/** From nothing to a new run's roster */
export const startRunBy = async (page: Page, hands: Hands) => {
  await open(page);
  await hands.begin();
  await hands.pick('Start');
  await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
  await hands.play();
  await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
};
