import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { CastIdSchema } from '@sebald/postmortem/lib/incident';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard, startIncident } from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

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
} from './game';

const incident = dayOne();

const placedAt =
  (places: Record<string, Position>) =>
  (save: Save): Save =>
    keepBoard(
      startIncident(save, 'INC-000'),
      'INC-000',
      Object.entries(places)
        .map(([member, position]): Action => ({
          kind: 'place',
          member: CastIdSchema.parse(member),
          position,
        }))
        .reduce(act, emptyBoard()),
    );

const SOLVED = Object.fromEntries(incident.solution);

/** Every row and column held, but Jo is not on the sofa */
const JO_OFF_THE_SOFA = { ...SOLVED, jo: [3, 2], intern: [4, 1] } as Record<
  string,
  Position
>;

const onBoard = async (page: Page, save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const actions = (page: Page) =>
  screen(page, 'Board').getByRole('group', { name: 'Actions' });

const fileButton = (page: Page) =>
  actions(page).getByRole('button', { name: /File postmortem$/ });

const file = async (page: Page, suspect: string) => {
  await press(page, fileButton(page));
  await expect(
    page.getByRole('dialog', { name: 'File postmortem' }),
  ).toBeVisible();
  await choose(page, suspect);
};

const current = async (page: Page) =>
  (await storedSave(page)).incidents['INC-000']?.current;

test.describe('the postmortem', () => {
  test('File postmortem takes the Statements slot once everyone is placed', async ({
    page,
  }) => {
    const { laptop: _laptop, ...three } = SOLVED;
    await onBoard(page, saveWith(placedAt(three)));
    await expect(fileButton(page)).toHaveCount(0);
    await expect(
      actions(page).getByRole('button', { name: /Statements$/ }),
    ).toBeVisible();

    await press(page, castMember(page, 'the laptop'));
    await press(page, cell(page, incident, SOLVED.laptop!));
    await expect(fileButton(page)).toBeVisible();
    await expect(
      actions(page).getByRole('button', { name: /Statements$/ }),
    ).toHaveCount(0);
  });

  test('every statement stays one press away on the phone', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'phone', 'the desktop lists them all');
    await onBoard(page, saveWith(placedAt(SOLVED)));
    const more = screen(page, 'Board').getByRole('button', {
      name: /^All statements/,
    });
    await expect(more).toHaveCount(0);
    await press(page, castMember(page, 'Jo'));
    await press(page, more);
    const all = page.getByRole('dialog', { name: 'Statements' });
    await expect(all).toBeVisible();
    await choose(page, 'Back');
    await expect(all).toBeHidden();
  });

  test('is sent back when the board breaks a statement, quoting it', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(placedAt(JO_OFF_THE_SOFA)));
    await file(page, 'IT');
    await expect(
      screen(page, 'Board').getByText(
        'Rejected: the board breaks “Jo was sitting on the sofa.”',
        { exact: true },
      ),
    ).toBeVisible();
    await expect
      .poll(events)
      .toContainEqual(
        expect.objectContaining({ type: 'postmortem:reject', reason: 'clue' }),
      );
    const run = await current(page);
    expect(run?.rejected).toBe(1);
    expect(run?.board.placements).toEqual(JO_OFF_THE_SOFA);
  });

  test('is sent back when the named suspect was not alone with the target', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await file(page, 'The Intern');
    await expect(
      screen(page, 'Board').getByText(
        'Rejected: The Intern was not alone with the laptop.',
        { exact: true },
      ),
    ).toBeVisible();
    expect((await current(page))?.rejected).toBe(1);
  });

  test('resolves the incident and shows its postmortem', async ({ page }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await file(page, 'IT');
    const result = screen(page, 'Result');
    await expect(result).toBeVisible();
    await expect(
      result.getByText(incident.reveal, { exact: false }),
    ).toBeVisible();
    await expect(result.getByText('ROOT CAUSE')).toBeAttached();
    await expect(result.getByText('Time')).toBeVisible();
    await expect.poll(events).toContainEqual(
      expect.objectContaining({
        type: 'incident:resolve',
        incident: 'INC-000',
      }),
    );
    await expect.poll(events).toContainEqual({ type: 'onboarding:finish' });
    const progress = (await storedSave(page)).incidents['INC-000'];
    expect(progress?.current).toBeNull();
    expect(progress?.best).not.toBeNull();

    await choose(page, /^Next: INC-001/);
    await expect(screen(page, 'Briefing')).toBeVisible();
  });
});
