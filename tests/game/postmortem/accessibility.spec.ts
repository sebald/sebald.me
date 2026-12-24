import type { Page } from '@playwright/test';
import type { IncidentId } from '@sebald/postmortem/lib/incident';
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
  castMember,
  choose,
  chooseMore,
  dayOne,
  expect,
  nameCulprit,
  open,
  openMore,
  openStatements,
  openWith,
  press,
  saveWith,
  screen,
  test,
  startDayOne,
} from './game';

const AXE = require.resolve('axe-core');

interface Violation {
  id: string;
  help: string;
  nodes: { target: string[] }[];
}

/**
 * Axe wants a focus stop in a text that scrolls. A dialog's page has none:
 * the arrows scroll it wherever the focus is ("a long page scrolls by keys")
 */
const SCROLLED_BY_KEYS = /^scrollable-region-focusable.*scroll-content/;

/** What axe finds wrong on the page as it stands, one line per rule and element */
const faults = async (page: Page) => {
  await page.addScriptTag({ path: AXE });
  const violations = await page.evaluate(async () => {
    const { axe } = window as unknown as {
      axe: { run: () => Promise<{ violations: Violation[] }> };
    };
    return (await axe.run()).violations;
  });
  return violations
    .flatMap(violation =>
      violation.nodes.map(
        node => `${violation.id}: ${violation.help} (${node.target.join(' ')})`,
      ),
    )
    .filter(fault => !SCROLLED_BY_KEYS.test(fault));
};

const incident = dayOne();

const solved = saveWith(save =>
  keepBoard(
    startDayOne(save),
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
    for (const name of ['Furniture', 'Doors']) {
      await page.getByRole('tab', { name }).click();
      expect(await faults(page)).toEqual([]);
    }
    await page.keyboard.press('Escape');
    await choose(page, 'Options');
    expect(await faults(page)).toEqual([]);
  });

  test('a long page scrolls by keys', async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'a phone has no keys');
    await page.setViewportSize({ width: 1024, height: 642 });
    await open(page);
    await choose(page, 'How to play');
    await page.keyboard.press('ArrowRight');
    const last = page
      .getByRole('tabpanel', { name: 'Furniture' })
      .getByRole('listitem')
      .filter({ hasText: 'The main branch' });
    await expect(last).not.toBeInViewport({ ratio: 0.9 });
    for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowDown');
    await expect(last).toBeInViewport({ ratio: 0.9 });
  });

  test('the incident list and a briefing', async ({ page }) => {
    await openWith(
      page,
      saveWith(save => startDayOne(save)),
    );
    await choose(page, 'Incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await choose(page, /^INC-000/);
    await expect(screen(page, 'Briefing')).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });

  test('the closing screen, and the list it leads to', async ({ page }) => {
    await openWith(
      page,
      saveWith(
        skipOnboarding,
        ...INCIDENT_FILES.map(file => (save: Save) => {
          const { id } = file as { id: IncidentId };
          return resolveIncident(startIncident(save, id, true), id)!.save;
        }),
      ),
    );
    await choose(page, 'Incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await choose(page, 'Check the fridge');
    await expect(screen(page, 'All quiet')).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });

  test('the board, its hint, More and the ending', async ({ page }) => {
    await openWith(
      page,
      saveWith(save => startDayOne(save)),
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
    await openMore(page);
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

  test('the board with names, the statements and a refusal', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(save => startDayOne(save)),
    );
    await choose(page, 'Continue');
    await expect(board(page)).toBeVisible();
    await press(page, board(page).getByRole('gridcell').first());
    await page.keyboard.press('l');
    expect(await faults(page)).toEqual([]);
    await openStatements(page);
    await expect(
      page.getByRole('dialog', { name: 'Statements' }),
    ).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await chooseMore(page, 'Options');
    await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });

  test('Day One with its ghost', async ({ page }) => {
    await open(page);
    await choose(page, 'Start');
    await choose(page, 'Start');
    await expect(board(page)).toBeVisible();
    expect(await faults(page)).toEqual([]);
  });
});
