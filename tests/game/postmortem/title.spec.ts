import type { Page } from '@playwright/test';
import { parseIncident } from '@sebald/postmortem/lib/incident';
import {
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  arrive,
  callToPlay,
  choose,
  expect,
  open,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  test,
} from './game';

const idOf = (file: unknown) => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident.id;
};

test.describe('the title', () => {
  test('opens on the title and says so', async ({ page }) => {
    const events = await recordEvents(page);
    await open(page);
    await expect.poll(events).toContainEqual({ type: 'screen', name: 'title' });
    await expect.poll(events).toContainEqual({
      type: 'game:open',
      returning: false,
    });
  });

  test('says its version, but not under a window', async ({ page }) => {
    await arrive(page);
    const title = screen(page, 'Title');
    const version = title.getByRole('paragraph').filter({ hasText: /1\.1$/ });
    await expect(version).toMatchAriaSnapshot('- paragraph: Version 1.1');
    await expect(version).toBeInViewport({ ratio: 1 });
    await open(page);
    await expect(version).toBeInViewport({ ratio: 1 });
    await choose(page, 'Options');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(version).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(version).toBeVisible();
  });

  test('opens on the call to play, which any key or a tap answers', async ({
    page,
  }, { project }) => {
    await arrive(page);
    const title = screen(page, 'Title');
    const call = callToPlay(page);
    const start = title.getByRole('button', { name: 'Start' });
    await expect(
      title.getByText(/^All characters are fictional/),
    ).toBeInViewport({ ratio: 1 });
    await expect(call).toBeInViewport({ ratio: 1 });
    await expect(start).toHaveCount(0);

    if (project.name === 'phone') {
      // Anywhere, not only on the words
      await page.touchscreen.tap(60, 480);
    } else {
      await expect(call).toHaveText('Press Enter to play');
      await page.keyboard.press('Space');
    }
    await expect(start).toBeVisible();
    await expect(call).toHaveCount(0);
    // The press that brought the menu picks nothing in it
    await expect(title).toBeVisible();

    await choose(page, 'Incidents');
    await press(
      page,
      screen(page, 'Incidents').getByRole('button', {
        name: 'Back to main menu',
      }),
    );
    await expect(start).toBeVisible();
    await expect(call).toHaveCount(0);
  });

  test('the menu keeps clear of the logo and the line at the bottom, on low windows too', async ({
    page,
  }, { project }) => {
    const sizes =
      project.name === 'phone'
        ? [
            [360, 640],
            [375, 553],
            [390, 844],
          ]
        : [
            [1024, 600],
            [1280, 640],
            [1497, 850],
          ];
    await open(page);
    const title = screen(page, 'Title');
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width: width!, height: height! });
      await expect(async () => {
        // The heading is only the name, for a screen reader; its box holds the picture
        const logo = (await title
          .getByRole('heading')
          .locator('xpath=..')
          .boundingBox())!;
        expect(logo.height).toBeGreaterThan(50);
        const menu = (await title
          .getByRole('button', { name: 'Start' })
          .locator('xpath=ancestor::*[@data-slot="window"]')
          .boundingBox())!;
        const line = (await title
          .getByText(/^All characters are fictional/)
          .boundingBox())!;
        expect(logo.y + logo.height).toBeLessThan(menu.y);
        expect(menu.y + menu.height).toBeLessThan(line.y);
      }, `${width} by ${height}`).toPass({ timeout: 5000 });
    }
  });

  test('the menu is as large as the one on Pushback’s title', async ({ page }, {
    project,
  }) => {
    // Measured on Pushback 2.0's title in the same windows, in CSS pixels
    // (a screen of another density gives both games other numbers)
    const sizes =
      project.name === 'phone'
        ? [
            { window: [402, 714], letters: 17, row: 44, width: 269.5 },
            { window: [320, 568], letters: 17, row: 44, width: 268 },
          ]
        : [
            { window: [1024, 768], letters: 14, row: 24.9, width: 235 },
            { window: [1280, 800], letters: 16, row: 27.6, width: 266 },
            { window: [1920, 1080], letters: 21, row: 36.3, width: 350 },
          ];
    await open(page);
    const row = screen(page, 'Title').getByRole('button', {
      name: 'How to play',
    });
    const menu = row.locator('xpath=ancestor::*[@data-slot="window"]');
    for (const { window, letters, row: height, width } of sizes) {
      await page.setViewportSize({ width: window[0]!, height: window[1]! });
      await expect(async () => {
        await expect(row).toHaveCSS('font-size', `${letters}px`, {
          timeout: 500,
        });
        const [line, box] = [
          (await row.boundingBox())!,
          (await menu.boundingBox())!,
        ];
        expect(Math.abs(line.height - height)).toBeLessThan(1);
        expect(Math.abs(box.width - width)).toBeLessThan(3);
      }, window.join(' by ')).toPass({ timeout: 5000 });
    }
  });

  test('sound can be switched before the game starts', async ({ page }) => {
    await arrive(page);
    const sound = screen(page, 'Title').getByRole('button', { name: /^Sound/ });
    const before = await sound.getAttribute('aria-pressed');
    await press(page, sound);
    await expect(sound).not.toHaveAttribute('aria-pressed', before!);
    await expect(callToPlay(page)).toBeVisible();
  });

  test('the first press on a menu line picks it', async ({ page }) => {
    await open(page);
    await press(
      page,
      screen(page, 'Title').getByRole('button', { name: 'Incidents' }),
    );
    await expect(screen(page, 'Incidents')).toBeVisible();
  });

  test('offers Start on a first visit, Continue once there is progress', async ({
    page,
  }) => {
    await open(page);
    await expect(
      screen(page, 'Title').getByRole('button', { name: 'Start' }),
    ).toBeVisible();

    await openWith(page, saveWith(skipOnboarding));
    await expect(
      screen(page, 'Title').getByRole('button', { name: 'Continue' }),
    ).toBeVisible();
  });

  test('how to play explains the office on pages of its own', async ({ page }, {
    project,
  }) => {
    await open(page);
    await choose(page, 'How to play');
    const guide = page.getByRole('dialog', { name: 'How to play' });
    const turnTo = async (name: string) => {
      const tab = guide.getByRole('tab', { name });
      if (project.name === 'phone') await tab.tap();
      else await page.keyboard.press('ArrowRight');
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      return guide.getByRole('tabpanel', { name });
    };
    const rules = guide.getByRole('tabpanel', { name: 'Rules' });
    for (const name of ['The goal', 'The board', 'Playing', 'Statements'])
      await expect(rules.getByRole('heading', { name })).toBeVisible();
    // Each picture stands with its rule, and only the words are read out
    const pictured = rules
      .getByRole('listitem')
      .filter({ has: page.locator('[data-slot=board-cut]') });
    await expect(pictured).toHaveCount(5);
    await expect(rules.getByText('Not beside: a wall')).toBeVisible();
    expect(await rules.ariaSnapshot()).not.toContain('Not beside');
    await expect(rules).toMatchAriaSnapshot(`
      - heading "The goal"
      - list:
        - listitem: /1\\. Find out who was alone/
    `);
    const furniture = await turnTo('Furniture');
    for (const name of ['Seats', 'Blocked', 'Things'])
      await expect(furniture.getByRole('heading', { name })).toBeVisible();
    await expect(
      furniture.getByRole('listitem').filter({ hasText: 'Beanbag' }),
    ).toBeVisible();
    const doors = await turnTo('Doors');
    for (const name of ['Windows', 'Doors and walls'])
      await expect(doors.getByRole('heading', { name })).toBeVisible();
    await expect(furniture).toBeHidden();

    await doors.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(guide).toBeHidden();
    if (project.name !== 'phone')
      await expect(
        page.getByRole('button', { name: 'How to play' }),
      ).toHaveAttribute('aria-current', 'true');
  });

  test('opens the rules and the options, and closes them again', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await open(page);

    await choose(page, 'How to play');
    const rules = page.getByRole('dialog', { name: 'How to play' });
    await expect(rules).toContainText('Every row and every column gets');
    await rules.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(rules).toBeHidden();

    await choose(page, 'Options');
    const options = page.getByRole('dialog', { name: 'Options' });
    await expect(options.getByRole('button', { name: /^Sound/ })).toBeVisible();
    await choose(page, 'Close');
    await expect(options).toBeHidden();

    await expect.poll(events).toContainEqual({ type: 'screen', name: 'how' });
    await expect
      .poll(events)
      .toContainEqual({ type: 'screen', name: 'options' });
  });

  test('the options are as wide as their rows, whatever they show', async ({
    page,
  }, { project }) => {
    test.skip(project.name === 'phone', 'a phone gives them its whole width');
    await open(page);
    await choose(page, 'Options');
    const options = page.getByRole('dialog', { name: 'Options' });
    const width = async () => (await options.boundingBox())!.width;
    const first = await width();
    expect(first).toBeLessThan(page.viewportSize()!.width / 3);
    // Sound, music, names and dots: with the cursor, switched, with a note
    for (let line = 0; line < 4; line++) {
      await page.keyboard.press('Enter');
      expect(await width()).toBe(first);
      await page.keyboard.press('ArrowDown');
      expect(await width()).toBe(first);
    }
  });

  test('the options name keys only where there are some', async ({ page }, {
    project,
  }) => {
    await open(page);
    await choose(page, 'Options');
    const key = screen(page, 'Title').getByText(
      'M mutes everything, anywhere.',
    );
    if (project.name === 'phone') await expect(key).toHaveCount(0);
    else await expect(key).toBeVisible();
    await choose(page, /^Names on the board/);
    await expect(
      screen(page, 'Title').getByText(
        project.name === 'phone'
          ? /^A name under every placed figure\.$/
          : 'A name under every placed figure. L on the board.',
      ),
    ).toBeVisible();
  });

  test('is played by keys alone', async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'keys on the desktop');
    await open(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(screen(page, 'Title')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(screen(page, 'Briefing')).toBeVisible();
  });

  test('with everything resolved it says why there is nothing to continue', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(
        skipOnboarding,
        ...INCIDENT_FILES.map(
          file => (save: Save) =>
            resolveIncident(startIncident(save, idOf(file)), idOf(file))
              ?.save ?? save,
        ),
      ),
    );
    const title = screen(page, 'Title');
    // Pressed though it is off, as a player would
    await title
      .getByRole('button', { name: 'Continue' })
      .click({ force: true });
    const note = title.getByText('Every incident is resolved.').last();
    await expect(note).toBeVisible();
    const options = title.getByRole('button', { name: 'Options' });
    const [noteBox, last] = [
      (await note.boundingBox())!,
      (await options.boundingBox())!,
    ];
    expect(
      noteBox.y >= last.y + last.height || noteBox.x >= last.x + last.width,
      'the note hides no line of the menu',
    ).toBe(true);
  });
});

test.describe('the way into the menu', () => {
  /** How many animations the game has started by script since the last call */
  const started = async (page: Page) =>
    page.evaluate(() => {
      const counter = globalThis as unknown as { started: number };
      const count = counter.started;
      counter.started = 0;
      return count;
    });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const counter = globalThis as unknown as { started: number };
      counter.started = 0;
      const { animate } = Element.prototype;
      Element.prototype.animate = function (...args) {
        counter.started++;
        return animate.apply(this, args);
      };
    });
  });

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('ends on the menu’s first line, and is not shown again on coming back', async ({
      page,
    }) => {
      await open(page);
      expect(await started(page)).toBeGreaterThan(0);
      const title = screen(page, 'Title');
      const start = title.getByRole('button', { name: 'Start' });
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document
                .getAnimations()
                .filter(animation => !(animation instanceof CSSAnimation))
                .length,
          ),
        )
        .toBe(0);
      await expect(start).toHaveAttribute('aria-current', 'true');
      await expect(title.getByText(/to play$/)).toHaveCount(1);

      await choose(page, 'Incidents');
      await press(
        page,
        screen(page, 'Incidents').getByRole('button', {
          name: 'Back to main menu',
        }),
      );
      await expect(start).toBeVisible();
      expect(await started(page)).toBe(0);
    });

    test('a press on the way counts', async ({ page }, { project }) => {
      await arrive(page);
      const incidents = screen(page, 'Title').getByRole('button', {
        name: 'Incidents',
      });
      if (project.name === 'phone') {
        await page.touchscreen.tap(60, 480);
        const box = (await incidents.boundingBox())!;
        await page.touchscreen.tap(
          box.x + box.width / 2,
          box.y + box.height / 2,
        );
      } else {
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      }
      await expect(screen(page, 'Incidents')).toBeVisible();
    });
  });

  test('with reduced motion the menu is there at once', async ({ page }) => {
    await open(page);
    expect(await started(page)).toBe(0);
  });
});
