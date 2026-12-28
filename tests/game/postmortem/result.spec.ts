import type { Page } from '@playwright/test';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';

import inc001 from '../../../packages/postmortem/src/incidents/inc-001.json' with { type: 'json' };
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

const parsed = parseIncident(inc001);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const yoghurt = parsed.incident;

const fullBoard = ({ solution }: Incident) =>
  [...solution]
    .map(([member, position]): Action => ({
      kind: 'place',
      member,
      position,
    }))
    .reduce(act, emptyBoard());

const solved = saveWith(save =>
  keepBoard(startDayOne(save), 'INC-000', fullBoard(incident)),
);

const toResult = async (page: Page) => {
  await openWith(page, solved);
  await choose(page, 'Continue');
  await nameCulprit(page, 'Uwe');
  // With motion the wave through the office comes first
  await expect(screen(page, 'Result')).toBeVisible({ timeout: 10_000 });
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

test.describe('the culprit’s line on the card', () => {
  const lineOf = async (page: Page) => {
    const line = screen(page, 'Result').getByText(incident.reveal);
    await expect(line).toHaveRole('paragraph');
    return (await line.boundingBox())!;
  };

  test('is shown with reduced motion, where no scene said it', async ({
    page,
  }) => {
    await toResult(page);
    const { width, height } = await lineOf(page);
    expect(Math.min(width, height)).toBeGreaterThan(8);
  });

  test('is only for a screen reader after the scene', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await toResult(page);
    const result = screen(page, 'Result');
    const goOn = result.getByRole('button', { name: 'Go on to the result' });
    await expect(async () => {
      if (await goOn.isVisible()) await goOn.click({ timeout: 400 });
      await expect(result.getByText('Wrong person named')).toBeVisible({
        timeout: 400,
      });
    }).toPass({ timeout: 15_000 });
    const { width, height } = await lineOf(page);
    expect(Math.max(width, height)).toBeLessThanOrEqual(1);
  });
});

test.describe('the room between its parts gives way on a low phone', () => {
  test.beforeEach(({ page: _ }, { project }) => {
    test.skip(project.name !== 'phone', 'held upright');
  });

  test('before the menu scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 596 });
    await openWith(
      page,
      saveWith(
        skipOnboarding,
        save => startIncident(save, 'INC-001'),
        save => keepBoard(save, 'INC-001', fullBoard(yoghurt)),
      ),
    );
    await choose(page, 'Continue');
    await nameCulprit(page, 'Leni');
    const share = screen(page, 'Result').getByRole('button', {
      name: /^(Share…|Copy result)$/,
    });
    await expect(share).toBeInViewport({ ratio: 0.999 });
  });

  test('before the ghost moves up over the incident’s line', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 553 });
    await toResult(page);
    const result = screen(page, 'Result');
    const menu = result.getByRole('list', { name: 'Postmortem' });
    const words = result.getByText('Not bad for a first day.');
    await expect(words).toBeVisible();
    await expect
      .poll(async () => (await words.boundingBox())!.y)
      .toBeGreaterThan((await menu.boundingBox())!.y);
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
