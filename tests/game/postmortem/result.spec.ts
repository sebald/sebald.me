import type { Page } from '@playwright/test';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard } from '@sebald/postmortem/lib/progress';

import {
  choose,
  dayOne,
  expect,
  handOn,
  handedOn,
  nameCulprit,
  openWith,
  recordEvents,
  saveWith,
  screen,
  test,
  startDayOne,
} from './game';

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

const toResult = async (page: Page) => {
  await openWith(page, solved);
  await choose(page, 'Continue');
  await nameCulprit(page, 'Uwe');
  await expect(screen(page, 'Result')).toBeVisible();
};

const TEXT =
  /^Postmortem INC-000 Day One, onboarding, resolved in \d+:\d\d\nsebald\.me\/lab\/postmortem$/;

test('the scene before the result is no wider than the window', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openWith(page, solved);
  await choose(page, 'Continue');
  await nameCulprit(page, 'Uwe');
  await expect(
    page.getByRole('button', { name: 'Go on to the result' }),
    // The wave through the office comes first
  ).toBeVisible({ timeout: 20_000 });
  // By the wheel: a script moves even what a player cannot
  await page.mouse.move(200, 200);
  await page.mouse.wheel(100, 0);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test.describe('the result', () => {
  test('shows every line of its menu without scrolling', async ({ page }, {
    project,
  }) => {
    await toResult(page);
    const lines = screen(page, 'Result')
      .getByRole('list', { name: 'Postmortem' })
      .getByRole('button');
    // On a phone the way back stands in the bar
    await expect(lines).toHaveCount(project.name === 'phone' ? 2 : 3);
    // Not 1: on a phone's fractional scale a line all in view measures 0.9999994
    for (const line of await lines.all())
      await expect(line).toBeInViewport({ ratio: 0.999 });
  });
});

test.describe('the result handed on', () => {
  test('copied where there is no share sheet', async ({ page }) => {
    await handOn(page, { sheet: false });
    const events = await recordEvents(page);
    await toResult(page);
    await choose(page, 'Copy result');
    await expect(
      screen(page, 'Result').getByRole('button', { name: 'Copied' }),
    ).toBeVisible();
    expect((await handedOn(page)).copied).toMatch(TEXT);
    await expect.poll(events).toContainEqual(
      expect.objectContaining({
        type: 'result:share',
        method: 'copied',
        incident: 'INC-000',
      }),
    );
  });

  test('handed to the share sheet, with no Copy beside it', async ({
    page,
  }) => {
    await handOn(page, { sheet: true });
    const events = await recordEvents(page);
    await toResult(page);
    await expect(
      screen(page, 'Result').getByRole('button', { name: 'Copy result' }),
    ).toHaveCount(0);
    await choose(page, 'Share…');
    await expect(
      screen(page, 'Result').getByRole('button', { name: 'Shared' }),
    ).toBeVisible();
    const handed = await handedOn(page);
    expect(handed.shared).toMatch(TEXT);
    expect(handed.copied).toBeUndefined();
    await expect
      .poll(events)
      .toContainEqual(
        expect.objectContaining({ type: 'result:share', method: 'shared' }),
      );
  });
});
