import type { Page, Route } from '@playwright/test';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  LATE,
  LATE_MS,
  callToPlay,
  choose,
  expect,
  nameCulprit,
  openWith,
  press,
  recordEvents,
  saveWith,
  pressTryAgain,
  screen,
  storedSave,
  test,
  tryAgain,
} from './game';

const incidents = INCIDENT_FILES.map((file): Incident => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
});

/** Not the list's last one: whichever is left completes it */
const LAST = incidents.find(({ id }) => id === 'INC-005')!;

const resolved =
  ({ id }: Incident) =>
  (save: Save): Save =>
    resolveIncident(startIncident(save, id, true), id)!.save;

/** Everyone placed as it was: only the culprit is left to name */
const fullBoard = (save: Save): Save =>
  keepBoard(
    startIncident(save, LAST.id, true),
    LAST.id,
    [...LAST.solution]
      .map(([member, position]): Action => ({
        kind: 'place',
        member,
        position,
      }))
      .reduce(act, emptyBoard()),
  );

const others = incidents.filter(incident => incident !== LAST).map(resolved);
const complete = saveWith(skipOnboarding, ...others, resolved(LAST));

const toResult = async (page: Page) => {
  await choose(page, 'Continue');
  const culprit = LAST.cast.find(({ id }) => id === LAST.culprit)!;
  await nameCulprit(page, culprit.name);
  await expect(screen(page, 'Result')).toBeVisible();
};

const leaveResult = (page: Page) =>
  press(
    page,
    screen(page, 'Result').getByRole('button', { name: 'Back to incidents' }),
  );

const fridge = (page: Page) => screen(page, 'All quiet');

const closeIt = (page: Page) =>
  press(
    page,
    fridge(page).getByRole('button', { name: /to close the fridge$/ }),
  );

test.describe('the closing screen', () => {
  test('is the first line on the result of the incident that completes the list, and leads to the list', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await openWith(page, saveWith(skipOnboarding, ...others, fullBoard));
    await toResult(page);
    await expect(
      screen(page, 'Result').getByRole('button', { name: /^Next:/ }),
    ).toHaveCount(0);
    await choose(page, 'Check the fridge');
    await expect(
      fridge(page).getByRole('heading', { name: 'All quiet' }),
    ).toBeVisible();
    const close = fridge(page).getByRole('button');
    await expect(close).toHaveCount(1);
    await expect(close).toBeFocused();
    await expect(close).toHaveAccessibleDescription(
      /^Every incident is resolved\. I checked the fridge\..*It’s safer\.$/,
    );
    await expect
      .poll(events)
      .toContainEqual(
        expect.objectContaining({ type: 'screen', name: 'closing' }),
      );
    await closeIt(page);
    await expect(screen(page, 'Incidents')).toBeVisible();
  });

  test('never comes by itself: Incidents leads to the list', async ({
    page,
  }) => {
    await openWith(page, saveWith(skipOnboarding, ...others, fullBoard));
    await toResult(page);
    await leaveResult(page);
    await expect(screen(page, 'Incidents')).toBeVisible();
  });

  test('is no line on the result of an incident resolved again', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(skipOnboarding, ...others, resolved(LAST), fullBoard),
    );
    await toResult(page);
    await expect(
      page.getByRole('button', { name: 'Check the fridge' }),
    ).toHaveCount(0);
    await leaveResult(page);
    await expect(screen(page, 'Incidents')).toBeVisible();
  });

  test('can be opened from the list ever after, on every tab', async ({
    page,
  }) => {
    await openWith(page, complete);
    await choose(page, 'Incidents');
    for (const tab of ['Resolved', 'Open']) {
      await screen(page, 'Incidents').getByRole('tab', { name: tab }).click();
      await choose(page, 'Check the fridge');
      await expect(fridge(page)).toBeVisible();
      await closeIt(page);
      await expect(screen(page, 'Incidents')).toBeVisible();
    }
  });

  test('its ghost floats over nothing and out of nothing', async ({ page }, {
    project,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openWith(page, complete);
    await choose(page, 'Incidents');
    await choose(page, 'Check the fridge');
    const ghost = fridge(page).locator('[data-slot=ghost] > *');
    for (const size of project.name === 'phone'
      ? [
          { width: 320, height: 568 },
          { width: 390, height: 844 },
        ]
      : [{ width: 1280, height: 800 }]) {
      await page.setViewportSize(size);
      await expect(ghost).toBeInViewport({ ratio: 1 });
      const met = await ghost.evaluate(el => {
        const [float] = el.getAnimations();
        float!.pause();
        const around = [
          ...document.querySelectorAll(
            '[data-slot=speech-bubble], [data-stage] button, [data-stage] h1, [data-stage] h2',
          ),
        ].filter(each => each.getClientRects().length);
        // Its highest, its lowest and its own place
        const met = [600, 1800, 0].flatMap(time => {
          float!.currentTime = time;
          const own = el.getBoundingClientRect();
          const inside =
            own.left >= 0 &&
            own.top >= 0 &&
            own.right <= innerWidth &&
            own.bottom <= innerHeight;
          return [
            ...(inside ? [] : ['the edge']),
            ...around
              .filter(each => {
                const box = each.getBoundingClientRect();
                return (
                  own.left < box.right &&
                  own.right > box.left &&
                  own.top < box.bottom &&
                  own.bottom > box.top
                );
              })
              .map(each => each.textContent),
          ];
        });
        float!.play();
        return { met, around: around.length };
      });
      expect(met.met, `${size.width}`).toEqual([]);
      expect(met.around).toBeGreaterThanOrEqual(3);
    }
  });

  test('is no line of the list while one is open', async ({ page }) => {
    await openWith(page, saveWith(skipOnboarding, ...others));
    await choose(page, 'Incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Check the fridge' }),
    ).toHaveCount(0);
  });

  test(
    'opens and closes by keys, one press each',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await openWith(page, saveWith(skipOnboarding, ...others, fullBoard));
      await toResult(page);
      const line = screen(page, 'Result').getByRole('button', {
        name: 'Check the fridge',
      });
      await expect(line).toHaveAttribute('aria-current', 'true');
      await page.keyboard.press('Enter');
      await expect(fridge(page).getByRole('button')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(screen(page, 'Incidents')).toBeVisible();
      await choose(page, 'Check the fridge');
      await expect(fridge(page)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(screen(page, 'Incidents')).toBeVisible();
    },
  );

  test(
    'closes by its own keys only, and not by the press that opened it',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await openWith(page, complete);
      await choose(page, 'Incidents');
      const line = screen(page, 'Incidents').getByRole('button', {
        name: 'Check the fridge',
      });
      await line.focus();
      // Held: the second is the first one's repeat
      await page.keyboard.down('Enter');
      await expect(fridge(page).getByRole('button')).toBeFocused();
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      for (const key of ['a', 'ArrowDown', 'Tab'])
        await page.keyboard.press(key);
      await fridge(page).click({ position: { x: 40, y: 40 } });
      await expect(fridge(page)).toBeVisible();
      // The press on the picture took the focus away
      for (const key of ['Enter', 'Space']) {
        await page.keyboard.press(key);
        await expect(screen(page, 'Incidents')).toBeVisible();
        await choose(page, 'Check the fridge');
        await expect(fridge(page).getByRole('button')).toBeFocused();
      }
    },
  );

  test('gives way to the list where it does not load', async ({
    page,
    errors,
  }) => {
    await openWith(page, complete);
    await choose(page, 'Incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await page.route(/\.js(\?|$)/, route => route.abort());
    await choose(page, 'Check the fridge');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await page.unroute(/\.js(\?|$)/);
    await choose(page, 'Check the fridge');
    await expect(fridge(page)).toBeVisible();
    // The browser reports the request itself, which is meant to fail
    errors.length = 0;
  });

  test.describe('that never answers', () => {
    const JS = /\.js(\?|$)/;

    const openHeld = async (page: Page) => {
      const held: Route[] = [];
      await page.clock.install();
      await openWith(page, complete);
      await choose(page, 'Incidents');
      await expect(screen(page, 'Incidents')).toBeVisible();
      await page.route(JS, route => void held.push(route));
      await choose(page, 'Check the fridge');
      await expect(screen(page, 'Loading')).toBeVisible();
      await expect.poll(() => held.length).toBeGreaterThan(0);
      await expect(tryAgain(page)).toHaveCount(0);
      await page.clock.fastForward(LATE_MS);
      return async () => {
        await page.unroute(JS);
        await Promise.all(held.map(route => route.continue()));
      };
    };

    test('says so and can be tried again, with the save as it was', async ({
      page,
    }) => {
      await openHeld(page);
      await expect(screen(page, 'Loading')).toContainText(LATE);
      expect(await storedSave(page)).toEqual(complete);
      await page.unroute(JS);
      await pressTryAgain(page);
      await callToPlay(page).click();
      await choose(page, 'Incidents');
      await choose(page, 'Check the fridge');
      await expect(fridge(page)).toBeVisible();
    });

    test('opens all the same when the answer comes late', async ({ page }) => {
      const release = await openHeld(page);
      await expect(tryAgain(page)).toBeVisible();
      await release();
      await expect(fridge(page)).toBeVisible();
    });
  });
});
