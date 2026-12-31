import type { Page } from '@playwright/test';
import {
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import {
  choose,
  dayOne,
  expect,
  open,
  openWith,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
} from './game';

/** Longer than a second tap comes after the first (`SECOND_TAP_MS`) */
const DELIBERATE_MS = 600;

const skip = (page: Page) =>
  screen(page, 'Briefing').getByRole('button', { name: 'Skip Day One' });

test.describe('the briefing', () => {
  test('tells the incident, asks its question and names the suspects', async ({
    page,
  }) => {
    const incident = dayOne();
    await open(page);
    await choose(page, 'Start');
    const briefing = screen(page, 'Briefing');
    await expect(
      briefing.getByRole('heading', { name: incident.title }),
    ).toBeVisible();
    await expect(briefing).toContainText(incident.intro);
    const suspects = briefing.getByRole('list', { name: 'Suspects' });
    for (const suspect of incident.suspects)
      await expect(suspects).toContainText(suspect.name, { ignoreCase: true });
    await expect(
      suspects.getByRole('listitem').filter({ hasText: 'Uwe' }),
    ).toContainText('IT');
    await expect(briefing).toContainText('Who was alone with the laptop?');
  });

  test('has the target’s name in brass on its picture, large enough to read on every phone', async ({
    page,
  }, { project }) => {
    await openWith(page, saveWith(skipOnboarding));
    await choose(page, 'Incidents');
    await choose(page, /^INC-001 /);
    const briefing = screen(page, 'Briefing');
    const plate = briefing.locator('[data-slot=nameplate]').first();
    await expect(plate).toHaveText('Yoghurt');
    await expect(plate).toHaveAttribute('aria-hidden', 'true');
    const sizes =
      project.name === 'phone'
        ? [
            [412, 839],
            [390, 664],
            [375, 553],
            [360, 640],
          ]
        : [
            [1280, 800],
            [776, 500],
          ];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width: width!, height: height! });
      // The page glides to its new size
      await expect(async () => {
        const letters = await plate
          .locator('> span')
          .evaluate(e => parseFloat(getComputedStyle(e).fontSize));
        expect(letters, `${width} by ${height}`).toBeGreaterThan(10.5);
        const face = (await briefing
          .locator('[data-slot=portrait]')
          .first()
          .boundingBox())!;
        const own = (await plate.locator('> span').boundingBox())!;
        expect(own.x).toBeGreaterThanOrEqual(face.x - 0.5);
        expect(own.x + own.width).toBeLessThanOrEqual(
          face.x + face.width + 0.5,
        );
        const edge = face.y + face.height;
        expect(own.y).toBeLessThan(edge);
        expect(own.y + own.height).toBeGreaterThan(edge);
      }).toPass();
    }
  });

  test('has each suspect’s name and job on a plate, whole, and reads both out in full', async ({
    page,
  }, { project }) => {
    await openWith(page, saveWith(skipOnboarding));
    await choose(page, 'Incidents');
    await choose(page, /^INC-001 /);
    const suspects = screen(page, 'Briefing').getByRole('list', {
      name: 'Suspects',
    });
    const plates = suspects.locator('[data-slot=nameplate]');
    const phone = project.name === 'phone';
    for (const [width, height, dog] of phone
      ? ([
          [412, 839, 'Dog'],
          [390, 844, 'Dog'],
          [360, 640, 'Dog'],
          [375, 553, ''],
          [320, 568, ''],
        ] as const)
      : ([
          [1280, 800, 'Office dog'],
          [776, 500, 'Dog'],
        ] as const)) {
      await page.setViewportSize({ width, height });
      // The page glides to its new size
      await expect(async () => {
        expect(await plates.allTextContents()).toEqual(
          dog
            ? ['JoPM', 'NadiaPM', 'BoDev', 'WalterBoss', `Leni${dog}`]
            : ['Jo', 'Nadia', 'Bo', 'Walter', 'Leni'],
        );
        const spare = await plates.evaluateAll(all =>
          all.map(plate => {
            const box = plate.firstElementChild!.getBoundingClientRect();
            const texts = document.createTreeWalker(plate, 4);
            const range = document.createRange();
            let least = Infinity;
            while (texts.nextNode()) {
              range.selectNodeContents(texts.currentNode);
              const { left, right } = range.getBoundingClientRect();
              least = Math.min(least, left - box.left, box.right - right);
            }
            return least;
          }),
        );
        expect(Math.min(...spare), `${width} by ${height}`).toBeGreaterThan(0);
        await expect(
          screen(page, 'Briefing').getByRole('button', { name: 'Start' }),
        ).toBeInViewport({ ratio: 0.99 });
      }).toPass();
      await expect(suspects).toMatchAriaSnapshot(`
        - list "Suspects":
          - listitem: Jo, PM
          - listitem: Nadia, PM
          - listitem: Bo, Dev
          - listitem: Walter, Boss
          - listitem: Leni, Office dog
      `);
    }
  });

  test('starts the incident on a fresh board and says so', async ({ page }) => {
    const events = await recordEvents(page);
    await open(page);
    await choose(page, 'Start');
    await choose(page, 'Start');
    await expect(screen(page, 'Board')).toBeVisible();
    await expect.poll(events).toContainEqual({
      type: 'incident:start',
      incident: 'INC-000',
      severity: 'onboarding',
      replay: false,
    });
    const save = await storedSave(page);
    expect(save.last).toBe('INC-000');
    expect(save.incidents['INC-000']?.current).not.toBeNull();
  });

  test('shows its whole menu in a low window, with a board in progress', async ({
    page,
  }, { project }) => {
    if (project.name !== 'phone')
      await page.setViewportSize({ width: 800, height: 560 });
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    for (const name of ['Continue', 'Start over', 'Back to incidents'])
      await expect(
        screen(page, 'Briefing').getByRole('button', { name }),
      ).toBeInViewport({ ratio: 0.99 });
  });

  test(
    'shows its menu without scrolling on a phone as before the nameplates',
    { tag: '@phone-only' },
    async ({ page }) => {
      for (const [id, width, height] of [
        ['INC-023', 360, 640],
        ['INC-003', 375, 620],
      ] as const) {
        await page.setViewportSize({ width, height });
        await openWith(
          page,
          saveWith(
            skipOnboarding,
            save => startIncident(save, 'INC-001'),
            save => resolveIncident(save, 'INC-001')!.save,
            save => startIncident(save, id),
          ),
        );
        await choose(page, 'Incidents');
        await choose(page, new RegExp(`^${id} `));
        const menu = screen(page, 'Briefing')
          .getByRole('list')
          .filter({ hasText: 'Continue' });
        await expect
          .poll(
            () => menu.evaluate(list => list.scrollHeight - list.clientHeight),
            { message: `${id} at ${width} by ${height}`, timeout: 3000 },
          )
          .toBe(0);
      }
    },
  );

  test('asks before a fresh start replaces the board in progress', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    await choose(page, 'Start over');
    const ask = page.getByRole('alertdialog', { name: 'Start over?' });
    await expect(ask).toBeVisible();
    await ask.getByRole('button', { name: 'Keep the board' }).click();
    await expect(ask).toBeHidden();
    await choose(page, 'Continue');
    await expect(screen(page, 'Board')).toBeVisible();
  });
});

test.describe('the ghost in Day One’s briefing', () => {
  test('takes a new player past Day One without its board', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await open(page);
    await choose(page, 'Start');
    await expect(screen(page, 'Briefing')).toContainText('Want to skip it?');
    await page.waitForTimeout(DELIBERATE_MS);
    await choose(page, 'Skip Day One');
    await expect(
      screen(page, 'Briefing').getByRole('heading', {
        name: 'The Missing Yoghurt',
      }),
    ).toBeVisible();
    await expect(skip(page)).toHaveCount(0);
    const save = await storedSave(page);
    expect(save.onboarding.skipped).toBe(true);
    expect(save.incidents['INC-000']?.current ?? null).toBeNull();
    const sent = await events();
    expect(sent).toContainEqual({ type: 'onboarding:skip' });
    expect(sent).not.toContainEqual({ type: 'screen', name: 'board' });
  });

  const offered = async (page: Page) => {
    await open(page);
    await choose(page, 'Start');
    await expect(skip(page)).toBeVisible();
  };

  test(
    'leaves Start as the first choice, and Escape as the way back',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await offered(page);
      await expect(
        screen(page, 'Briefing').getByRole('button', { name: 'Start' }),
      ).toHaveAttribute('aria-current', 'true');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(skip(page)).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(screen(page, 'Incidents')).toBeVisible();
      expect((await storedSave(page)).onboarding.skipped).toBe(false);
      await choose(page, /^INC-000 Day One/);
      await choose(page, 'Start');
      await expect(screen(page, 'Board')).toBeVisible();
    },
  );

  test('reads its question to a screen reader', async ({ page }) => {
    await offered(page);
    const asks = 'On Day One I show you how to play. Want to skip it?';
    await expect(
      page.locator('[aria-live=polite]', { hasText: asks }),
    ).toHaveCount(1);
    await expect(
      page.getByRole('list', { name: asks }).getByRole('button'),
    ).toHaveAccessibleName('Skip Day One');
  });

  test(
    'takes no second tap for an answer, on the way in or out',
    { tag: '@phone-only' },
    async ({ page }) => {
      await open(page);
      await page.clock.install();
      await page.clock.pauseAt(new Date(Date.now() + 60_000));
      await choose(page, 'Start');
      await skip(page).tap();
      await expect(
        screen(page, 'Briefing').getByRole('heading', { name: 'Day One' }),
      ).toBeVisible();
      await page.clock.runFor(DELIBERATE_MS);
      await page.clock.resume();
      // Start of the next briefing is where a second tap could land
      const { x, y } = (await skip(page).boundingBox())!;
      await page.touchscreen.tap(x + 20, y + 20);
      const next = await screen(page, 'Briefing')
        .getByRole('button', { name: 'Start' })
        .boundingBox();
      await page.touchscreen.tap(next!.x + 40, next!.y + 20);
      await expect(
        screen(page, 'Briefing').getByRole('heading', {
          name: 'The Missing Yoghurt',
        }),
      ).toBeVisible();
      await page.waitForTimeout(DELIBERATE_MS);
      await expect(screen(page, 'Board')).toHaveCount(0);
    },
  );

  test('still asks with Day One half done', async ({ page }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    await expect(skip(page)).toBeVisible();
    await page.waitForTimeout(DELIBERATE_MS);
    await choose(page, 'Skip Day One');
    await expect(screen(page, 'Briefing')).toContainText('The Missing Yoghurt');
    expect(
      (await storedSave(page)).incidents['INC-000']?.current ?? null,
    ).toBeNull();
  });

  for (const [when, step] of [
    ['skipped', skipOnboarding],
    [
      'solved',
      (save: Save) =>
        resolveIncident(startIncident(save, 'INC-000'), 'INC-000')!.save,
    ],
  ] as const)
    test(`no longer asks once Day One is ${when}`, async ({ page }) => {
      await openWith(page, saveWith(step));
      await choose(page, 'Incidents');
      const all = page.getByRole('tab', { name: /^All/ });
      if (when === 'solved') await all.click();
      await choose(page, /^INC-000 Day One/);
      await expect(screen(page, 'Briefing')).toContainText('Day One');
      await expect(skip(page)).toHaveCount(0);
    });

  test.describe('with motion', { tag: '@phone-only' }, () => {
    test.use({ reducedMotion: 'no-preference' });

    test('can be tapped after the window got lower', async ({ page }) => {
      await offered(page);
      await page.waitForTimeout(DELIBERATE_MS);
      await page.setViewportSize({ width: 412, height: 500 });
      // The bar glides up over what was above it
      await page.waitForTimeout(400);
      await skip(page).tap({ timeout: 5000 });
      await expect(screen(page, 'Briefing')).toContainText(
        'The Missing Yoghurt',
      );
    });
  });

  for (const half of [false, true])
    test(
      `can be tapped on every phone${half ? ', half done' : ''}`,
      { tag: '@phone-only' },
      async ({ page }) => {
        test.slow();
        await openWith(
          page,
          saveWith(save => (half ? startIncident(save, 'INC-000') : save)),
        );
        await choose(page, 'Incidents');
        await choose(page, /^INC-000 Day One/);
        await expect(skip(page)).toBeVisible();
        const hidden: string[] = [];
        for (const width of [320, 344, 360, 375, 390, 412, 430])
          for (const height of [
            480, 512, 520, 568, 616, 624, 640, 664, 720, 900,
          ]) {
            await page.setViewportSize({ width, height });
            await expect
              .poll(() =>
                screen(page, 'Briefing').evaluate(
                  (stage, size) => {
                    // The stage rounds to its own pixels
                    const { width, height } = stage.getBoundingClientRect();
                    return Math.max(
                      Math.abs(width - size.width),
                      Math.abs(height - size.height),
                    );
                  },
                  { width, height },
                ),
              )
              .toBeLessThan(3);
            await skip(page).scrollIntoViewIfNeeded();
            const isHit = await skip(page).evaluate(async line => {
              await new Promise(done =>
                requestAnimationFrame(() => requestAnimationFrame(done)),
              );
              const { left, top, width, height } = line.getBoundingClientRect();
              return line.contains(
                document.elementFromPoint(left + width / 2, top + height / 2),
              );
            });
            if (!isHit) hidden.push(`${width}x${height}`);
          }
        expect(hidden).toEqual([]);
      },
    );

  for (const [width, height] of [
    [412, 839],
    [390, 664],
    [360, 640],
    [375, 553],
    [320, 568],
    [1280, 800],
    [960, 540],
  ] as const)
    for (const half of [false, true])
      test(
        `covers nothing at ${width} by ${height}${half ? ', half done' : ''}`,
        { tag: width < height ? '@phone-only' : '@desktop-only' },
        async ({ page }) => {
          await page.setViewportSize({ width, height });
          await openWith(
            page,
            saveWith(save => (half ? startIncident(save, 'INC-000') : save)),
          );
          await choose(page, 'Incidents');
          await choose(page, /^INC-000 Day One/);
          await expect(skip(page)).toBeVisible();
          const covered = await screen(page, 'Briefing').evaluate(stage => {
            const offer = [
              ...stage.querySelectorAll(
                '[data-slot=ghost], [data-slot=speech-bubble]',
              ),
            ];
            const boxes = offer.map(part => part.getBoundingClientRect());
            const hits = (box: DOMRect) =>
              boxes.some(
                ({ left, right, top, bottom }) =>
                  box.left < right &&
                  left < box.right &&
                  box.top < bottom &&
                  top < box.bottom,
              );
            const words = document.createTreeWalker(
              stage,
              NodeFilter.SHOW_TEXT,
            );
            const under: string[] = [];
            while (words.nextNode()) {
              const text = words.currentNode;
              const parent = text.parentElement!;
              if (offer.some(part => part.contains(text))) continue;
              if (parent.clientWidth === 1) continue;
              const range = document.createRange();
              range.selectNodeContents(text);
              if ([...range.getClientRects()].some(hits))
                under.push(text.nodeValue!);
            }
            for (const part of stage.querySelectorAll(
              '[data-slot=portrait], [data-slot=controls]',
            ))
              if (hits(part.getBoundingClientRect()))
                under.push(part.getAttribute('data-slot')!);
            return under;
          });
          expect(covered).toEqual([]);
        },
      );
});
