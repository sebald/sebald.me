import { startIncident } from '@sebald/postmortem/lib/progress';

import {
  choose,
  dayOne,
  expect,
  open,
  openWith,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
} from './game';

test.describe('the briefing', () => {
  test('tells the incident, asks its question and names the suspects', async ({
    page,
  }) => {
    const incident = dayOne();
    await open(page);
    await choose(page, 'Start');
    const briefing = screen(page, 'Briefing');
    await expect(
      briefing.getByRole('heading', { name: incident.title }),
    ).toBeVisible();
    await expect(briefing).toContainText(incident.intro);
    const suspects = briefing.getByRole('list', { name: 'Suspects' });
    for (const suspect of incident.suspects)
      await expect(suspects).toContainText(suspect.name, { ignoreCase: true });
    await expect(
      suspects.getByRole('listitem').filter({ hasText: 'Uwe' }),
    ).toContainText('IT');
    await expect(briefing).toContainText('Who was alone with the laptop?');
  });

  test('starts the incident on a fresh board and says so', async ({ page }) => {
    const events = await recordEvents(page);
    await open(page);
    await choose(page, 'Start');
    await choose(page, 'Start');
    await expect(screen(page, 'Board')).toBeVisible();
    await expect.poll(events).toContainEqual({
      type: 'incident:start',
      incident: 'INC-000',
      severity: 'onboarding',
      replay: false,
    });
    const save = await storedSave(page);
    expect(save.last).toBe('INC-000');
    expect(save.incidents['INC-000']?.current).not.toBeNull();
  });

  test('shows its whole menu in a low window, with a board in progress', async ({
    page,
  }, { project }) => {
    if (project.name !== 'phone')
      await page.setViewportSize({ width: 800, height: 560 });
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    for (const name of ['Continue', 'Start over', 'Back to incidents'])
      await expect(
        screen(page, 'Briefing').getByRole('button', { name }),
      ).toBeInViewport({ ratio: 0.99 });
  });

  test('asks before a fresh start replaces the board in progress', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(save => startIncident(save, 'INC-000')),
    );
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    await choose(page, 'Start over');
    const ask = page.getByRole('alertdialog', { name: 'Start over?' });
    await expect(ask).toBeVisible();
    await ask.getByRole('button', { name: 'Keep the board' }).click();
    await expect(ask).toBeHidden();
    await choose(page, 'Continue');
    await expect(screen(page, 'Board')).toBeVisible();
  });
});
