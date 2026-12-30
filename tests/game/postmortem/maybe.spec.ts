import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { canGoTo } from '@sebald/postmortem/lib/can-go';
import {
  type IncidentId,
  parseIncident,
} from '@sebald/postmortem/lib/incident';
import {
  type Action,
  type BoardState,
  act,
  emptyBoard,
} from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import { refusingAt } from '@sebald/postmortem/lib/rules';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  castMember,
  cell,
  choose,
  crossTool,
  expect,
  openWith,
  press,
  saveWith,
  screen,
  storedSave,
  test,
  touching,
} from './game';

const incidents = INCIDENT_FILES.map(file => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
});
const byId = (id: IncidentId) => incidents.find(one => one.id === id)!;

const HARD = byId('INC-032');
const EASY = byId('INC-001');

const memberOf = (incident: typeof HARD, name: string) =>
  incident.cast.find(member => member.name === name)!;
const rosa = memberOf(HARD, 'Rosa');
const lena = memberOf(HARD, 'Lena');

/** Cells where anyone may be, none in another's row or column */
const [HERE, THERE] = (() => {
  const free = HARD.board.cells
    .flat()
    .map(({ position }) => position)
    .filter(at => HARD.cast.every(({ id }) => !refusingAt(HARD, id, at)));
  const first = free[0]!;
  const second = free.find(
    ([row, column]) => row !== first[0] && column !== first[1],
  )!;
  return [first, second] as const;
})();

const onBoard = async (
  page: Page,
  incident: typeof HARD,
  board: BoardState = emptyBoard(),
) => {
  const before = incidents.slice(1, incidents.indexOf(incident));
  await openWith(
    page,
    saveWith(
      skipOnboarding,
      ...before.map(
        ({ id }) =>
          (save: Parameters<typeof startIncident>[0]) =>
            resolveIncident(startIncident(save, id), id)?.save ?? save,
      ),
      save => keepBoard(startIncident(save, incident.id), incident.id, board),
    ),
  );
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const marksIn = async (page: Page, incident = HARD) =>
  (await storedSave(page)).incidents[incident.id]?.current?.board.marks;

const isMaybe = (page: Page, name: string) =>
  expect(castMember(page, name)).toHaveAccessibleName(/, maybe, not placed$/);
const isCertain = (page: Page, name: string) =>
  expect(castMember(page, name)).toHaveAccessibleName(
    /^(?!.*maybe).*, not placed$/,
  );
const says = (page: Page, text: string) =>
  expect(page.locator('[aria-live]').filter({ hasText: text })).not.toHaveCount(
    0,
  );
const at = (page: Page, position: Position) => cell(page, HARD, position);

test.describe('maybe', () => {
  test('a face pressed again puts maybes, and once more places', async ({
    page,
  }) => {
    await onBoard(page, HARD);
    const face = castMember(page, 'Rosa');
    await press(page, face);
    await isCertain(page, 'Rosa');
    await press(page, face);
    await isMaybe(page, 'Rosa');
    await expect(face).toHaveAttribute('aria-pressed', 'true');
    await says(page, 'Maybe Rosa');

    // Each stays Rosa's turn, and a second press takes one back
    await press(page, at(page, HERE));
    await press(page, at(page, THERE));
    await expect(at(page, HERE)).toHaveAccessibleName(/, maybe Rosa$/);
    expect(await marksIn(page)).toEqual({ [rosa.id]: [HERE, THERE] });
    await press(page, at(page, THERE));
    expect(await marksIn(page)).toEqual({ [rosa.id]: [HERE] });

    await press(page, face);
    await isCertain(page, 'Rosa');
    await says(page, 'Place Rosa');
    await press(page, at(page, THERE));
    await expect(at(page, THERE)).toHaveAccessibleName(/, Rosa$/);
  });

  test('whoever is picked next is certain again', async ({ page }) => {
    await onBoard(page, HARD);
    for (const other of ['Lena', 'X']) {
      await press(page, castMember(page, 'Rosa'));
      await press(page, castMember(page, 'Rosa'));
      await isMaybe(page, 'Rosa');
      await press(
        page,
        other === 'X' ? crossTool(page) : castMember(page, other),
      );
      await isCertain(page, 'Rosa');
      await isCertain(page, 'Lena');
      await press(page, castMember(page, 'Rosa'));
      await isCertain(page, 'Rosa');
      await press(page, castMember(page, 'Lena'));
    }
  });

  test('placing someone clears their maybes, and one Undo brings them back', async ({
    page,
  }) => {
    const mark = (member: typeof rosa, position: Position): Action => ({
      kind: 'mark',
      member: member.id,
      position,
    });
    await onBoard(
      page,
      HARD,
      [mark(rosa, HERE), mark(rosa, THERE), mark(lena, THERE)].reduce(
        act,
        emptyBoard(),
      ),
    );
    await press(page, castMember(page, 'Rosa'));
    await press(page, at(page, HERE));
    await expect(at(page, HERE)).toHaveAccessibleName(/, Rosa$/);
    await expect(at(page, THERE)).toHaveAccessibleName(/, maybe Lena$/);

    // Placed, their face only picks them
    await press(page, castMember(page, 'Rosa'));
    await press(page, castMember(page, 'Rosa'));
    await expect(castMember(page, 'Rosa')).toHaveAccessibleName(
      /^(?!.*maybe).*, placed$/,
    );

    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /^Undo/ }),
    );
    await expect(at(page, HERE)).toHaveAccessibleName(/, maybe Rosa$/);
    await expect(at(page, THERE)).toHaveAccessibleName(/, maybe Lena, Rosa$/);
  });

  test('the number keys and N do the same', async ({ page }) => {
    await onBoard(page, HARD);
    const number = String(HARD.cast.indexOf(rosa) + 1);
    await page.keyboard.press(number);
    await isCertain(page, 'Rosa');
    await page.keyboard.press(number);
    await isMaybe(page, 'Rosa');
    await page.keyboard.press('n');
    await isCertain(page, 'Rosa');
    await page.keyboard.press('n');
    await isMaybe(page, 'Rosa');
    await at(page, HERE).focus();
    await page.keyboard.press('Enter');
    await expect(at(page, HERE)).toHaveAccessibleName(/, maybe Rosa$/);
  });

  test('an easier incident has none', async ({ page }) => {
    await onBoard(page, EASY);
    const jo = castMember(page, 'Jo');
    await press(page, jo);
    await press(page, jo);
    await page.keyboard.press('n');
    await isCertain(page, 'Jo');
    await expect(jo).toHaveAttribute('aria-pressed', 'true');
  });

  test('an easier board saved with maybes lets the player take them off', async ({
    page,
  }) => {
    const jo = memberOf(EASY, 'Jo');
    const position = EASY.solution.get(jo.id)!;
    await onBoard(
      page,
      EASY,
      act(emptyBoard(), { kind: 'mark', member: jo.id, position }),
    );
    const there = cell(page, EASY, position);
    await expect(there).toHaveAccessibleName(/, maybe Jo$/);
    await press(page, castMember(page, 'Bo'));
    await press(page, castMember(page, 'Jo'));
    await press(page, castMember(page, 'Jo'));
    await isMaybe(page, 'Jo');
    await press(page, there);
    await expect(there).not.toHaveAccessibleName(/maybe/);
  });

  test('a phone has no line over the bar for a maybe either', async ({
    page,
  }) => {
    await onBoard(page, HARD);
    test.skip(!(await touching(page)), 'the keys stand there instead');
    const line = screen(page, 'Board').locator('[data-slot=legend]');
    await press(page, castMember(page, 'Rosa'));
    await expect(line).toHaveCount(0);
    await press(page, castMember(page, 'Rosa'));
    await isMaybe(page, 'Rosa');
    await expect(line).toHaveCount(0);
  });
});

test.describe('picking from statements', () => {
  test.beforeEach(async ({ page }, { project }) => {
    test.skip(project.name !== 'phone', 'a finger');
    await onBoard(page, HARD);
  });

  test('a line picks the only unplaced name and still lights the floor', async ({
    page,
  }) => {
    const list = screen(page, 'Board').getByRole('list', {
      name: 'Statements',
    });
    const words = list.getByText('skipping a slide.');
    const nadia = castMember(page, 'Nadia');
    await press(page, castMember(page, 'Lena'));
    await words.tap();
    await expect(nadia).toHaveAttribute('aria-pressed', 'true');
    const lit = () =>
      page
        .locator('[data-slot=floor-sheet]')
        .evaluateAll(
          sheets =>
            sheets.filter(e => getComputedStyle(e).opacity === '1').length,
        );
    // The table itself too, where nobody can be
    const fits = canGoTo(HARD, emptyBoard(), memberOf(HARD, 'Nadia').id)!;
    await expect.poll(lit).toBeGreaterThan(fits.length);
    await words.tap();
    await expect.poll(lit).toBe(fits.length);
    await isCertain(page, 'Nadia');
    await press(page, nadia);
    await list.getByText('to themselves.').tap();
    await isMaybe(page, 'Nadia');
    await press(page, crossTool(page));
    await words.tap();
    await expect(crossTool(page)).toHaveAttribute('aria-pressed', 'true');
  });

  test('a pair waits for a name or a placement before picking', async ({
    page,
  }) => {
    const list = screen(page, 'Board').getByRole('list', {
      name: 'Statements',
    });
    const pair = list
      .getByRole('listitem')
      .filter({ hasText: 'Lena was in the row just above' });
    const words = pair.getByText('was in the row just above');
    await press(page, castMember(page, 'Ines'));
    await words.tap();
    await expect(castMember(page, 'Ines')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await pair.getByRole('button', { name: 'Nadia: not placed' }).tap();
    await expect(castMember(page, 'Nadia')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await press(page, at(page, HARD.solution.get(memberOf(HARD, 'Nadia').id)!));
    await press(page, castMember(page, 'Ines'));
    await words.tap();
    await expect(castMember(page, 'Lena')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await list.getByText('skipping a slide.').tap();
    await expect(castMember(page, 'Lena')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
