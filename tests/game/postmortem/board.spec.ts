import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard, startIncident } from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import {
  choose,
  dayOne,
  expect,
  openWith,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
} from './game';

const incident = dayOne();
const [first] = incident.cast;

const placed = (save: Save) =>
  keepBoard(
    startIncident(save, 'INC-000'),
    'INC-000',
    act(emptyBoard(), { kind: 'place', member: first!.id, position: [1, 1] }),
  );

const pause = (page: Parameters<typeof choose>[0]) =>
  screen(page, 'Board')
    .getByRole('button', { name: /^Pause/ })
    .click();

test.describe('the board', () => {
  test('Continue resumes the board in progress from the save', async ({
    page,
  }) => {
    await openWith(page, saveWith(placed));
    await choose(page, 'Continue');
    const board = screen(page, 'Board');
    await expect(board).toBeVisible();
    const cell = `${incident.board.rowNames[0]}, ${incident.board.columnNames[0]}`;
    await expect(board.getByRole('list', { name: 'Cast' })).toContainText(cell);
  });

  test('pauses, and restarting asks first and clears the board', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await openWith(page, saveWith(placed));
    await choose(page, 'Continue');
    await pause(page);
    const paused = page.getByRole('dialog', { name: 'Paused' });
    await expect(paused).toBeVisible();
    await expect.poll(events).toContainEqual({ type: 'screen', name: 'pause' });

    await choose(page, 'Restart incident');
    const ask = page.getByRole('alertdialog', {
      name: 'Restart the incident?',
    });
    await ask.getByRole('button', { name: 'Restart', exact: true }).click();
    await expect(paused).toBeHidden();
    const save = await storedSave(page);
    expect(save.incidents['INC-000']?.current?.board.placements).toEqual({});
  });

  test('leaves for the incident list, keeping the board', async ({ page }) => {
    await openWith(page, saveWith(placed));
    await choose(page, 'Continue');
    await pause(page);
    await choose(page, 'Leave');
    await expect(screen(page, 'Incidents')).toBeVisible();
    const save = await storedSave(page);
    expect(
      Object.keys(save.incidents['INC-000']?.current?.board.placements ?? {}),
    ).toEqual([first!.id]);
  });

  test('skips Day One from the pause', async ({ page }) => {
    const events = await recordEvents(page);
    await openWith(page, saveWith(placed));
    await choose(page, 'Continue');
    await pause(page);
    await choose(page, 'Skip Day One');
    await page
      .getByRole('alertdialog', { name: 'Skip Day One?' })
      .getByRole('button', { name: 'Skip it' })
      .click();
    // INC-001's briefing once its file ships, the list until then
    await expect(
      page.getByRole('region', { name: /^Postmortem, (Briefing|Incidents)$/ }),
    ).toBeVisible();
    await expect.poll(events).toContainEqual({ type: 'onboarding:skip' });
    const save = await storedSave(page);
    expect(save.onboarding.skipped).toBe(true);
    expect(save.incidents['INC-000']?.current).toBeNull();
  });

  test('the hidden clock stops while paused', async ({ page }) => {
    await openWith(page, saveWith(placed));
    await page.clock.install();
    await choose(page, 'Continue');
    await page.clock.runFor(5000);
    await pause(page);
    const before =
      (await storedSave(page)).incidents['INC-000']?.current?.timeMs ?? 0;
    expect(before).toBeGreaterThanOrEqual(5000);
    await page.clock.runFor(60_000);
    await choose(page, 'Leave');
    const after =
      (await storedSave(page)).incidents['INC-000']?.current?.timeMs ?? 0;
    expect(after).toBe(before);
  });
});
