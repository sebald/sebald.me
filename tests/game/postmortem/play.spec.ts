import type { Page } from '@playwright/test';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';

import inc001 from '../../../packages/postmortem/src/incidents/inc-001.json' with { type: 'json' };
import {
  castMember,
  cell,
  choose,
  dayOne,
  evidence,
  expect,
  open,
  press,
  screen,
  storedSave,
  test,
} from './game';

const yoghurt = (): Incident => {
  const result = parseIncident(inc001);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
};

const board = (page: Page) => screen(page, 'Board');

const options = (page: Page) => page.getByRole('dialog', { name: 'Options' });

const file = async (page: Page, suspect: string, step: string) => {
  await press(
    page,
    board(page).getByRole('button', { name: /File postmortem$/ }),
  );
  await expect(
    page.getByRole('dialog', { name: 'File postmortem' }),
  ).toBeVisible();
  await evidence(page, step);
  await choose(page, suspect);
};

/**
 * One visit from an empty browser to a resolved incident and back, with
 * nothing set up behind the player's back. The other files take each
 * screen apart, this one proves they hold together
 */
test('a first visit, played through to a resolved incident', async ({
  page,
}) => {
  test.slow();
  const incident = yoghurt();

  await open(page);
  await evidence(page, '01-title');
  await choose(page, 'Options');
  await choose(page, /^Names on the board/);
  await expect(
    options(page).getByRole('button', { name: /^Names on the board/ }),
  ).toContainText('On');
  await evidence(page, '02-options');
  await choose(page, 'Back');
  await expect(options(page)).toBeHidden();

  await choose(page, 'Start');
  await expect(
    screen(page, 'Briefing').getByRole('heading', { name: dayOne().title }),
  ).toBeVisible();
  await choose(page, 'Start');
  await expect(board(page)).toBeVisible();
  await evidence(page, '03-day-one');
  await press(page, board(page).getByRole('button', { name: /^Pause/ }));
  await expect(page.getByRole('dialog', { name: 'Paused' })).toBeVisible();
  await evidence(page, '04-pause');
  await choose(page, 'Skip Day One');
  await page
    .getByRole('alertdialog', { name: 'Skip Day One?' })
    .getByRole('button', { name: 'Skip it' })
    .click();

  await expect(
    screen(page, 'Briefing').getByRole('heading', { name: incident.title }),
  ).toBeVisible();
  await evidence(page, '05-briefing');
  await choose(page, 'Start');
  await expect(board(page)).toBeVisible();
  await evidence(page, '06-board-empty');
  for (const { id, name } of incident.cast) {
    const face = castMember(page, name);
    if ((await face.getAttribute('aria-pressed')) !== 'true')
      await press(page, face);
    const position = incident.solution.get(id)!;
    await press(page, cell(page, incident, position));
    await expect(cell(page, incident, position)).toHaveAccessibleName(
      new RegExp(`, ${name}$`),
    );
  }
  await evidence(page, '07-board-solved');

  await file(page, 'Nadia', '08-file-nadia');
  await expect(
    board(page).getByText('Rejected: Nadia was not alone with', {
      exact: false,
    }),
  ).toBeVisible();
  await evidence(page, '09-rejected');
  await file(page, 'Leni', '10-file-leni');
  await expect(screen(page, 'Result')).toBeVisible();
  await expect(screen(page, 'Result')).toContainText(incident.reveal);
  await evidence(page, '11-result');
  const resolved = (await storedSave(page)).incidents['INC-001'];
  expect(resolved?.current).toBeNull();
  expect(resolved?.best?.rejected).toBe(1);

  await page.reload();
  await expect(screen(page, 'Title')).toBeVisible();
  await choose(page, 'Options');
  await expect(
    options(page).getByRole('button', { name: /^Names on the board/ }),
  ).toContainText('On');
  await choose(page, 'Back');
  await choose(page, 'Incidents');
  await expect(
    screen(page, 'Incidents').getByRole('button', {
      name: /^INC-001 The Missing Yoghurt Resolved/,
    }),
  ).toBeVisible();
  await evidence(page, '12-incidents-after-reload');
});
