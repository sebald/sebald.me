import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  advanceChecklist,
  keepBoard,
  startIncident,
} from '@sebald/postmortem/lib/progress';

import {
  castMember,
  cell,
  choose,
  dayOne,
  expect,
  longPress,
  open,
  openWith,
  press,
  saveWith,
  screen,
  storedSave,
  test,
} from './game';

const incident = dayOne();

const intern = incident.cast.find(member => member.id === 'intern')!;

const FRIDGE: Position = [1, 1];
const DESK: Position = [1, 3];
const IT_CHAIR: Position = [2, 3];
const FLOOR: Position = [3, 3];
const SOFA: Position = [4, 1];

const board = (page: Page) => screen(page, 'Board');

const checklist = (page: Page) =>
  board(page).getByRole('region', { name: 'Onboarding checklist' });

const atItem = (page: Page, n: number, title: string) =>
  expect(checklist(page).getByRole('heading')).toHaveText(
    `Onboarding ${n}/12 · ${title}`,
  );

const action = (page: Page, name: string) =>
  board(page)
    .getByRole('group', { name: 'Actions' })
    .getByRole('button', { name: new RegExp(`${name}$`) });

const placeOn = async (page: Page, name: string, position: Position) => {
  await press(page, castMember(page, name));
  await press(page, cell(page, incident, position));
};

test.describe('Day One’s onboarding checklist', () => {
  test('walks a new player through every item to the postmortem', async ({
    page,
  }) => {
    await open(page);
    await choose(page, 'Start');
    await expect(screen(page, 'Briefing')).toBeVisible();
    await choose(page, 'Start');
    await atItem(page, 1, 'Find your way around');

    await press(page, cell(page, incident, DESK));
    await atItem(page, 2, 'One person per row and column');

    await placeOn(page, 'IT', IT_CHAIR);
    await atItem(page, 3, 'Furniture');
    await expect(cell(page, incident, DESK)).toBeVisible();

    await press(page, cell(page, incident, DESK));
    await atItem(page, 4, 'Read a statement');

    await press(page, castMember(page, 'IT'));
    await press(
      page,
      board(page).getByRole('button', { name: 'IT was in the IT corner.' }),
    );
    await atItem(page, 5, 'Pick up and undo');

    await press(page, action(page, 'Undo'));
    await atItem(page, 6, 'Take notes');

    await longPress(page, cell(page, incident, FLOOR));
    await atItem(page, 7, 'Mark maybes');

    await press(page, action(page, 'Notes'));
    await placeOn(page, 'Jo', SOFA);
    await press(page, action(page, 'Notes'));
    await atItem(page, 8, 'Walls matter');

    await placeOn(page, intern.name, incident.solution.get(intern.id)!);
    await atItem(page, 9, 'Ask the ghost');

    const hint = board(page).getByRole('region', { name: 'Hint' });
    await press(page, action(page, 'Hint'));
    await expect(hint).toBeVisible();
    await press(page, action(page, 'Hint'));
    if (await hint.getByRole('button', { name: /^Do it/ }).isVisible())
      await press(page, action(page, 'Hint'));
    await atItem(page, 10, 'Rule things out');

    for (const member of incident.cast) {
      const button = castMember(page, member.name);
      if (/not placed/.test((await button.getAttribute('aria-label')) ?? ''))
        await placeOn(page, member.name, incident.solution.get(member.id)!);
    }
    await atItem(page, 11, 'Name the culprit');

    const at = (id: 'intern' | 'it') =>
      cell(
        page,
        incident,
        [...incident.solution].find(([member]) => member === id)![1],
      );
    await expect(at('intern')).toHaveAccessibleName(/press to name them$/);
    await press(page, at('intern'));
    await expect(checklist(page)).toContainText('Not the Intern.');
    await press(page, at('it'));
    const result = screen(page, 'Result');
    await expect(result).toBeVisible();
    await expect(result).toContainText('12/12 done');
    expect((await storedSave(page)).onboarding.checklist).toBe(12);
  });

  test('counts a press on the cell the cursor starts on', async ({ page }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Continue');
    await atItem(page, 1, 'Find your way around');
    await press(page, cell(page, incident, FRIDGE));
    await atItem(page, 2, 'One person per row and column');
  });

  test('goes on to the postmortem when the hint places the last person', async ({
    page,
  }) => {
    const last = [...incident.solution].slice(0, -1);
    await openWith(
      page,
      saveWith(
        save => startIncident(save, 'INC-000'),
        save =>
          keepBoard(
            save,
            'INC-000',
            last.reduce(
              (state, [member, position]) =>
                act(state, { kind: 'place', member, position }),
              emptyBoard(),
            ),
          ),
        save => advanceChecklist(save, 8),
      ),
    );
    await choose(page, 'Continue');
    await atItem(page, 9, 'Ask the ghost');
    for (let i = 0; i < 3; i++) await press(page, action(page, 'Hint'));
    await atItem(page, 11, 'Name the culprit');
  });

  test('starts over when Day One is restarted', async ({ page }) => {
    await openWith(
      page,
      saveWith(
        save => startIncident(save, 'INC-000'),
        save => advanceChecklist(save, 10),
      ),
    );
    await choose(page, 'Continue');
    await atItem(page, 11, 'Name the culprit');
    await press(page, board(page).getByRole('button', { name: /^Pause/ }));
    await choose(page, 'Restart incident');
    await page
      .getByRole('alertdialog', { name: 'Restart the incident?' })
      .getByRole('button', { name: 'Restart', exact: true })
      .click();
    await atItem(page, 1, 'Find your way around');
    expect((await storedSave(page)).onboarding.checklist).toBe(0);
  });

  test('resumes at the item the player left at', async ({ page }) => {
    await openWith(
      page,
      saveWith(
        save => startIncident(save, 'INC-000'),
        save => advanceChecklist(save, 6),
      ),
    );
    await choose(page, 'Continue');
    await atItem(page, 7, 'Mark maybes');
  });

  test('points at the cell behind the wall, which is not beside the plant', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(
        save => startIncident(save, 'INC-000'),
        save => advanceChecklist(save, 7),
      ),
    );
    await choose(page, 'Continue');
    await atItem(page, 8, 'Walls matter');
    await expect(checklist(page)).toContainText('a wall is in the way');
  });
});
