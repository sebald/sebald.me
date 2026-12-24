import type { Page } from '@playwright/test';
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
  choose,
  expect,
  nameCulprit,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  test,
} from './game';

const incidents = INCIDENT_FILES.map((file): Incident => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
});

/** Not the list's last one: whichever is left completes it */
const LAST = incidents.find(({ id }) => id === 'INC-002')!;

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

/** By its last line; on a phone with few rows only the bar has the way out */
const leaveResult = (page: Page) =>
  press(
    page,
    screen(page, 'Result')
      .getByRole('button', { name: /^(Incidents|Back \(Esc\))$/ })
      .last(),
  );

const fridge = (page: Page) => screen(page, 'All quiet');

const closeIt = (page: Page) =>
  press(page, fridge(page).getByRole('button', { name: 'Close the fridge' }));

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

  test('is no line of the list while one is open', async ({ page }) => {
    await openWith(page, saveWith(skipOnboarding, ...others));
    await choose(page, 'Incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Check the fridge' }),
    ).toHaveCount(0);
  });

  test('opens and closes by keys, one press each', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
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
  });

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
});
