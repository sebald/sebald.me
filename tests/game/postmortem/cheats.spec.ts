import type { Page } from '@playwright/test';
import { CHEAT_CODE } from '@sebald/postmortem/lib/cheats';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard, startIncident } from '@sebald/postmortem/lib/progress';

import { BUILT } from '../server';
import {
  atRest,
  cell,
  choose,
  dayOne,
  expect,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
  touching,
} from './game';

const incident = dayOne();

const started = saveWith(save => startIncident(save, 'INC-000'));

const solved = saveWith(save =>
  keepBoard(
    startIncident(save, 'INC-000'),
    'INC-000',
    [...incident.solution]
      .map(([member, position]): Action => ({
        kind: 'place',
        member,
        position,
      }))
      .reduce(act, emptyBoard()),
  ),
);

const onBoard = async (page: Page, save: typeof started) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

/**
 * The cheat as a developer reaches it: the code typed on the desktop, the
 * incident's title held on the phone (Chrome's own touch events, which
 * Playwright's tap cannot hold)
 */
const peek = async (page: Page) => {
  if (!(await touching(page))) return page.keyboard.type(CHEAT_CODE);
  const title = screen(page, 'Board').getByRole('heading', {
    name: new RegExp(incident.title),
  });
  await atRest(page);
  const box = (await title.boundingBox())!;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [point],
  });
  await page.waitForTimeout(2500);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  // The touch has ended in the page before the next one starts
  await page.evaluate(
    () => new Promise(done => requestAnimationFrame(() => done(null))),
  );
  await cdp.detach();
};

const solutionShown = (page: Page) =>
  screen(page, 'Board').getByRole('gridcell', { name: /, solution: / });

test.describe('the cheat, where the host allows it (the dev server)', () => {
  test.skip(BUILT, 'a production build has no cheats');

  test('shows each person faded where the solution puts them, and hides them again', async ({
    page,
  }) => {
    await onBoard(page, started);
    await expect(solutionShown(page)).toHaveCount(0);
    await peek(page);
    await expect(
      page.locator('[aria-live]').filter({ hasText: 'Solution shown' }),
    ).toHaveCount(1);
    await expect(solutionShown(page)).toHaveCount(incident.solution.size);
    for (const [id, position] of incident.solution) {
      const member = incident.cast.find(m => m.id === id)!;
      await expect(cell(page, incident, position)).toHaveAccessibleName(
        new RegExp(`, solution: ${member.name}$`),
      );
    }
    await expect(screen(page, 'Board').getByRole('dialog')).toHaveCount(0);
    await expect(
      screen(page, 'Board').getByRole('button', { name: /Notes$/ }),
    ).toHaveAttribute('aria-pressed', 'false');
    await peek(page);
    await expect(solutionShown(page)).toHaveCount(0);
  });

  test('a board solved with the solution shown is not saved or tracked', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, solved);
    await peek(page);
    await expect(solutionShown(page)).toHaveCount(incident.solution.size);
    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /File postmortem$/ }),
    );
    await choose(page, 'IT');
    await expect(screen(page, 'Result')).toBeVisible();
    await expect(screen(page, 'Result')).toContainText(
      'Solution shown: not saved.',
    );
    await expect(
      screen(page, 'Result').getByRole('button', { name: /^Next/ }),
    ).toHaveCount(0);
    await expect(
      screen(page, 'Result').getByRole('button', { name: 'Incidents' }),
    ).toBeVisible();
    const save = await storedSave(page);
    expect(save.incidents['INC-000']?.best ?? null).toBeNull();
    expect(save.incidents['INC-000']?.current).not.toBeNull();
    const types = (await events()).map(event => event.type);
    expect(types).not.toContain('incident:resolve');
    expect(types).not.toContain('onboarding:finish');
    expect(types.filter(type => type === 'screen').length).toBe(2);
  });
});

test.describe('the cheat in a production build', () => {
  test.skip(!BUILT, 'the dev server has cheats');

  test('the code does nothing', async ({ page }) => {
    await onBoard(page, started);
    await peek(page);
    await expect(
      page.locator('[aria-live]').filter({ hasText: 'Solution shown' }),
    ).toHaveCount(0);
    await expect(solutionShown(page)).toHaveCount(0);
  });
});
