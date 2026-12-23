import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { hint, stepAction } from '@sebald/postmortem/lib/engine';
import { CastIdSchema, parseIncident } from '@sebald/postmortem/lib/incident';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';
import { showHint } from '@sebald/postmortem/lib/shown-hint';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  castMember,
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
  startDayOne,
} from './game';

const started = (save: Save) => startDayOne(save);

const JO_ON_THE_SOFA: Position = dayOne().solution.get(
  CastIdSchema.parse('jo'),
)!;

const withJoAt = (position: Position) => (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    act(emptyBoard(), {
      kind: 'place',
      member: CastIdSchema.parse('jo'),
      position,
    }),
  );

const onBoard = async (page: Page, save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const ask = (page: Page) =>
  press(
    page,
    screen(page, 'Board')
      .getByRole('group', { name: 'Actions' })
      .getByRole('button', { name: /Hint$/ }),
  );

const ghost = (page: Page) =>
  screen(page, 'Board').getByRole('region', { name: 'Hint' });

const current = async (page: Page) =>
  (await storedSave(page)).incidents['INC-000']?.current;

/** The first hint that takes a fact and then an X, with the board its incident's hints lead to */
const beforeFact = (() => {
  for (const file of INCIDENT_FILES) {
    const parsed = parseIncident(file);
    if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
    const { incident } = parsed;
    let board = emptyBoard();
    for (;;) {
      const found = hint({ incident, board });
      if (found.kind !== 'step') break;
      const { text, next, action } = showHint(incident, board, found);
      if (next && action)
        return { incident, board, fact: text, step: next.text };
      board = act(board, stepAction(found.step));
    }
  }
  throw new Error('No hint takes a fact and then an X');
})();

const { fact, step } = beforeFact;

const atFact = (save: Save) => {
  const { incident, board } = beforeFact;
  return keepBoard(startIncident(save, incident.id, true), incident.id, board);
};

const button = (page: Page, name: RegExp) =>
  ghost(page).getByRole('button', { name });

/** Closes a hint that shows a step: the player's own to make */
const leaveIt = (page: Page) => press(page, button(page, /^I’ll do it myself/));

test.describe('hints', () => {
  test('the ghost shows where someone fits, and the player places them', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(started));
    await ask(page);
    await expect(ghost(page)).toContainText(
      'Jo is still missing. This is the only free sofa.',
    );
    await expect(
      page.locator('[aria-live]').filter({ hasText: / Jo: .+, .+\./ }),
    ).toBeAttached();
    await expect
      .poll(events)
      .toContainEqual(
        expect.objectContaining({ type: 'hint:use', incident: 'INC-000' }),
      );

    await expect(ghost(page).getByRole('button')).toHaveCount(1);
    await leaveIt(page);
    await expect(ghost(page)).toBeHidden();
    expect((await current(page))?.board.placements).toEqual({});
    expect((await current(page))?.hints).toBe(1);

    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, dayOne(), JO_ON_THE_SOFA));
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    await expect(ghost(page)).not.toContainText('Jo is still missing.');
  });

  test('a fact goes on to the X it leads to, and one Undo takes those back', async ({
    page,
  }) => {
    const { id } = beforeFact.incident;
    await onBoard(page, saveWith(skipOnboarding, atFact));
    const boardNow = async () =>
      (await storedSave(page)).incidents[id]?.current?.board;
    const before = await boardNow();
    await ask(page);
    await expect(ghost(page)).toContainText(fact);
    await expect(ghost(page).getByRole('button')).toHaveCount(2);

    await expect(button(page, /^Got it/)).toBeVisible();
    await press(page, button(page, /^What then\?/));
    await expect(ghost(page)).toContainText(step);
    await expect(button(page, /^I’ll do it myself/)).toBeVisible();
    expect(await boardNow()).toEqual(before);

    await press(page, button(page, /^Add the X/));
    await expect(ghost(page)).toBeHidden();
    await expect.poll(boardNow).not.toEqual(before);
    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /^Undo/ }),
    );
    await expect.poll(boardNow).toEqual(before);
  });

  test('a hint counts once, however often it is opened on one board', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(started));
    await ask(page);
    await leaveIt(page);
    await expect(ghost(page)).toBeHidden();
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    expect((await current(page))?.hints).toBe(1);
    const used = (await events()).filter(event => event.type === 'hint:use');
    expect(used).toHaveLength(1);
  });

  test('the same hint is not counted again after a tick or a reload', async ({
    page,
  }) => {
    await onBoard(page, saveWith(started));
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    await leaveIt(page);
    await press(
      page,
      screen(page, 'Board')
        .getByRole('list', { name: 'Statements' })
        .getByRole('button', { name: 'Uwe was by a window.' }),
    );
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    expect((await current(page))?.hints).toBe(1);

    const kept = await storedSave(page);
    await openWith(page, kept);
    await choose(page, 'Continue');
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    expect((await current(page))?.hints).toBe(1);
  });

  test('a wrong board is pointed out first, and left to the player', async ({
    page,
  }) => {
    await onBoard(page, saveWith(withJoAt([3, 1])));
    await ask(page);
    await expect(ghost(page)).toContainText(
      'This doesn’t fit yet. Jo was sitting on the sofa.',
    );
    await expect(ghost(page).getByRole('button')).toHaveCount(1);
    await expect(button(page, /^Got it/)).toBeVisible();
  });

  test('H opens a hint and closes it, and never makes the step', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
    await onBoard(page, saveWith(started));
    const before = (await current(page))?.board;
    await page.keyboard.press('h');
    await expect(ghost(page)).toBeVisible();
    await page.keyboard.press('h');
    await expect(ghost(page)).toBeHidden();
    expect((await current(page))?.board).toEqual(before);
  });

  test('H goes on after a fact, Esc closes it before pausing', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
    await onBoard(page, saveWith(skipOnboarding, atFact));
    await page.keyboard.press('h');
    await expect(ghost(page)).toContainText(fact);
    await page.keyboard.press('h');
    await expect(ghost(page)).toContainText(step);
    await page.keyboard.press('Escape');
    await expect(ghost(page)).toBeHidden();
    await expect(page.getByRole('dialog', { name: 'Paused' })).toBeHidden();
  });
});
