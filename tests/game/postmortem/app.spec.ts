import type { Locator, Page } from '@playwright/test';
import { GROUND } from '@sebald/postmortem/lib/ground';
import { CastIdSchema } from '@sebald/postmortem/lib/incident';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard, resolveIncident } from '@sebald/postmortem/lib/progress';
import { SAVE_KEY, type Save } from '@sebald/postmortem/lib/save';

import {
  choose,
  chooseMore,
  dayOne,
  expect,
  nameCulprit,
  open,
  openWith,
  reload,
  saveWith,
  screen,
  startDayOne,
  storedSave,
  test,
} from './game';

const PATH = '/lab/postmortem';

/**
 * The page as in the installed app. No browser lets a test set the display
 * mode, so what asks for it is changed: the styles, in the document of a
 * build and in files on the dev server, and `matchMedia`
 */
const installed = async (page: Page) => {
  await page.route(/\.css(\?|$)|\/lab\/postmortem$/, async route => {
    const response = await route.fetch();
    const text = await response.text();
    await route.fulfill({
      response,
      // As long as before: the document gives the length of the styles it holds
      body: text.replace(/(display-mode:\s*)standalone/g, '$1browser   '),
    });
  });
  await asInstalled(page);
};

/** Only what the game's code asks: enough where the styles play no part */
const asInstalled = (page: Page) =>
  page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = query =>
      real(query.includes('display-mode: standalone') ? 'all' : query);
  });

test.describe('the game as an app', () => {
  test('has a manifest of its own, for its page only', async ({ request }) => {
    const manifestOf = async (path: string) =>
      (await (await request.get(path)).text()).match(
        /<link rel="manifest" href="([^"]+)"/,
      )?.[1];
    for (const path of ['/', '/lab'])
      expect(await manifestOf(path), path).toBeUndefined();
    expect(await manifestOf('/lab/pushback')).not.toContain(PATH);

    const response = await request.get((await manifestOf(PATH))!);
    expect(response.headers()['content-type']).toContain('manifest+json');
    const manifest = await response.json();
    expect(manifest).toMatchObject({
      id: PATH,
      start_url: PATH,
      scope: PATH,
      display: 'standalone',
      background_color: GROUND,
    });
    expect(manifest.icons).toHaveLength(3);
    for (const { src } of manifest.icons) {
      const icon = await request.get(src);
      expect(icon.ok(), src).toBe(true);
      expect(icon.headers()['content-type']).toBe('image/png');
    }
  });

  test('shows only the game once installed, and nothing scrolls', async ({
    page,
  }) => {
    await installed(page);
    await open(page);
    await expect(page.getByRole('contentinfo')).toBeHidden();
    await expect(page.getByRole('link', { name: 'Back to home' })).toBeHidden();
    const size = page.viewportSize()!;
    const stage = (await screen(page, 'Title').boundingBox())!;
    expect(stage.y).toBeLessThan(2);
    expect(size.width - stage.width).toBeLessThan(4);
    expect(size.height - stage.height).toBeLessThan(4);
    const around = await page.evaluate(() => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const canvas = document.createElement('canvas').getContext('2d')!;
      canvas.fillStyle = getComputedStyle(
        document.documentElement,
      ).backgroundColor;
      return { spare: scrollHeight - clientHeight, ground: canvas.fillStyle };
    });
    expect(around).toEqual({ spare: 0, ground: GROUND });

    await choose(page, 'Options');
    await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /home screen|as an app/ }),
    ).toHaveCount(0);
  });

  test('says in the options how to install it', async ({ page }, {
    project,
  }) => {
    const name =
      project.name === 'phone' ? 'Add to home screen' : 'Install as an app';
    await open(page);
    await choose(page, 'Options');
    await choose(page, name);
    const hint = page.getByRole('dialog', { name });
    await expect(hint).toContainText('browser');
    await hint.getByRole('button', { name: 'Close' }).click();
    await expect(hint).toBeHidden();
    await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
  });
});

const incident = dayOne();

/** Day One with everyone placed: only the culprit is left to name */
const allPlaced = (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    [...incident.solution]
      .map(([member, position]): Action => ({
        kind: 'place',
        member: CastIdSchema.parse(member),
        position,
      }))
      .reduce(act, emptyBoard()),
  );

const solve = async (page: Page) => {
  await choose(page, 'Continue');
  const culprit = incident.cast.find(({ id }) => id === incident.culprit)!;
  await nameCulprit(page, culprit.name);
  await expect(screen(page, 'Result')).toBeVisible();
};

const question = (page: Page) =>
  page.getByRole('alertdialog', { name: 'Play Postmortem as an app?' });

const onward = (page: Page) => choose(page, /^Next: /);

/** A press right after the question opened is the end of a double tap, so it waits */
const answer = async (page: Page, name: string) => {
  await expect(question(page)).toBeVisible();
  await page.waitForTimeout(400);
  await choose(page, name);
  await expect(question(page)).toBeHidden();
};

/** Day One unsolved again, so that only the question's own memory keeps it away */
const solveAnew = async (page: Page) => {
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    SAVE_KEY,
    JSON.stringify(saveWith(allPlaced)),
  ] as const);
  await reload(page);
  await solve(page);
  await onward(page);
  await expect(screen(page, 'Briefing')).toBeVisible();
  await expect(question(page)).toHaveCount(0);
};

/**
 * The browser's own offer to install, which a test cannot bring up: Chrome
 * sends it while the title is on show
 */
const offerInstall = (page: Page) =>
  page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    const calls: boolean[] = [];
    Object.assign(window, { __prompted: calls });
    Object.assign(event, {
      // A real one refuses without a press
      prompt: async () => calls.push(navigator.userActivation.isActive),
    });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });

const prompted = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __prompted: boolean[] }).__prompted,
  );

const onPhone = (project: string) => project === 'phone';

/** Longer after a press than any second tap of it */
const DELIBERATE_MS = 600;

const startLine = (page: Page) =>
  page.getByRole('button', {
    name: 'Start',
    exact: true,
    includeHidden: true,
  });

const centreOf = async (line: Locator) => {
  const box = (await line.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** A point of a window's line that has the briefing's Start under it */
const overStart = async (
  page: Page,
  name: string,
  dialog: Locator = question(page),
) => {
  const line = (await dialog.getByRole('button', { name }).boundingBox())!;
  const under = (await startLine(page).boundingBox())!;
  const top = Math.max(line.y, under.y);
  const bottom = Math.min(line.y + line.height, under.y + under.height);
  expect(bottom - top, 'the lines overlap').toBeGreaterThan(4);
  return { x: line.x + line.width / 2, y: (top + bottom) / 2 };
};

/** `gap` ms from one tap to the next, the time the first takes to send included */
const doubleTap = async (
  page: Page,
  at: { x: number; y: number },
  gap: number,
) => {
  const first = Date.now();
  await page.touchscreen.tap(at.x, at.y);
  await page.waitForTimeout(Math.max(0, gap - (Date.now() - first)));
  await page.touchscreen.tap(at.x, at.y);
};

/**
 * A finger that rests: Chrome's own touch events, as `tap()` lifts at once.
 * Returns when it left the glass
 */
const holder = async (page: Page) => {
  const cdp = await page.context().newCDPSession(page);
  return async (
    at: { x: number; y: number },
    ms: number,
    end: 'touchEnd' | 'touchCancel' = 'touchEnd',
  ) => {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [at],
    });
    await page.waitForTimeout(ms);
    await cdp.send('Input.dispatchTouchEvent', {
      type: end,
      touchPoints: [],
    });
    return Date.now();
  };
};

/** Waits until `gap` ms after the finger left */
const after = (page: Page, left: number, gap: number) =>
  page.waitForTimeout(Math.max(0, gap - (Date.now() - left)));

test.describe('a double tap on an answer', { tag: '@phone-only' }, () => {
  const toQuestion = async (page: Page, offer: boolean) => {
    await openWith(page, saveWith(allPlaced));
    if (offer) await offerInstall(page);
    await solve(page);
    await onward(page);
    await expect(question(page)).toBeVisible();
    await page.waitForTimeout(400);
  };

  for (const answered of ['Not now', 'Add to home screen'])
    for (const gap of [0, 100, 250, 400])
      test(`on ${answered}, ${gap} ms apart, starts nothing`, async ({
        page,
      }) => {
        // Where both answers lie over the briefing's Start
        await page.setViewportSize({ width: 360, height: 760 });
        await toQuestion(page, true);
        await doubleTap(page, await overStart(page, answered), gap);
        await expect(question(page)).toBeHidden();
        await page.waitForTimeout(DELIBERATE_MS);
        await expect(screen(page, 'Briefing')).toBeVisible();
        await expect(screen(page, 'Board')).toHaveCount(0);
        // The next press is meant, and needs no second one
        const start = await centreOf(startLine(page));
        await page.touchscreen.tap(start.x, start.y);
        await expect(screen(page, 'Board')).toBeVisible();
      });

  for (const gap of [0, 250])
    test(`on Show me how, ${gap} ms apart, leaves the steps open`, async ({
      page,
    }) => {
      await toQuestion(page, false);
      const line = question(page).getByRole('button', { name: 'Show me how' });
      await doubleTap(page, await centreOf(line), gap);
      await page.waitForTimeout(DELIBERATE_MS);
      await expect(
        page.getByRole('dialog', { name: 'Add to home screen' }),
      ).toBeVisible();
    });

  const nothingStarted = async (page: Page) => {
    await page.waitForTimeout(DELIBERATE_MS);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await expect(screen(page, 'Board')).toHaveCount(0);
  };

  const startWorks = async (page: Page) => {
    const start = await centreOf(startLine(page));
    await page.touchscreen.tap(start.x, start.y);
    await expect(screen(page, 'Board')).toBeVisible();
  };

  for (const gap of [0, 100, 250, 400])
    test(`on the steps’ Close, ${gap} ms apart, starts nothing`, async ({
      page,
    }) => {
      await toQuestion(page, false);
      await choose(page, 'Show me how');
      const steps = page.getByRole('dialog', { name: 'Add to home screen' });
      await expect(steps).toBeVisible();
      await page.waitForTimeout(700);
      await doubleTap(page, await overStart(page, 'Close', steps), gap);
      await expect(steps).toBeHidden();
      await nothingStarted(page);
      await startWorks(page);
    });

  // Around the end of the time the guard lasts, where a press is still down
  for (const held of [90, 160])
    for (const gap of [350, 400])
      test(`with the finger held ${held} ms, ${gap} ms apart, starts nothing`, async ({
        page,
      }) => {
        await toQuestion(page, false);
        const at = await overStart(page, 'Not now');
        const press = await holder(page);
        const left = await press(at, held);
        await after(page, left, gap);
        await press(at, held);
        await nothingStarted(page);
        await startWorks(page);
      });

  for (const held of [90, 160])
    test(`a press after the time, held ${held} ms, is a press`, async ({
      page,
    }) => {
      await toQuestion(page, false);
      const at = await overStart(page, 'Not now');
      const press = await holder(page);
      const left = await press(at, held);
      await after(page, left, DELIBERATE_MS);
      await press(at, held);
      await expect(screen(page, 'Board')).toBeVisible();
    });

  // No click comes of either
  for (const [how, held, end] of [
    ['cancelled', 90, 'touchCancel'],
    ['held long', 900, 'touchEnd'],
  ] as const)
    test(`leaves nothing behind after a second press is ${how}`, async ({
      page,
    }) => {
      await toQuestion(page, false);
      const at = await overStart(page, 'Not now');
      const press = await holder(page);
      const left = await press(at, 0);
      await after(page, left, 100);
      await press(at, held, end);
      await nothingStarted(page);
      await startWorks(page);
    });
});

test.describe('the second half of a double tap on the way in', () => {
  test('does not answer the question', async ({ page }) => {
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    // Pressed from inside the page, as no press from here is sure to be soon enough
    await page.evaluate(() => {
      new MutationObserver((_, observer) => {
        const no = [
          ...document.querySelectorAll('[role=alertdialog] button'),
        ].find(button => button.textContent?.includes('Not now'));
        if (!no) return;
        observer.disconnect();
        setTimeout(() => {
          (no as HTMLButtonElement).click();
          Object.assign(window, { __pressed: true });
        }, 50);
      }).observe(document.body, { childList: true, subtree: true });
    });
    await onward(page);
    await page.waitForFunction(() => '__pressed' in window);
    await page.waitForTimeout(DELIBERATE_MS);
    await expect(question(page)).toBeVisible();
    await answer(page, 'Not now');
  });
});

test.describe('in a browser inside another app', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.30.1600',
  });

  test('asks nothing', async ({ page }) => {
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    await onward(page);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await expect(question(page)).toHaveCount(0);
  });
});

test.describe('asking to install it, after Day One', () => {
  test('asks on the way on from the result, and only once', async ({
    page,
  }) => {
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    await expect(question(page)).toHaveCount(0);
    await onward(page);
    await expect(question(page)).toContainText('Options');
    await answer(page, 'Not now');
    await expect(screen(page, 'Briefing')).toBeVisible();
    await solveAnew(page);
  });

  test(
    'takes Escape for an answer',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await openWith(page, saveWith(allPlaced));
      await solve(page);
      await choose(page, 'Back to incidents');
      await expect(question(page)).toBeVisible();
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
      await expect(question(page)).toBeHidden();
      await expect(screen(page, 'Incidents')).toBeVisible();
      await solveAnew(page);
    },
  );

  test('does not come back after a reload with no answer', async ({ page }) => {
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    await onward(page);
    await expect(question(page)).toBeVisible();
    await solveAnew(page);
  });

  test('asks the browser to install on a yes', async ({ page }, {
    project,
  }) => {
    const yes = onPhone(project.name)
      ? 'Add to home screen'
      : 'Install as an app';
    await openWith(page, saveWith(allPlaced));
    expect(await offerInstall(page), 'no banner of the browser').toBe(true);
    await solve(page);
    await onward(page);
    await answer(page, yes);
    expect(await prompted(page)).toEqual([true]);
    await expect(page.getByRole('dialog', { name: yes })).toHaveCount(0);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await solveAnew(page);
  });

  test('shows the steps on a yes where the browser cannot be asked', async ({
    page,
  }, { project }) => {
    const name = onPhone(project.name)
      ? 'Add to home screen'
      : 'Install as an app';
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    await onward(page);
    await answer(page, 'Show me how');
    const steps = page.getByRole('dialog', { name });
    await expect(steps).toContainText('browser');
    await page.waitForTimeout(DELIBERATE_MS);
    await steps.getByRole('button', { name: 'Close' }).click();
    await expect(steps).toBeHidden();
    await expect(screen(page, 'Briefing')).toBeVisible();
    await solveAnew(page);
  });

  test('not after skipping Day One', async ({ page }) => {
    await openWith(page, saveWith(startDayOne));
    await choose(page, 'Continue');
    await chooseMore(page, 'Skip Day One');
    await choose(page, 'Skip it');
    await expect(screen(page, 'Briefing')).toBeVisible();
    await expect(question(page)).toHaveCount(0);
  });

  test('not once installed', async ({ page }) => {
    await asInstalled(page);
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    await onward(page);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await expect(question(page)).toHaveCount(0);
  });

  test('not a player who had finished Day One before there was a question', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(allPlaced, save =>
        allPlaced(resolveIncident(save, 'INC-000')!.save),
      ),
    );
    await solve(page);
    await onward(page);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await expect(question(page)).toHaveCount(0);
  });

  test('leaves an older save as it was', async ({ page }) => {
    const before = saveWith(
      allPlaced,
      save => resolveIncident(save, 'INC-000')!.save,
    );
    await openWith(page, { ...before, version: 6 } as unknown as Save);
    await choose(page, 'Continue');
    await expect(screen(page, 'Briefing')).toContainText('The Missing Yoghurt');
    await expect(question(page)).toHaveCount(0);
    expect((await storedSave(page)).incidents['INC-000']?.best).not.toBeNull();
  });

  test('installs from the options the same way', async ({ page }, {
    project,
  }) => {
    const name = onPhone(project.name)
      ? 'Add to home screen'
      : 'Install as an app';
    await open(page);
    await offerInstall(page);
    await choose(page, 'Options');
    await choose(page, name);
    expect(await prompted(page)).toEqual([true]);
    await expect(page.getByRole('dialog', { name })).toHaveCount(0);
  });
});

test.describe('asking on an iPhone', { tag: '@phone-only' }, () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  });

  test('says before the answer that progress does not come along', async ({
    page,
  }) => {
    await openWith(page, saveWith(allPlaced));
    await solve(page);
    await onward(page);
    await expect(question(page)).toContainText(
      'What you played here stays here',
    );
    await expect(
      question(page).getByRole('button', { name: 'Show me how' }),
    ).toBeVisible();
  });
});
