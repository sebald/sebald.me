import type { Page } from '@playwright/test';
import {
  resolveIncident,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import { emptySave } from '@sebald/postmortem/lib/save';

import {
  choose,
  expect,
  open,
  openWith,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
  startDayOne,
} from './game';

/** Day One resolved, INC-001 on the board */
const played = saveWith(
  save => resolveIncident(startDayOne(save), 'INC-000')!.save,
  save => startIncident(save, 'INC-001'),
);

const options = (page: Page) => page.getByRole('dialog', { name: 'Options' });
const erase = (page: Page) =>
  options(page).getByRole('button', { name: /^Erase save/ });
const confirm = (page: Page) =>
  page.getByRole('alertdialog', { name: 'Erase the save?' });
const start = (page: Page) =>
  screen(page, 'Title').getByRole('button', { name: 'Start' });

test.describe('erasing the save', () => {
  test('all progress goes, the options stay, and a reload brings nothing back', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await openWith(page, played);
    await choose(page, 'Options');
    await choose(page, /^Names on the board/);
    await choose(page, /^Erase save/);
    await expect(confirm(page)).toContainText('The options stay.');
    await confirm(page).getByRole('button', { name: 'Erase save' }).click();
    await expect(confirm(page)).toBeHidden();
    await expect(erase(page)).toHaveAttribute('aria-disabled', 'true');
    await expect.poll(events).toContainEqual({
      type: 'save:erase',
      running: 1,
      resolved: 1,
    });
    await choose(page, 'Back');
    await expect(start(page)).toBeVisible();

    // Not `page.reload`: `openWith` writes its save again on every load
    const reloaded = await page.context().newPage();
    await open(reloaded);
    await expect(start(reloaded)).toBeVisible();
    expect(await storedSave(reloaded)).toEqual(emptySave());
    expect(
      await reloaded.evaluate(() => localStorage.getItem('postmortem:names')),
    ).toBe('on');
    await choose(reloaded, 'Start');
    await expect(screen(reloaded, 'Briefing')).toContainText('Day One');
  });

  test('Cancel comes first and keeps everything', async ({ page }, {
    project,
  }) => {
    await openWith(page, played);
    await choose(page, 'Options');
    await choose(page, /^Erase save/);
    if (project.name === 'phone')
      await confirm(page).getByRole('button', { name: 'Cancel' }).tap();
    else await page.keyboard.press('Enter');
    await expect(confirm(page)).toBeHidden();
    expect(await storedSave(page)).toEqual(played);
    await choose(page, 'Back');
    await expect(
      screen(page, 'Title').getByRole('button', { name: 'Continue' }),
    ).toBeVisible();
  });

  test('is done by keys alone', async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'keys on the desktop');
    await openWith(page, played);
    await choose(page, 'Options');
    await choose(page, /^Erase save/);
    await expect(confirm(page)).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(confirm(page)).toBeHidden();
    expect(await storedSave(page)).toEqual(emptySave());
    await page.keyboard.press('Escape');
    await expect(start(page)).toBeVisible();
  });

  test('is not offered on a first visit, nor over a board', async ({
    page,
  }) => {
    await open(page);
    await choose(page, 'Options');
    await expect(erase(page)).toHaveAttribute('aria-disabled', 'true');

    await openWith(page, played);
    await choose(page, 'Continue');
    await screen(page, 'Board')
      .getByRole('button', { name: /^Pause/ })
      .click();
    await choose(page, 'Options');
    await expect(options(page)).toBeVisible();
    await expect(erase(page)).toHaveCount(0);
  });
});
