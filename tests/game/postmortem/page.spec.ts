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
  PATH,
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
    const size = page.viewportSize()!;
    // Whole stage pixels: at most one short of the window
    expect(size.width - first.width).toBeLessThan(4);
    expect(size.height - first.height).toBeLessThan(4);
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
    const size = page.viewportSize()!;
    expect(box.width).toBe(size.width);
    expect(box.height).toBe(size.height);
    // The page's header stays in reach, should the code never arrive
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await restsAt(page)).toBe(0);
    await context.close();
  });

  test('scrolls freely by touch, up to its header', async ({ page }, {
    project,
  }) => {
    test.skip(project.name !== 'phone', 'only touch scrolls freely');
    await open(page);
    const game = await restsAt(page);
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollSnapType,
      ),
    ).toBe('none');
    await page.evaluate(top => window.scrollTo(0, top), game - 30);
    expect(await restsAt(page)).toBe(game - 30);
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await restsAt(page)).toBe(0);
    await expect(
      page.getByRole('link', { name: 'Back to home' }),
    ).toBeInViewport({ ratio: 1 });
  });

  test('asks to turn a phone held sideways, all of it in sight', async ({
    page,
  }, { project }) => {
    test.skip(project.name !== 'phone', 'only a phone is turned');
    await page.setViewportSize({ width: 568, height: 320 });
    await page.goto('/lab/postmortem');
    const ask = screen(page, 'Title');
    const words = ask.getByText('Turn your phone upright.');
    await expect(words).toBeVisible();
    // Its picture only repeats the words, so a screen reader hears them alone
    await expect(ask.getByRole('img')).toHaveCount(0);
    const { y, height } = (await ask.boundingBox())!;
    expect(height).toBeLessThanOrEqual(320);
    expect((await words.boundingBox())!.y).toBeGreaterThan(y + height / 3);
    await page.setViewportSize({ width: 412, height: 839 });
    await expect(words).toBeHidden();
  });

  test('asks it in fullscreen in the middle of the whole screen', async ({
    page,
  }, { project }) => {
    test.skip(project.name !== 'phone', 'only a phone is turned');
    await open(page);
    await page.getByRole('button', { name: 'Fullscreen' }).tap();
    await expect
      .poll(() => page.evaluate(() => document.fullscreenElement !== null))
      .toBe(true);
    // `setViewportSize` resizes the window, which Chromium refuses in
    // fullscreen. A phone turns without that
    const device = await page.context().newCDPSession(page);
    await device.send('Emulation.setDeviceMetricsOverride', {
      width: 800,
      height: 360,
      deviceScaleFactor: 2,
      mobile: true,
      screenOrientation: { type: 'landscapePrimary', angle: 90 },
    });
    const ask = screen(page, 'Title');
    const words = ask.getByText('Turn your phone upright.');
    await expect(words).toBeVisible();
    const box = (await ask.boundingBox())!;
    expect(box).toEqual({ x: 0, y: 0, width: 800, height: 360 });
    const picture = (await ask
      .locator('[data-slot=turn-phone]')
      .boundingBox())!;
    const last = (await ask.locator('p').last().boundingBox())!;
    const above = picture.y;
    const below = 360 - last.y - last.height;
    expect(Math.abs(above - below)).toBeLessThan(4);
  });

  test('can be found and shows its picture where it is shared', async ({
    request,
  }) => {
    const html = await (await request.get(PATH)).text();
    expect(html).not.toMatch(/<meta name="robots"[^>]*noindex/);
    for (const [attribute, name] of [
      ['property', 'og:image'],
      ['name', 'twitter:image'],
    ]) {
      const url = html.match(
        new RegExp(`<meta ${attribute}="${name}" content="([^"]+)"`),
      )?.[1];
      const picture = await request.get(
        new URL(url!.replaceAll('&amp;', '&')).pathname,
      );
      expect(picture.headers()['content-type'], name).toBe('image/png');
      expect(html).toContain(`${name}:alt" content="Postmortem, `);
    }
    expect(await (await request.get('/lab')).text()).toContain(
      `href="${PATH}"`,
    );
  });

  test('rests on the game, on its header and on its footer', async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'phone', 'only a mouse snaps');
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
