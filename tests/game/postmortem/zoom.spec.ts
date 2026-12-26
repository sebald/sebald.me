import type { Page } from '@playwright/test';
import { parseIncident } from '@sebald/postmortem/lib/incident';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import inc001 from '../../../packages/postmortem/src/incidents/inc-001.json' with { type: 'json' };
import {
  atRest,
  cell,
  choose,
  chooseMore,
  dayOne,
  expect,
  moreMenu,
  open,
  openMore,
  openWith,
  saveWith,
  screen,
  test,
  startDayOne,
} from './game';

const incident = dayOne();
const it = incident.cast.find(({ id }) => id === 'it')!;
const placed = (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    act(emptyBoard(), { kind: 'place', member: it.id, position: [2, 3] }),
  );

/** Six rows, more than the window shows at once */
const large = (() => {
  const parsed = parseIncident(inc001);
  if (!parsed.ok) throw new Error('INC-001 does not parse');
  return parsed.incident;
})();

const onBoard = async (page: Page, save = saveWith(placed)) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const noSideways = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBe(0);

/** What the browser makes of a laptop's 1280 by 800 at a zoom of 200% */
test.use({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });

test.describe('zoomed to 200%', () => {
  test.beforeEach(({ page: _ }, { project }) => {
    test.skip(project.name === 'phone', 'a laptop’s zoom');
  });

  test('the game plays, by keyboard, without scrolling sideways', async ({
    page,
  }) => {
    await open(page);
    await noSideways(page);
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    await noSideways(page);

    await cell(page, large, [1, 1]).focus();
    for (let row = 2; row <= large.board.rowNames.length; row++) {
      await page.keyboard.press('ArrowDown');
      const at = cell(page, large, [row, 1]);
      await expect(at).toBeFocused();
      await expect(at).toBeInViewport({ ratio: 1 });
    }
  });

  test('a refusal and the ghost show in the window', async ({ page }) => {
    await onBoard(page);
    await cell(page, incident, [2, 1]).focus();
    await page.keyboard.press('2');
    await page.evaluate(() => window.scrollTo(0, 80));
    await page.keyboard.press('Enter');
    const refusal = screen(page, 'Board').getByText(
      'Uwe is already in this row.',
    );
    await expect(refusal).toBeInViewport({ ratio: 0.9 });

    // It keeps to the window's edge when the page scrolls under it
    await page.evaluate(() => window.scrollBy(0, -80));
    await expect(refusal).toBeInViewport({ ratio: 0.9 });

    await page.keyboard.press('h');
    await expect(
      screen(page, 'Board')
        .getByRole('region', { name: 'Hint' })
        .getByRole('paragraph')
        .first(),
    ).toBeInViewport({ ratio: 0.9 });
  });

  test('a dialog higher than the window scrolls by mouse', async ({ page }) => {
    await open(page);
    await choose(page, 'How to play');
    const rules = page.getByRole('dialog', { name: 'How to play' });
    const close = rules.getByRole('button', { name: 'Close' });
    await expect(rules).toBeVisible();
    await expect(close).not.toBeInViewport();
    await page.mouse.move(320, 200);
    // First the text to its end, then the page
    await expect(async () => {
      await page.mouse.wheel(0, 100);
      await expect(close).toBeInViewport({ ratio: 1, timeout: 200 });
    }).toPass();
  });

  for (const name of ['More', 'How to play', 'Options', 'Statements'])
    test(`a click beside ${name} closes it and presses nothing`, async ({
      page,
    }) => {
      await onBoard(page);
      if (name === 'Statements') await page.keyboard.press('s');
      else if (name === 'More') await openMore(page);
      else await chooseMore(page, name);
      const dialog =
        name === 'More' ? moreMenu(page) : page.getByRole('dialog', { name });
      await expect(dialog).toBeVisible();

      // Out of a screen reader's reach under the dialog, not out of a mouse's
      const hint = page
        .getByRole('group', { name: 'Actions', includeHidden: true })
        .getByRole('button', { name: /^Hint/, includeHidden: true });
      await hint.scrollIntoViewIfNeeded();
      const { x, y, width, height } = (await hint.boundingBox())!;
      await page.mouse.click(x + width / 2, y + height / 2);
      await expect(dialog).toBeHidden();
      await atRest(page);
      await expect(
        screen(page, 'Board').getByRole('region', { name: 'Hint' }),
      ).toBeHidden();
    });

  test('the page goes back to the cursor once the hint is closed', async ({
    page,
  }) => {
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    const at = cell(page, large, [1, 2]);
    await cell(page, large, [1, 1]).focus();
    await page.keyboard.press('ArrowRight');
    await expect(at).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('h');
    await expect(
      screen(page, 'Board').getByRole('region', { name: 'Hint' }),
    ).toBeVisible();
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await expect(at).not.toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(at).toBeInViewport({ ratio: 1 });
  });

  test('zooming in and out again keeps the cursor on its cell', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await onBoard(page);
    await cell(page, incident, [1, 1]).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    const at = cell(page, incident, [2, 2]);
    await expect(at).toBeFocused();
    for (const size of [
      { width: 640, height: 400 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(size);
      await expect(at).toBeFocused();
      await expect(at).toBeInViewport({ ratio: 1 });
    }
  });

  test('the line of keys is whole', async ({ page }) => {
    await onBoard(page);
    const stage = (await screen(page, 'Board').boundingBox())!;
    for (const name of ['move', 'cross out']) {
      const key = screen(page, 'Board').getByText(name, { exact: true });
      await expect(key).toBeVisible();
      const { x, width } = (await key.boundingBox())!;
      expect(x).toBeGreaterThanOrEqual(stage.x);
      expect(x + width).toBeLessThanOrEqual(stage.x + stage.width);
    }
  });

  test('fullscreen, the last button is still in reach', async ({ page }) => {
    await onBoard(page);
    await page.keyboard.press('Shift');
    await page.evaluate(() =>
      document.querySelector('[data-fullscreen-root]')!.requestFullscreen(),
    );
    await expect
      .poll(() =>
        page.evaluate(() => [!!document.fullscreenElement, window.innerHeight]),
      )
      .toEqual([true, 400]);
    const last = screen(page, 'Board').getByRole('button', { name: /^More/ });
    await last.focus();
    await expect(last).toBeInViewport({ ratio: 1 });
  });
});

test.describe('zoomed to 125%', () => {
  test.use({ viewport: { width: 819, height: 614 }, deviceScaleFactor: 1.25 });

  // With one device pixel for each of the art's they were 38 CSS pixels wide,
  // and their names too small to read
  test('the faces beside the board keep their size', async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'phone', 'a laptop’s zoom');
    await onBoard(page);
    const faces = screen(page, 'Board')
      .getByRole('group', { name: 'Cast', exact: true })
      .getByRole('button');
    const { width } = (await faces.first().boundingBox())!;
    expect(width).toBeGreaterThan(60);
  });
});

test.describe('zoomed to 125% on a 1x screen', () => {
  test.use({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1.25 });

  test('six faces fill their tiles', async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'a laptop’s zoom');
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    const frames = screen(page, 'Board')
      .getByRole('group', { name: 'Cast', exact: true })
      .locator('[data-slot=sprite]');
    // The board settles its layout first; an object's picture has air around it
    await expect
      .poll(() =>
        frames.evaluateAll(all =>
          all
            .slice(0, 5)
            .map(
              frame =>
                frame.firstElementChild!.getBoundingClientRect().width >=
                frame.getBoundingClientRect().width - 1,
            ),
        ),
      )
      .toEqual(Array(5).fill(true));
  });
});

test.describe('a laptop’s 1280 by 800 on a 2x screen', () => {
  test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

  // Half a CSS pixel short of it, they were drawn a quarter smaller
  test('six faces have four device pixels for each of the art’s', async ({
    page,
  }, { project }) => {
    test.skip(project.name === 'phone', 'a laptop');
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    const art = screen(page, 'Board')
      .getByRole('group', { name: 'Cast', exact: true })
      .locator('[data-slot=sprite] > *')
      .first();
    // 48 of them, two CSS pixels each
    await expect.poll(async () => (await art.boundingBox())!.width).toBe(96);
  });
});
