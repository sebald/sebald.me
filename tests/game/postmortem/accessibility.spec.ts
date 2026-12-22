import type { Page } from '@playwright/test';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard, startIncident } from '@sebald/postmortem/lib/progress';

import {
  castMember,
  choose,
  dayOne,
  expect,
  nameCulprit,
  open,
  openWith,
  press,
  saveWith,
  screen,
  test,
} from './game';

const AXE = require.resolve('axe-core');

interface Violation {
  id: string;
  help: string;
  nodes: { target: string[] }[];
}

/** What axe finds wrong on the page as it stands, one line per rule and element */
const faults = async (page: Page) => {
  await page.addScriptTag({ path: AXE });
  const violations = await page.evaluate(async () => {
    const { axe } = window as unknown as {
      axe: { run: () => Promise<{ violations: Violation[] }> };
    };
    return (await axe.run()).violations;
  });
  return violations.flatMap(violation =>
    violation.nodes.map(
      node => `${violation.id}: ${violation.help} (${node.target.join(' ')})`,
    ),
  );
};

const incident = dayOne();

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

const board = (page: Page) => screen(page, 'Board');

const action = (page: Page, name: string) =>
  board(page)
    .getByRole('group', { name: 'Actions' })
    .getByRole('button', { name: new RegExp(`${name}(, \\d+ in all)?$`) });

test.describe('accessibility', () => {
  test('the title, its rules and options', async ({ page }) => {
    await open(page);
    expect(await faults(page)).toEqual([]);
    await choose(page, 'How to play');
    expect(await faults(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await choose(page, 'Options');
    expect(await faults(page)).toEqual([]);
  });

  test('the incident list and a briefing', async ({ page }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await choose(page, /^INC-000/);
    await expect(screen(page, 'Briefing')).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });

  test('the board, its hint, the pause and the ending', async ({ page }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Continue');
    await expect(board(page)).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await press(page, action(page, 'Hint'));
    await expect(
      board(page).getByRole('region', { name: 'Hint' }),
    ).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await press(page, board(page).getByRole('button', { name: /^Pause/ }));
    expect(await faults(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await openWith(page, solved);
    await choose(page, 'Continue');
    await expect(castMember(page, 'Uwe')).toHaveAccessibleName(
      /press to name them$/,
    );
    expect(await faults(page)).toEqual([]);
    await nameCulprit(page, 'Uwe');
    await expect(screen(page, 'Result')).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });

  test('the board with notes, names, the statements and a refusal', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Continue');
    await expect(board(page)).toBeVisible();
    await press(page, action(page, 'Notes'));
    await press(page, board(page).getByRole('gridcell').first());
    await page.keyboard.press('l');
    expect(await faults(page)).toEqual([]);
    await press(page, action(page, 'Statements'));
    await expect(
      page.getByRole('dialog', { name: 'Statements' }),
    ).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await press(page, board(page).getByRole('button', { name: /^Pause/ }));
    await choose(page, 'Options');
    expect(await faults(page)).toEqual([]);
  });

  test('Day One with its checklist', async ({ page }) => {
    await open(page);
    await choose(page, 'Start');
    await choose(page, 'Start');
    await expect(board(page)).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });
});
