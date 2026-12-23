import type { Page } from '@playwright/test';
import { act, emptyBoard, type Action } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';

import {
  choose,
  dayOne,
  expect,
  nameCulprit,
  open,
  openWith,
  saveWith,
  screen,
  startDayOne,
  test,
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

const boxOf = async (page: Page, name: string) => {
  await expect(screen(page, name)).toBeVisible();
  return (await screen(page, name).boundingBox())!;
};

/** Where the page rests, once it has stopped moving */
const restsAt = async (page: Page) => {
  let last = -1;
  await expect
    .poll(
      async () => {
        const before = last;
        last = await page.evaluate(() => Math.round(window.scrollY));
        return last === before;
      },
      { intervals: [150] },
    )
    .toBe(true);
  return last;
};

test.describe('the page around the game', () => {
  test('every screen has the same size, in the same place', async ({
    page,
  }) => {
    await openWith(page, solved);
    const first = await boxOf(page, 'Title');
    const window = page.viewportSize()!;
    // Whole stage pixels: at most one short of the window
    expect(window.width - first.width).toBeLessThan(4);
    expect(window.height - first.height).toBeLessThan(4);
    await choose(page, 'Incidents');
    expect(await boxOf(page, 'Incidents')).toEqual(first);
    await choose(page, /^INC-000/);
    expect(await boxOf(page, 'Briefing')).toEqual(first);
    await choose(page, 'Continue');
    expect(await boxOf(page, 'Board')).toEqual(first);
    await nameCulprit(page, 'Uwe');
    expect(await boxOf(page, 'Result')).toEqual(first);
  });

  test('is as large before its code has arrived', async ({ browser }) => {
    // Without scripts the page stays as the server sent it
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: test.info().project.use.viewport,
    });
    const page = await context.newPage();
    await page.goto('/lab/postmortem');
    const box = await boxOf(page, 'Loading');
    const window = page.viewportSize()!;
    expect(box.width).toBe(window.width);
    expect(box.height).toBe(window.height);
    expect(Math.abs(box.y)).toBeLessThan(1);
    await context.close();
  });

  test('stands still on a low phone with 2.625 device pixels', async ({
    page,
  }, { project }) => {
    test.skip(project.name !== 'phone', 'a phone with such a screen');
    await page.setViewportSize({ width: 375, height: 553 });
    await open(page);
    await restsAt(page);
    const places = await screen(page, 'Title').evaluate(
      stage =>
        new Promise<number>(resolve => {
          const tops = new Set<number>();
          const look = (left: number) => {
            tops.add(stage.getBoundingClientRect().top);
            if (left === 0) resolve(tops.size);
            else requestAnimationFrame(() => look(left - 1));
          };
          look(30);
        }),
    );
    expect(places).toBe(1);
  });

  test('rests on the game, on its header and on its footer', async ({
    page,
  }) => {
    await open(page);
    const game = await restsAt(page);
    const home = page.getByRole('link', { name: 'Back to home' });
    const footer = page.getByRole('contentinfo');
    const scrollTo = (y: number) =>
      page.evaluate(top => window.scrollTo(0, top), y);

    await scrollTo(0);
    expect(await restsAt(page)).toBe(0);
    await expect(home).toBeInViewport({ ratio: 1 });

    await scrollTo(game + 30);
    expect(await restsAt(page)).toBe(game);

    await scrollTo(100_000);
    const end = await restsAt(page);
    expect(end).toBeGreaterThan(game);
    await expect(footer.getByRole('link').last()).toBeInViewport({ ratio: 1 });
  });
});
