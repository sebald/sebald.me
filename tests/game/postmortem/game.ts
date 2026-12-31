import {
  type Locator,
  type Page,
  expect,
  test as base,
} from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import {
  POSTMORTEM_EVENT,
  type PostmortemEvent,
} from '@sebald/postmortem/lib/events';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';
import { advanceBeats, startIncident } from '@sebald/postmortem/lib/progress';
import {
  SAVE_KEY,
  type Save,
  emptySave,
  parseSave,
} from '@sebald/postmortem/lib/save';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import {
  DAY_ONE_BEATS,
  DAY_ONE_FILE,
} from '../../../packages/postmortem/src/incidents/day-one';
import { GHOST_LINES } from '../../../packages/postmortem/src/incidents/ghost-lines';

/**
 * What the player has in front of them, kept as proof when `EVIDENCE` names
 * a folder: a picture and what a screen reader gets, per project. Every flow
 * keeps its last screen, `play.spec.ts` each step. Without `EVIDENCE` a flow
 * only checks (`.claude/skills/verify-postmortem`)
 */
export const evidence = async (page: Page, name: string) => {
  const root = process.env.EVIDENCE;
  if (!root) return;
  const folder = join(root, base.info().project.name);
  await mkdir(folder, { recursive: true });
  // The whole stage, also where the window shows only a part of it
  await atRest(page);
  await page
    .locator('[data-stage]')
    .first()
    .screenshot({ path: join(folder, `${name}.png`) });
  await writeFile(
    join(folder, `${name}.aria.yml`),
    await page.locator('body').ariaSnapshot(),
  );
};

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
      const { title, titlePath, status } = base.info();
      const file = titlePath[0]!.replace(/^.*\/|\.spec\.ts$/g, '');
      // A skipped flow opened nothing to take a picture of
      if (status !== 'skipped')
        await evidence(
          page,
          `${file}--${title.replace(/[^a-z0-9]+/gi, '-').slice(0, 80)}`,
        );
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

/** What a player waits for a screen before the game says something */
export const LATE_MS = 15_000;

export const LATE = 'The game is taking too long to load.';

export const tryAgain = (page: Page) =>
  screen(page, 'Loading').getByRole('button', {
    name: /^(Press Enter|Tap) to try again$/,
  });

/** Enter wherever the focus is, on a phone a tap, not on the words themselves */
export const pressTryAgain = async (page: Page) => {
  await expect(tryAgain(page)).toHaveAccessibleName(
    (await touching(page)) ? /^Tap/ : /^Press Enter/,
  );
  if (!(await touching(page))) return page.keyboard.press('Enter');
  const { width, height } = page.viewportSize()!;
  await page.touchscreen.tap(width / 2, height * 0.7);
};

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

let opened = 0;

/**
 * A returning player's save: written before the page loads, and only the
 * first time, so a reload finds what the game has saved
 */
export const returnWith = (page: Page, save: Save) =>
  page.addInitScript(
    ([key, value, once]) => {
      if (sessionStorage.getItem(once)) return;
      sessionStorage.setItem(once, '1');
      localStorage.setItem(key, value);
    },
    [
      SAVE_KEY,
      JSON.stringify(save),
      `postmortem-test-save-${++opened}`,
    ] as const,
  );

/** The game opened on a save, on its title's menu */
export const openWith = async (page: Page, save: Save) => {
  await returnWith(page, save);
  await open(page);
};

/** The splash's call to play */
export const callToPlay = (page: Page) =>
  screen(page, 'Title').getByRole('button', {
    name: /^(Press Enter|Tap) to play$/,
  });

/** The game as a player arrives: the splash, waiting for any key or a tap */
export const arrive = async (page: Page) => {
  centred.delete(page);
  await page.goto(PATH);
  await expect(callToPlay(page)).toBeVisible();
};

const pastSplash = async (page: Page) => {
  await callToPlay(page).click();
  await expect(
    screen(page, 'Title').getByRole('button', { name: 'How to play' }),
  ).toBeVisible();
};

/** Open the game on its title's menu, past the splash */
export const open = async (page: Page) => {
  await arrive(page);
  await pastSplash(page);
};

/** The page loaded anew, and past the splash again */
export const reload = async (page: Page) => {
  centred.delete(page);
  await page.reload();
  await pastSplash(page);
};

/**
 * The save as it is after the player has done these, built by the game's
 * own functions. They have heard the ghost's lines, so none lies over what
 * a flow is about (`ghost-lines.spec.ts` has them)
 */
export const saveWith = (...steps: ((save: Save) => Save)[]): Save =>
  steps.reduce((save, step) => step(save), {
    ...emptySave(),
    said: GHOST_LINES.map(({ id }) => id),
  });

/**
 * A line of a menu or a dialog, by its name, as a player picks it: a tap
 * on the phone; on the desktop the arrows bring the cursor to it
 * (`aria-current`) and Enter picks it
 */
export const choose = async (page: Page, name: string | RegExp) => {
  centred.delete(page);
  const line = page.getByRole('button', {
    name,
    exact: typeof name === 'string',
  });
  await expect(line).toBeEnabled();
  const touch = await page.evaluate(
    () => matchMedia('(pointer: coarse)').matches,
  );
  if (touch) return line.tap();
  for (let left = await page.getByRole('button').count(); left > 0; left--) {
    if ((await line.getAttribute('aria-current')) === 'true') break;
    await page.keyboard.press('ArrowDown');
  }
  await expect(line).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('Enter');
};

/** Leaves the incident list: by its last line, on a phone by the bar */
export const goBack = (page: Page) => choose(page, 'Back to main menu');

/** INC-000 as the game reads it, for names the screens take from the board */
export const dayOne = (): Incident => {
  const result = parseIncident(DAY_ONE_FILE);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
};

/**
 * INC-000 in play with nothing left for its ghost to show: a small board
 * where everything can be pressed, for flows that are not about Day One
 */
export const startDayOne = (save: Save): Save =>
  advanceBeats(startIncident(save, 'INC-000'), DAY_ONE_BEATS.length);

/** The save as the game last wrote it */
export const storedSave = (page: Page) =>
  page.evaluate(key => localStorage.getItem(key), SAVE_KEY).then(parseSave);

/** Whether the page runs under a finger (the phone project) */
export const touching = (page: Page) =>
  page.evaluate(() => matchMedia('(pointer: coarse)').matches);

/** Every statement over the board */
export const openStatements = (page: Page) => page.keyboard.press('s');

/** What the board's More button opens */
export const moreMenu = (page: Page) =>
  page.getByRole('menu', { name: 'More' });

export const openMore = async (page: Page) => {
  await press(
    page,
    screen(page, 'Board').getByRole('button', { name: /^More/ }),
  );
  await expect(moreMenu(page)).toBeVisible();
};

/** A line of More, whether it leads somewhere or switches something */
export const moreLine = (page: Page, name: string) =>
  moreMenu(page)
    .getByRole('menuitem', { name, exact: true })
    .or(moreMenu(page).getByRole('menuitemcheckbox', { name, exact: true }));

/** Opens More and takes a line of it: a tap on the phone, the arrows and Enter on the desktop */
export const chooseMore = async (page: Page, name: string) => {
  await openMore(page);
  const line = moreLine(page, name);
  if (await touching(page)) return line.tap();
  const focused = () =>
    page.evaluate(() => document.activeElement?.textContent ?? '');
  for (
    let left = await moreMenu(page).locator('[role^=menuitem]').count();
    left > 0;
    left--
  ) {
    if (await line.evaluate(e => e === document.activeElement)) break;
    const last = await focused();
    await page.keyboard.press('ArrowDown');
    await expect.poll(focused).not.toBe(last);
  }
  await expect(line).toBeFocused();
  await page.keyboard.press('Enter');
};

/** Pages whose screen on show has had its first press */
const centred = new WeakSet<Page>();

/**
 * A press as the player makes it: a tap on the phone, a click on the desktop.
 * The first on a screen makes the page glide until the stage is in the
 * middle, some 300 ms in which the next press would land a row off
 */
export const press = async (page: Page, target: Locator) => {
  await ((await touching(page)) ? target.tap() : target.click());
  if (centred.has(page)) return;
  centred.add(page);
  await atRest(page);
};

/**
 * The page once it has stopped scrolling. The stage centres itself with a
 * smooth scroll after the first touch (Blip UI's `Stage`), which starts a
 * few frames after the finger lifts, so one quiet frame is not enough
 */
export const atRest = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>(done => {
        let quiet = 0;
        let last = window.scrollY;
        const look = () => {
          quiet = window.scrollY === last ? quiet + 1 : 0;
          last = window.scrollY;
          if (quiet >= 12) done();
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
  );

/**
 * A long press: a finger resting on it (Chrome's own touch events, which
 * Playwright's tap cannot hold), or a right click under a mouse
 */
export const longPress = async (page: Page, target: Locator) => {
  if (!(await touching(page))) return target.click({ button: 'right' });
  // Touched where it is on screen, so it has to be there
  await target.scrollIntoViewIfNeeded();
  await atRest(page);
  const box = await target.boundingBox();
  if (!box) throw new Error('nothing to press');
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [point],
  });
  await page.waitForTimeout(700);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await cdp.detach();
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A cell of the floor plan, by the row and column names statements use */
export const cell = (page: Page, incident: Incident, [row, column]: Position) =>
  screen(page, 'Board').getByRole('gridcell', {
    name: new RegExp(
      `^${escape(incident.board.rowNames[row - 1]!)}, ${escape(incident.board.columnNames[column - 1]!)},`,
    ),
  });

/** The name the cast row shows: "the laptop" as "Laptop" */
const shown = (name: string) => {
  const bare = name.replace(/^the /i, '');
  return bare.charAt(0).toUpperCase() + bare.slice(1);
};

/** Waits for the ghost's question, then names someone by their face in the row */
export const nameCulprit = async (page: Page, name: string) => {
  const face = castMember(page, name);
  await expect(face).toHaveAccessibleName(/press to name them$/);
  await press(page, face);
};

/** A face in the cast row, by the member's name as the row shows it */
export const castMember = (page: Page, name: string) =>
  screen(page, 'Board')
    .getByRole('group', { name: 'Cast' })
    .getByRole('button', { name: new RegExp(`^${escape(shown(name))},`) });

/** A face of the cast row with all it shows: its button is laid over that */
export const faceOf = (row: Locator, name: RegExp) =>
  row
    .locator('[data-slot=face]')
    .filter({ has: row.page().getByRole('button', { name }) });

/** The plate with someone's name on it, as large as it is drawn */
export const plateOf = (face: Locator) =>
  face.locator('[data-slot=nameplate] > span');

/** The X beside the cast row */
export const crossTool = (page: Page) =>
  screen(page, 'Board').getByRole('button', {
    name: /^(X: c|C)ross out, for a cell/,
  });

interface HandedOn {
  shared?: string;
  copied?: string;
}

/**
 * Stand-ins for the share sheet (or none, as on most desktops) and the
 * clipboard, which record what the game hands them: a real sheet would
 * wait for a person, and the clipboard needs a permission
 */
export const handOn = (page: Page, { sheet }: { sheet: boolean }) =>
  page.addInitScript(withSheet => {
    const handed = {} as HandedOn;
    (window as unknown as { __handed: HandedOn }).__handed = handed;
    Object.defineProperty(Navigator.prototype, 'share', {
      value: withSheet
        ? async ({ text }: ShareData) => {
            handed.shared = text;
          }
        : undefined,
      configurable: true,
    });
    Object.defineProperty(Navigator.prototype, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          handed.copied = text;
        },
      },
      configurable: true,
    });
  }, sheet);

/** What `handOn`'s stand-ins were handed */
export const handedOn = (page: Page) =>
  page.evaluate(() => (window as unknown as { __handed: HandedOn }).__handed);

/**
 * Whether a player would see a difference between two pictures of the same
 * size: some hundred pixels clearly changed. Not their bytes: once a filter
 * has been on and off, Linux draws the same picture up to 5 of 255 apart
 */
export const looksDifferent = (
  page: Page,
  before: Buffer,
  after: Buffer,
  /** Colour values that changed, three to a pixel; less for a small picture */
  over = 100,
) =>
  page.evaluate(
    async ({ pictures, over }) => {
      const [a, b] = await Promise.all(
        pictures.map(async picture => {
          const image = new Image();
          image.src = `data:image/png;base64,${picture}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      const changed = a!.filter((value, i) => Math.abs(value - b![i]!) > 40);
      return a!.length !== b!.length || changed.length > over;
    },
    {
      pictures: [before, after].map(picture => picture.toString('base64')),
      over,
    },
  );
