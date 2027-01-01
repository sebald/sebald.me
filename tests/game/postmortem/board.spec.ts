import type { Browser, Locator, Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { goalText } from '@sebald/postmortem/lib/ending';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';
import { namedIn } from '@sebald/postmortem/lib/named';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import inc001 from '../../../packages/postmortem/src/incidents/inc-001.json' with { type: 'json' };
import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import { ROOM_SIGNS } from '../../../packages/postmortem/src/ui/room-signs';
import {
  atRest,
  castMember,
  cell,
  choose,
  crossTool,
  chooseMore,
  dayOne,
  expect,
  longPress,
  looksDifferent,
  moreLine,
  moreMenu,
  open,
  openMore,
  openStatements,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
  touching,
  startDayOne,
  reload,
  faceOf,
  plateOf,
} from './game';

const incident = dayOne();
const member = (id: string) => incident.cast.find(m => m.id === id)!;
const it_ = member('it');
const jo = member('jo');

const SOFA: Position = [4, 2];
const IT_CELL: Position = [2, 3];
const FRIDGE: Position = [1, 2];
const FLOOR: Position = [3, 3];

const started = (save: Save) => startDayOne(save);

const placed = (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    act(emptyBoard(), { kind: 'place', member: it_.id, position: IT_CELL }),
  );

const solved = (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    [...incident.solution].reduce(
      (board, [id, position]) =>
        act(board, { kind: 'place', member: id, position }),
      emptyBoard(),
    ),
  );

const incidents = INCIDENT_FILES.map(file => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
});

/** Solves what comes before the incident at `index`, which is locked until then */
const solvedBefore = (index: number) =>
  incidents.slice(1, index).map(
    ({ id }) =>
      (save: Save) =>
        resolveIncident(startIncident(save, id), id)?.save ?? save,
  );

/** The most letters a card of its cast row can show: a name's last word, or something shorter ("Prod") */
const mostLetters = ({ cast }: (typeof incidents)[number]) =>
  Math.max(...cast.map(({ name }) => name.split(' ').at(-1)!.length));

/** By size of cast, in each the longest names first */
const castRows = Map.groupBy(
  incidents.toSorted((a, b) => mostLetters(b) - mostLetters(a)),
  ({ cast }) => cast.length,
);

const onBoard = async (page: Parameters<typeof choose>[0], save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const action = (page: Parameters<typeof choose>[0], name: string) =>
  screen(page, 'Board')
    .getByRole('group', { name: 'Actions' })
    .getByRole('button', { name: new RegExp(`${name}(, \\d+ in all)?$`) });

const boardIn = async (page: Parameters<typeof choose>[0]) =>
  (await storedSave(page)).incidents['INC-000']?.current?.board;

const statementLines = (page: Parameters<typeof choose>[0]) =>
  screen(page, 'Board')
    .getByRole('list', { name: 'Statements' })
    .getByRole('listitem');

/** The statements a player sees whole, in the list's own window */
const wholeLines = (page: Page) =>
  screen(page, 'Board')
    .getByRole('list', { name: 'Statements' })
    .evaluate(list => {
      const { top, bottom } = list.getBoundingClientRect();
      return [...list.querySelectorAll('[data-point]')]
        .filter(line => {
          const box = line.getBoundingClientRect();
          return box.top >= top - 1 && box.bottom <= bottom + 1;
        })
        .map(line => line.textContent);
    });

/**
 * A finger drawn over the list, `by` pixels up from its middle or from
 * `start` below its top, step by step: `Input.synthesizeScrollGesture`
 * never moves it in Chromium on Linux
 */
const swipe = async (list: Locator, by: number, start?: number) => {
  const page = list.page();
  const cdp = await page.context().newCDPSession(page);
  const { x, y, width, height } = (await list.boundingBox())!;
  const finger = (moved: number) => [
    { x: x + width / 2, y: y + (start ?? height / 2) - moved },
  ];
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: finger(0),
  });
  const steps = 9;
  for (let step = 1; step <= steps; step++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: finger((by * step) / steps),
    });
    await page.waitForTimeout(16);
  }
  // Resting before it lifts, so the list isn't flung
  await page.waitForTimeout(100);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await page.waitForTimeout(300);
  await cdp.detach();
};

/** An iPhone SE with its browser's bars */
const shortPhone = (browser: Browser, baseURL: string) =>
  browser.newPage({
    viewport: { width: 375, height: 553 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    baseURL,
  });

/** On that incident's board, everything before it solved */
const playOn = async (page: Page, id: Incident['id']) => {
  const index = incidents.findIndex(incident => incident.id === id);
  await onBoard(
    page,
    saveWith(skipOnboarding, ...solvedBefore(index), save =>
      startIncident(save, id),
    ),
  );
  await atRest(page);
  return incidents[index]!;
};

test.describe('the board', () => {
  test('Continue resumes the board in progress from the save', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    await expect(cell(page, incident, IT_CELL)).toHaveAccessibleName(/, Uwe$/);
    await expect(castMember(page, 'Uwe')).toHaveAccessibleName(/placed$/);
  });

  test('a press just above a cell belongs to the one there, whoever’s head it hits', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    const [row, column] = IT_CELL;
    const above = cell(page, incident, [row - 1, column]);
    const { width, height } = (await above.boundingBox())!;
    const at = { x: width / 2, y: height - 2 };
    await press(page, castMember(page, 'Jo'));
    if (test.info().project.use.hasTouch) await above.tap({ position: at });
    else await above.click({ position: at });
    // On Uwe they would be selected instead of Jo
    await expect(castMember(page, 'Jo')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('shows every name in the cast row, and a statement of the selected person', async ({
    page,
  }) => {
    await onBoard(page, saveWith(started));
    const castRow = screen(page, 'Board').getByRole('group', { name: 'Cast' });
    for (const name of ['Uwe', 'Finn', 'Jo', 'Laptop'])
      await expect(castRow.getByText(name, { exact: true })).toBeVisible();
    await press(page, castMember(page, 'Jo'));
    await expect(
      statementLines(page).filter({ hasText: 'Jo was sitting on the sofa.' }),
    ).toBeVisible();
  });

  test('a refusal says why beside the cell, never over who is the reason, and only after a press', async ({
    page,
  }, { project }) => {
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Jo'));
    const at = (row: number, column: number) =>
      cell(page, incident, [row, column]);
    const [row, column] = IT_CELL;
    const message = screen(page, 'Board').getByText(
      /^Uwe is already in this|^Nobody sits on/,
    );
    const boxOf = async (locator: Locator) => (await locator.boundingBox())!;
    let refusals = 0;
    for (let n = 1; n <= incident.board.rowNames.length; n++)
      for (const target of [
        [row, n],
        [n, column],
      ] as const) {
        if (target[0] === row && target[1] === column) continue;
        const pressed = at(...target);
        if (project.name !== 'phone') {
          await pressed.hover();
          await expect(message).toHaveCount(0);
        }
        await press(page, pressed);
        await expect(message).toBeVisible();
        await atRest(page);
        const isUwe = (await message.textContent())!.startsWith('Uwe');
        if (isUwe) refusals += 1;
        const label = await boxOf(message);
        // The figure, whose head stands in the cell above
        const uwe = await boxOf(at(row, column).locator('[data-figure]'));
        const apart =
          label.x >= uwe.x + uwe.width ||
          uwe.x >= label.x + label.width ||
          label.y >= uwe.y + uwe.height ||
          uwe.y >= label.y + label.height;
        expect(apart || !isUwe, `over Uwe from ${target.join(', ')}`).toBe(
          true,
        );
        const board = await boxOf(page.getByRole('grid'));
        expect(label.x).toBeGreaterThanOrEqual(0);
        expect(label.x + label.width).toBeLessThanOrEqual(
          page.viewportSize()!.width,
        );
        expect(label.y).toBeLessThan(board.y + board.height + label.height);
        // The grid takes the arrows itself, and the label goes all the same
        await page.keyboard.press('ArrowDown');
        await expect(message).toHaveCount(0);
      }
    expect(refusals).toBeGreaterThan(2);
  });

  test(
    'selecting someone moves no statement',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      await atRest(page);
      const lines = statementLines(page);
      const places = () =>
        lines.evaluateAll(all =>
          all.map(line => {
            const { top, height } = line.getBoundingClientRect();
            return [line.textContent, Math.round(top), Math.round(height)];
          }),
        );
      const before = await places();
      expect(before.length).toBeGreaterThan(2);
      for (const name of ['Uwe', 'Finn', 'Jo', 'Laptop']) {
        await press(page, castMember(page, name));
        await atRest(page);
        expect(await places(), name).toEqual(before);
      }
    },
  );

  test(
    'on a phone the statements stay while one of the selected person is in sight and as many show as can, else they go to one of theirs',
    { tag: '@phone-only' },
    async ({ page }) => {
      const { cast, clues } = incidents.find(({ id }) => id === 'INC-001')!;
      await onBoard(
        page,
        saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
      );
      await atRest(page);
      for (const { id, name } of [...cast, ...cast.toReversed()]) {
        const before = await wholeLines(page);
        const about = clues
          .filter(clue => namedIn(clue).includes(id))
          .map(({ text }) => text);
        await press(page, castMember(page, name));
        await atRest(page);
        const after = await wholeLines(page);
        expect(
          after.some(text => about.includes(text)),
          name,
        ).toBe(true);
        if (
          before.some(text => about.includes(text)) &&
          after.length <= before.length
        )
          expect(after, name).toEqual(before);
        // In the incident's order, none left out in between
        const texts = clues.map(({ text }) => text);
        const from = texts.indexOf(after[0]!);
        expect(after).toEqual(texts.slice(from, from + after.length));
      }
    },
  );

  test(
    'a statement keeps the keyboard’s focus and stays in sight, whoever is selected',
    { tag: '@desktop-only' },
    async ({ page }) => {
      // So low that two of its statements don't fit, with or without a hint
      await page.setViewportSize({ width: 770, height: 460 });
      const { cast, clues } = await playOn(page, 'INC-018');
      const last = clues.at(-1)!;
      const keyOf = (id: string) =>
        String(cast.findIndex(someone => someone.id === id) + 1);
      await page.keyboard.press(keyOf(last.subject));
      await expect(
        screen(page, 'Board').getByRole('button', { name: /^All statements/ }),
      ).toBeVisible();
      const box = statementLines(page).getByRole('button', {
        name: last.text,
        exact: true,
      });
      await box.focus();
      await page.keyboard.press('h');
      for (const { id } of cast) {
        await page.keyboard.press(keyOf(id));
        await expect(box).toBeFocused();
        // In the list, not in the window: the page may still be scrolling
        await expect
          .poll(() =>
            box.evaluate(button => {
              const line = button.closest('li')!.getBoundingClientRect();
              const list = button.closest('ul')!.getBoundingClientRect();
              return line.top >= list.top - 1 && line.bottom <= list.bottom + 1;
            }),
          )
          .toBe(true);
      }
      await page.keyboard.press('Enter');
      await expect(box).toHaveAttribute('aria-pressed', 'true');
    },
  );

  test('a statement looked at lays sheets where it is about, but a hint’s stay its own', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    const look = async (text: string) => {
      const words = statementLines(page)
        .filter({ hasText: text })
        .getByText(text.split(' ').at(-1)!);
      await ((await touching(page)) ? words.tap() : words.hover());
    };
    /** The cells with a sheet, by their place on the board */
    const seen = () =>
      page
        .locator('[data-slot=floor-sheet]')
        .evaluateAll(sheets =>
          sheets.flatMap((e, i) =>
            getComputedStyle(e).opacity === '1' ? [i] : [],
          ),
        );
    await atRest(page);
    expect(await seen()).toEqual([]);

    await look('Jo was sitting on the sofa.');
    await expect.poll(seen).toHaveLength(1);
    const sofa = await seen();
    if (await touching(page)) await look('Jo was sitting on the sofa.');
    else await page.mouse.move(0, 0);
    await expect.poll(seen).toEqual([]);

    await press(page, action(page, 'Hint'));
    await atRest(page);
    await expect.poll(seen).toHaveLength(1);
    const pointedAt = await seen();
    expect(pointedAt).not.toEqual(sofa);
    await look('Jo was sitting on the sofa.');
    // Longer than it takes to come
    await page.waitForTimeout(500);
    expect(await seen()).toEqual(pointedAt);
  });

  test(
    'a tap on a statement shows its people, a tap on its box ticks it',
    { tag: '@phone-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(placed));
      await press(page, castMember(page, 'Uwe'));
      await atRest(page);
      const line = statementLines(page).filter({
        hasText: 'Uwe was by a window.',
      });
      const box = line.getByRole('button', {
        name: 'Uwe was by a window.',
        exact: true,
      });
      const figure = cell(page, incident, IT_CELL);
      await page.waitForLoadState('networkidle');
      const plain = await figure.screenshot();
      const pointedAt = async () =>
        looksDifferent(page, plain, await figure.screenshot());

      await line.getByText('window.').tap();
      await expect.poll(pointedAt).toBe(true);
      await expect(box).toHaveAttribute('aria-pressed', 'false');
      await line.getByText('window.').tap();
      await expect.poll(pointedAt).toBe(false);

      await box.tap();
      await expect(box).toHaveAttribute('aria-pressed', 'true');
      expect(await pointedAt()).toBe(false);
    },
  );

  test(
    'on a short phone a statement of whoever is picked is whole, and a refusal leaves it in sight',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      // Names of two words, and statements of three lines
      for (const id of ['INC-001', 'INC-004', 'INC-011', 'INC-044'] as const) {
        const page = await shortPhone(browser, project.use.baseURL!);
        const { cast, clues } = await playOn(page, id);
        const list = screen(page, 'Board').getByRole('list', {
          name: 'Statements',
        });
        for (const { id: someone, name } of cast) {
          await press(page, castMember(page, name));
          const about = clues
            .filter(clue => namedIn(clue).includes(someone))
            .map(({ text }) => text);
          const whole = await wholeLines(page);
          expect(
            whole.some(text => about.includes(text)),
            `${id}, ${name}`,
          ).toBe(true);
        }
        const before = await wholeLines(page);
        await press(
          page,
          page.getByRole('gridcell', { name: /, desk/ }).first(),
        );
        const message = screen(page, 'Board').getByText(
          'Nobody sits on a desk.',
        );
        await expect(message).toBeVisible();
        const { y, height } = (await message.boundingBox())!;
        expect(y + height).toBeLessThan((await list.boundingBox())!.y);
        expect(await wholeLines(page)).toEqual(before);
        await page.close();
      }
    },
  );

  test(
    'the incidents with the longest statements show as many of them as before the building filled the width',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      const page = await browser.newPage({
        viewport: { width: 360, height: 640 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        baseURL: project.use.baseURL,
      });
      // Whose pick needs a line of three between two others, and had all three
      for (const [id, nth] of [
        ['INC-007', 5],
        ['INC-011', 5],
        ['INC-026', 2],
      ] as const) {
        const { cast } = await playOn(page, id);
        for (const { name } of cast.slice(0, nth + 1))
          await press(page, castMember(page, name));
        await atRest(page);
        expect((await wholeLines(page)).length, id).toBeGreaterThanOrEqual(3);
      }
      await page.close();
    },
  );

  test(
    'on a short phone the finger reaches every statement, the question over them too, and nothing but a pick moves them back',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      const page = await shortPhone(browser, project.use.baseURL!);
      const last = await playOn(page, 'INC-045');
      const list = screen(page, 'Board').getByRole('list', {
        name: 'Statements',
      });
      const first = last.cast[0]!;
      await press(page, castMember(page, first.name));
      const seen = new Set<string>();
      for (let i = 0; i < 2 * last.clues.length; i++) {
        for (const text of await wholeLines(page)) seen.add(text);
        await swipe(list, 45);
      }
      expect([...seen].toSorted()).toEqual(
        last.clues.map(({ text }) => text).toSorted(),
      );

      // A tick draws the list again, and leaves it where the finger did
      const there = await wholeLines(page);
      await press(
        page,
        statementLines(page)
          .filter({ hasText: there[0]! })
          .getByRole('button', { name: there[0]!, exact: true }),
      );
      await expect(
        statementLines(page).locator('button[aria-pressed=true]').first(),
      ).toBeAttached();
      expect(await wholeLines(page)).toEqual(there);

      await swipe(list, -2000);
      const question = list.getByText(goalText(last), { exact: true });
      await expect(question).toBeInViewport({ ratio: 0.95 });
      await page.close();
    },
  );

  test.describe('statement rail', { tag: '@phone-only' }, () => {
    test.use({ viewport: { width: 402, height: 714 }, deviceScaleFactor: 2 });

    test.beforeEach(async ({ page }) => {
      await playOn(page, 'INC-034');
    });

    const listOf = (page: Page) =>
      screen(page, 'Board').getByRole('list', { name: 'Statements' });
    const railOf = (page: Page) => listOf(page).locator('+ [aria-hidden=true]');
    const directions = async (page: Page) =>
      railOf(page).evaluate(rail => {
        const [up, track, down] = rail.children;
        const lit = (arrow: Element) =>
          getComputedStyle(arrow).color !==
          getComputedStyle(track!).backgroundColor;
        return [lit(up!), lit(down!)];
      });

    test('lights the directions with statements to read at the top, middle and end', async ({
      page,
    }) => {
      const list = listOf(page);
      await swipe(list, -2000);
      expect(await directions(page)).toEqual([false, true]);
      await swipe(list, 80);
      expect(await directions(page)).toEqual([true, true]);
      await swipe(list, 2000);
      expect(await directions(page)).toEqual([true, false]);
    });

    test('picking Lena leaves the last statement whole and the down arrow dim', async ({
      page,
    }) => {
      await press(page, castMember(page, 'Lena'));
      await atRest(page);
      const cut = await listOf(page).evaluate(
        list =>
          list.lastElementChild!.getBoundingClientRect().bottom -
          list.getBoundingClientRect().bottom,
      );
      expect(cut).toBeLessThanOrEqual(1);
      expect(await directions(page)).toEqual([true, false]);
    });

    test('a hint lowers the rail with the visible part of the list', async ({
      page,
    }) => {
      await press(page, action(page, 'Hint'));
      const hint = page.getByRole('region', { name: 'Hint' });
      await expect(hint).toBeVisible();
      await atRest(page);
      const edge = await listOf(page).evaluate(
        list =>
          list.getBoundingClientRect().top +
          parseFloat(getComputedStyle(list).paddingTop),
      );
      const bubble = (await hint.boundingBox())!;
      expect(bubble.y + bubble.height).toBeGreaterThan(
        (await listOf(page).boundingBox())!.y,
      );
      const rail = railOf(page);
      expect((await rail.boundingBox())!.y).toBeGreaterThanOrEqual(
        Math.max(edge, bubble.y + bubble.height),
      );
      const fractions = await rail.evaluate(element => {
        const list = element.previousElementSibling!;
        const track = element.children[1]!;
        const top = element.getBoundingClientRect().top;
        const height =
          list.scrollTop +
          list.lastElementChild!.getBoundingClientRect().bottom -
          top;
        return {
          shown:
            track.firstElementChild!.getBoundingClientRect().height /
            track.getBoundingClientRect().height,
          visible: (list.getBoundingClientRect().bottom - top) / height,
        };
      });
      expect(fractions.shown).toBeCloseTo(fractions.visible, 2);
    });
  });

  test(
    'on a short phone a finger under the last whole statement scrolls the list, and a tap there does nothing',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      const page = await shortPhone(browser, project.use.baseURL!);
      await playOn(page, 'INC-034');
      const list = screen(page, 'Board').getByRole('list', {
        name: 'Statements',
      });
      // Where the next statement lies, unseen
      const strip = await list.evaluate(ul => {
        const { top, bottom } = ul.getBoundingClientRect();
        const next = [...ul.querySelectorAll('[data-point]')]
          .map(line => line.getBoundingClientRect())
          .find(line => line.bottom > bottom + 1)!;
        return {
          height: bottom - next.top,
          middle: (next.top + bottom) / 2 - top,
        };
      });
      expect(strip.height).toBeGreaterThan(8);

      const { width } = (await list.boundingBox())!;
      const scrolled = () => list.evaluate(ul => ul.scrollTop);
      const before = await scrolled();
      // Its tick button, then its words
      for (const x of [20, width / 2]) {
        const { x: left, y: top } = (await list.boundingBox())!;
        await page.touchscreen.tap(left + x, top + strip.middle);
        await page.waitForTimeout(300);
        await expect(list.locator('[aria-pressed=true]')).toHaveCount(0);
        await expect(list.locator('[data-looked]')).toHaveCount(0);
        expect(await scrolled()).toBe(before);
      }

      await swipe(list, 45, strip.middle);
      expect(await scrolled()).toBeGreaterThan(before + 20);
      await page.close();
    },
  );

  test(
    'a statement higher than its list starts with its first word and goes on under the finger',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      const page = await shortPhone(browser, project.use.baseURL!);
      const { clues, cast } = await playOn(page, 'INC-004');
      const { subject } = clues.toSorted(
        (a, b) => b.text.length - a.text.length,
      )[0]!;
      // Within a browser's bars, so the building stays and the list gives way
      await page.setViewportSize({ width: 375, height: 520 });
      const list = screen(page, 'Board').getByRole('list', {
        name: 'Statements',
      });
      await press(
        page,
        castMember(page, cast.find(({ id }) => id === subject)!.name),
      );
      const top = () =>
        list.evaluate(ul => {
          const edge = ul.getBoundingClientRect().top;
          return Math.min(
            ...[...ul.querySelectorAll('[data-about]')].map(line =>
              Math.abs(line.getBoundingClientRect().top - edge),
            ),
          );
        });
      await expect.poll(top).toBeLessThan(1);
      expect(await list.evaluate(ul => ul.clientHeight)).toBeGreaterThan(20);
      const before = await list.evaluate(ul => ul.scrollTop);
      await list.evaluate(ul => ul.scrollBy(0, 15));
      expect(await list.evaluate(ul => ul.scrollTop)).toBeGreaterThan(before);
      await page.close();
    },
  );

  test(
    'the building is as wide as a phone, or a little less where a statement would be lost',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      for (const [width, height, deviceScaleFactor, cellWidth, free] of [
        [375, 553, 2, 57.7, 14.5],
        [360, 640, 3, 56.9, 4.7],
        [390, 664, 3, 62.4, 0],
        [402, 714, 3, 64.3, 0],
        [411, 778, 2.625, 65, 4.9],
        [411, 802, 2.625, 65.8, 0],
        [430, 739, 3, 68.8, 0],
      ] as const) {
        const page = await browser.newPage({
          viewport: { width, height },
          deviceScaleFactor,
          isMobile: true,
          hasTouch: true,
          baseURL: project.use.baseURL,
        });
        const size = `${width}x${height}`;
        await openWith(
          page,
          saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
        );
        await choose(page, 'Continue');
        const board = screen(page, 'Board');
        const first = board.getByRole('gridcell').first();
        await expect(first).toBeVisible();
        const cellBox = (await first.boundingBox())!;
        expect(Math.abs(cellBox.width - cellWidth), size).toBeLessThan(0.4);
        const walls = (await board.locator('[data-plan]').boundingBox())!;
        const left = walls.x;
        const right = width - walls.x - walls.width;
        // Half a device pixel at most, to stand on whole ones
        expect(Math.abs(left - free / 2), size).toBeLessThan(1);
        expect(Math.abs(right - free / 2), size).toBeLessThan(1);
        await page.close();
      }
    },
  );

  test(
    'on every phone the target says so without scrolling, and every face and the X are as large as a thumb',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      for (const [width, height, deviceScaleFactor, names] of [
        [375, 553, 2, false],
        [360, 640, 3, true],
        [390, 664, 3, true],
        [411, 778, 2.625, true],
        [430, 739, 3, true],
      ] as const) {
        const page = await browser.newPage({
          viewport: { width, height },
          deviceScaleFactor,
          isMobile: true,
          hasTouch: true,
          baseURL: project.use.baseURL,
        });
        const size = `${width}x${height}`;
        await openWith(
          page,
          saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
        );
        await choose(page, 'Continue');
        const row = screen(page, 'Board').getByRole('group', { name: 'Cast' });
        const portraits = screen(page, 'Board')
          .getByRole('group', { name: 'Put on the board' })
          .locator('[data-slot=portrait]');
        await expect(portraits).toHaveCount(7);
        for (const portrait of await portraits.all()) {
          const box = (await portrait.boundingBox())!;
          expect(box.width, size).toBeGreaterThanOrEqual(44);
          expect(box.height, size).toBeGreaterThanOrEqual(44);
          expect(box.x, size).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width, size).toBeLessThanOrEqual(width);
        }
        const face = (await portraits.nth(5).boundingBox())!;
        const plate = plateOf(faceOf(row, /, the target/));
        await expect(plate).toHaveText('Yoghurt');
        const box = (await plate.boundingBox())!;
        expect(box.x, size).toBeGreaterThanOrEqual(face.x - 0.1);
        expect(box.x + box.width, size).toBeLessThanOrEqual(
          face.x + face.width + 0.1,
        );
        // Across the face's lower edge, or whole on it where nobody else has a name
        const edge = face.y + face.height;
        expect(
          Math.abs(box.y + (names ? box.height / 2 : box.height) - edge),
          size,
        ).toBeLessThanOrEqual(1);
        await expect(row.locator('[data-slot=nameplate]')).toHaveCount(
          names ? 6 : 1,
        );
        await expect(
          screen(page, 'Board').getByRole('button', { name: /^X.*cross out/ }),
        ).toBeVisible();
        await page.close();
      }
    },
  );

  test(
    'Day One’s cells are as large as every other incident’s',
    { tag: '@phone-only' },
    async ({ page }) => {
      const widthOn = async (save: Save) => {
        await onBoard(page, save);
        const first = screen(page, 'Board').getByRole('gridcell').first();
        return (await first.boundingBox())!.width;
      };
      const small = await widthOn(saveWith(started));
      const large = await widthOn(
        saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
      );
      expect(small).toBeCloseTo(large, 1);
    },
  );

  test(
    'the building keeps its size while the browser’s bars come and go',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      // As many statements as before the building filled the width, on the page it becomes
      for (const [from, to, statements] of [
        [802, 778, 5],
        [778, 802, 2],
      ] as const) {
        const page = await browser.newPage({
          viewport: { width: 411, height: from },
          deviceScaleFactor: 2.625,
          isMobile: true,
          hasTouch: true,
          baseURL: project.use.baseURL,
        });
        await openWith(
          page,
          saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
        );
        await choose(page, 'Continue');
        const plan = screen(page, 'Board').locator('[data-plan]');
        const widthNow = async () => (await plan.boundingBox())!.width;
        const opened = await widthNow();
        await page.setViewportSize({ width: 411, height: to });
        await atRest(page);
        await page.waitForTimeout(300);
        expect(await widthNow(), `${from} to ${to}`).toBe(opened);
        // Who is picked as it opens comes last: until then the question is in sight
        const [first, ...others] = incidents.find(
          ({ id }) => id === 'INC-001',
        )!.cast;
        for (const { name } of [...others, first!]) {
          await press(page, castMember(page, name));
          await atRest(page);
          expect(
            (await wholeLines(page)).length,
            `${from} to ${to}, ${name}`,
          ).toBeGreaterThanOrEqual(statements);
        }
        // That much lower it is another window
        await page.setViewportSize({ width: 411, height: 650 });
        await expect.poll(widthNow).not.toBe(opened);
        await page.close();
      }
    },
  );

  test('every room wears its name, and goes on doing so as people arrive', async ({
    page,
  }) => {
    const result = parseIncident(inc001);
    if (!result.ok) throw new Error(result.errors.join());
    const { rooms, size } = result.incident.board;
    const everyone = [...result.incident.solution].slice(1);
    for (const people of [[], everyone]) {
      await openWith(
        page,
        saveWith(
          skipOnboarding,
          save => startIncident(save, 'INC-001'),
          save =>
            keepBoard(
              save,
              'INC-001',
              people.reduce(
                (board, [member, position]) =>
                  act(board, { kind: 'place', member, position }),
                emptyBoard(),
              ),
            ),
        ),
      );
      await choose(page, 'Continue');
      const plan = screen(page, 'Board');
      await expect(plan.getByRole('gridcell')).toHaveCount(size * size);
      for (const { kind } of rooms) {
        const sign = plan
          .locator('[data-slot=room-sign]')
          .filter({ hasText: ROOM_SIGNS[kind].name });
        await expect(sign).toBeVisible();
        await expect(sign).toHaveCSS('opacity', '1');
      }
    }
  });

  test('a name on the board is one line under its figure and covers nobody, the target’s in brass', async ({
    page,
  }) => {
    const result = parseIncident(inc001);
    if (!result.ok) throw new Error(result.errors.join());
    const { cast, solution, target } = result.incident;
    await onBoard(
      page,
      saveWith(
        skipOnboarding,
        save => startIncident(save, 'INC-001'),
        save =>
          keepBoard(
            save,
            'INC-001',
            // Without Jo, or the ghost would ask who it was
            [...solution]
              .filter(([member]) => member !== 'jo')
              .reduce(
                (board, [member, position]) =>
                  act(board, { kind: 'place', member, position }),
                emptyBoard(),
              ),
          ),
      ),
    );
    const grid = screen(page, 'Board').getByRole('grid');
    const plates = grid.locator('[data-slot=nameplate]');
    await expect(plates).toHaveCount(0);
    await page.keyboard.press('l');
    await expect(plates).toHaveCount(cast.length - 1);
    await atRest(page);
    const figures = await grid.locator('[data-figure]').evaluateAll(all =>
      all.map(figure => {
        const { top, bottom, left, right } = figure.getBoundingClientRect();
        const { figure: id } = (figure as HTMLElement).dataset;
        return { id, top, bottom, left, right };
      }),
    );
    const signs = await page.locator('[data-slot=room-sign]').evaluateAll(all =>
      all.map(sign => {
        const { top, bottom, left, right } = sign.getBoundingClientRect();
        return { top, bottom, left, right };
      }),
    );
    const colours = new Map<string, string>();
    for (const [name, id] of [
      ['Yoghurt', 'yoghurt'],
      ['Leni', 'leni'],
      ['Nadia', 'nadia'],
      ['Walter', 'boss'],
      ['Bo', 'bo'],
    ] as const) {
      const plate = plates.filter({ hasText: new RegExp(`^${name}$`) });
      await expect(plate).toHaveCount(1);
      const { top, bottom, left, right, letters, colour } =
        await plate.evaluate(element => {
          const box = element.firstElementChild!;
          const { top, bottom, left, right } = box.getBoundingClientRect();
          return {
            top,
            bottom,
            left,
            right,
            letters: parseFloat(getComputedStyle(box).fontSize),
            colour: getComputedStyle(box.firstElementChild!).backgroundColor,
          };
        });
      expect(bottom - top, `${name}, one line`).toBeLessThan(letters * 2);
      colours.set(id, colour);
      const over = (box: (typeof signs)[number]) =>
        right - 0.5 > box.left && left + 0.5 < box.right
          ? Math.max(0, Math.min(bottom, box.bottom) - Math.max(top, box.top))
          : 0;
      for (const sign of signs) expect(over(sign), name).toBeLessThan(1);
      for (const figure of figures) {
        const height = figure.bottom - figure.top;
        // On a phone Walter's name stands on the front wall's sign, over his legs
        const most = id === 'boss' && figure.id === 'boss' ? height / 3 : 1;
        expect(over(figure), `${name} over ${figure.id}`).toBeLessThan(most);
      }
    }
    expect(colours.get(target)).not.toBe(colours.get('leni'));
    expect(new Set(colours.values()).size).toBe(2);
  });

  test(
    'a statement’s box is easy to hit with a finger',
    { tag: '@phone-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      for (const [width, height] of [
        [360, 640],
        [375, 667],
        [430, 932],
      ] as const) {
        await page.setViewportSize({ width, height });
        await atRest(page);
        const boxes = await statementLines(page).evaluateAll(lines =>
          lines.map(line => {
            const { x, y, width, height } = line
              .querySelector('button')!
              .getBoundingClientRect();
            return { x, y, width, height };
          }),
        );
        for (const [i, box] of boxes.entries()) {
          expect(box.width).toBeGreaterThanOrEqual(43.9);
          expect(box.height).toBeGreaterThanOrEqual(43.9);
          if (i > 0)
            expect(box.y).toBeGreaterThanOrEqual(
              boxes[i - 1]!.y + boxes[i - 1]!.height - 0.1,
            );
        }
      }
    },
  );

  test('a name in a statement says where that person is; a click on it ticks the line, a tap points', async ({
    page,
  }, { project }) => {
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Uwe'));
    const statements = screen(page, 'Board').getByRole('list', {
      name: 'Statements',
    });
    const [row, column] = IT_CELL;
    const itName = statements.getByRole('button', { name: /^Uwe: / }).first();
    await expect(itName).toHaveAccessibleName(
      `Uwe: ${incident.board.rowNames[row - 1]}, ${incident.board.columnNames[column - 1]}`,
    );
    await press(page, castMember(page, 'Jo'));
    const joName = statements
      .getByRole('button', { name: 'Jo: not placed' })
      .first();
    const line = statements.getByRole('button', {
      name: 'Jo was sitting on the sofa.',
    });
    const pointed = page
      .locator('[aria-live]')
      .filter({ hasText: 'Jo: not placed' });
    if (project.name === 'phone') {
      await press(page, joName);
      await expect(pointed).toBeAttached();
      await expect(line).toHaveAttribute('aria-pressed', 'false');
      return;
    }
    await joName.click();
    await expect(line).toHaveAttribute('aria-pressed', 'true');
    await joName.click();
    await expect(line).toHaveAttribute('aria-pressed', 'false');
    // As a screen reader presses it: a click without a pointer
    await joName.evaluate((name: HTMLElement) => name.click());
    await expect(pointed).toBeAttached();
    await expect(line).toHaveAttribute('aria-pressed', 'false');
  });

  test('its bar keeps every action on one line, whatever the size of the screen', async ({
    page,
  }, { project }) => {
    const sizes =
      project.name === 'phone'
        ? [
            [360, 640],
            [375, 667],
            [412, 839],
            [430, 932],
          ]
        : [
            [770, 560],
            [880, 620],
            [1280, 800],
            [1920, 1080],
          ];
    const actions = screen(page, 'Board')
      .getByRole('group', { name: 'Actions' })
      .getByRole('button');
    const heights = new Map<string, number[]>();
    for (const save of [started, solved]) {
      await openWith(page, saveWith(save));
      await choose(page, 'Continue');
      for (const [width, height] of sizes as [number, number][]) {
        await page.setViewportSize({ width, height });
        await expect(actions).toHaveCount(4);
        await expect(async () => {
          const stage = (await screen(page, 'Board').boundingBox())!;
          const boxes = await Promise.all(
            (await actions.all()).map(
              async button => (await button.boundingBox())!,
            ),
          );
          for (const [i, box] of boxes.entries()) {
            expect(box.width).toBeGreaterThanOrEqual(43.9);
            expect(box.height).toBeGreaterThanOrEqual(43.9);
            expect(box.x + box.width).toBeLessThanOrEqual(
              (boxes[i + 1]?.x ?? stage.x + stage.width) + 0.5,
            );
          }
          expect(boxes[0]!.x).toBeGreaterThanOrEqual(stage.x);
          const labels = await actions.evaluateAll(buttons =>
            buttons.map(button => {
              const text = document
                .createTreeWalker(button, NodeFilter.SHOW_TEXT)
                .nextNode()!;
              const range = document.createRange();
              range.selectNodeContents(text);
              return Math.round(range.getBoundingClientRect().top);
            }),
          );
          expect(new Set(labels).size).toBe(1);
          const size = `${width}`;
          heights.set(size, [
            ...(heights.get(size) ?? []),
            Math.round(Math.max(...boxes.map(box => box.height))),
          ]);
        }).toPass();
      }
    }
    for (const seen of heights.values()) expect(new Set(seen).size).toBe(1);
  });

  test(
    'title and question share one line over the board, and the faces start where it does',
    { tag: '@desktop-only' },
    async ({ page }) => {
      const board = screen(page, 'Board');
      const words = (of: (typeof incidents)[number]) =>
        of.title.length + goalText(of).length;
      const longest = incidents.reduce((a, b) => (words(b) > words(a) ? b : a));
      for (const { id } of [incident, longest]) {
        const index = incidents.findIndex(one => one.id === id);
        await openWith(
          page,
          id === incident.id
            ? saveWith(started)
            : saveWith(skipOnboarding, ...solvedBefore(index), save =>
                startIncident(save, id),
              ),
        );
        await choose(page, 'Continue');
        // The narrowest has the least room for the longest words
        for (const [width, height] of [
          [770, 500],
          [1280, 800],
          [1920, 1080],
        ] as const) {
          await page.setViewportSize({ width, height });
          await expect(async () => {
            const [title, goal, plan, faces] = await Promise.all(
              ['h2', '[data-goal]', '[data-plan]', '[data-point=faces]'].map(
                async part => (await board.locator(part).boundingBox())!,
              ),
            );
            expect(title!.x).toBeCloseTo(plan!.x, 0);
            expect(goal!.x + goal!.width).toBeCloseTo(
              faces!.x + faces!.width,
              0,
            );
            expect(title!.x + title!.width + 12).toBeLessThan(goal!.x);
            expect(goal!.y + goal!.height).toBeLessThanOrEqual(faces!.y);
            expect(Math.abs(faces!.y - plan!.y)).toBeLessThanOrEqual(1);
            expect(goal!.height).toBeLessThan(title!.height * 1.5);
          }).toPass({ timeout: 5000 });
        }
      }
    },
  );

  test(
    'on a very large screen its cells stop growing, and it stays in the middle with its column',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await page.setViewportSize({ width: 3840, height: 2160 });
      const board = screen(page, 'Board');
      const boxOf = async (part: string) =>
        (await board.locator(part).boundingBox())!;
      for (const save of [
        saveWith(started),
        saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
      ]) {
        await onBoard(page, save);
        await expect(async () => {
          const cell = (await board
            .getByRole('gridcell')
            .first()
            .boundingBox())!;
          expect(cell.width).toBeCloseTo(192, 0);
          const [title, plan, faces, keys] = await Promise.all(
            [
              'h2',
              '[data-plan]',
              '[data-point=faces]',
              '[data-slot=legend]',
            ].map(boxOf),
          );
          const left = plan!.x;
          const right = 3840 - (faces!.x + faces!.width);
          expect(Math.abs(left - right)).toBeLessThan(4);
          const stage = (await board.boundingBox())!;
          const over = title!.y - stage.y;
          const end = Math.max(plan!.y + plan!.height, keys!.y + keys!.height);
          expect(Math.abs(over - (stage.y + stage.height - end))).toBeLessThan(
            24,
          );
          expect(faces!.x - (plan!.x + plan!.width)).toBeLessThan(60);
          // It has something to say on Day One only, and stays with them
          for (const ghost of await board
            .locator('[data-slot=ghost], [data-ghost]')
            .all()) {
            const { x, y, width, height } = (await ghost.boundingBox())!;
            expect(x).toBeGreaterThan(plan!.x - 60);
            expect(x + width).toBeLessThan(faces!.x + faces!.width + 60);
            expect(y).toBeGreaterThan(title!.y - 60);
            expect(y + height).toBeLessThan(end + 60);
          }
        }).toPass({ timeout: 10_000 });
      }
    },
  );

  test(
    'the keys under its bar end where the bar ends, on one line',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      const board = screen(page, 'Board');
      const bar = board.getByRole('group', { name: 'Actions' });
      const keys = board.locator('[data-slot=legend]');
      for (const [width, height] of [
        [770, 560],
        [1280, 800],
        [1920, 1080],
      ] as const) {
        await page.setViewportSize({ width, height });
        await expect(async () => {
          const end = (await bar.boundingBox())!;
          const { shown, lines } = await keys.evaluate(legend => {
            const box = legend.getBoundingClientRect();
            const rects = [...legend.children]
              .map(key => key.getBoundingClientRect())
              .filter(({ bottom }) => bottom <= box.bottom + 1);
            return {
              shown: Math.max(...rects.map(({ right }) => right)),
              lines: new Set(rects.map(({ top }) => Math.round(top))).size,
            };
          });
          expect(Math.abs(shown - (end.x + end.width))).toBeLessThan(2);
          expect(lines).toBe(1);
        }).toPass();
      }
    },
  );

  test(
    'a statement points at its people, whichever word is under the pointer and by the keyboard',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(placed));
      await press(page, castMember(page, 'Jo'));
      const figure = cell(page, incident, IT_CELL);
      const statements = screen(page, 'Board').getByRole('list', {
        name: 'Statements',
      });
      const line = statements
        .getByRole('listitem')
        .filter({ hasText: 'Uwe was by a window.' });
      await page.mouse.move(0, 0);
      await atRest(page);
      // The person's art is in once two pictures in a row are the same
      let plain = await figure.screenshot();
      await expect(async () => {
        const last = plain;
        plain = await figure.screenshot();
        expect(plain.equals(last)).toBe(true);
      }).toPass();
      const pointedAt = async () =>
        looksDifferent(page, plain, await figure.screenshot());

      await line.getByText('window.').hover();
      await expect.poll(pointedAt).toBe(true);
      await page.mouse.move(0, 0);
      await expect.poll(pointedAt).toBe(false);

      const unfocused = await line.screenshot();
      await castMember(page, 'the laptop').focus();
      const tick = line.getByRole('button', { name: 'Uwe was by a window.' });
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        if (await tick.evaluate(e => e === document.activeElement)) break;
      }
      await expect(tick).toBeFocused();
      await expect.poll(pointedAt).toBe(true);
      expect(
        await looksDifferent(page, unfocused, await line.screenshot()),
      ).toBe(true);
    },
  );

  test('turns names on the board on and off, by L, in More or in Options', async ({
    page,
  }, { project }) => {
    await onBoard(page, saveWith(placed));
    await chooseMore(page, 'Options');
    const names = page
      .getByRole('dialog', { name: 'Options' })
      .getByRole('button', { name: /^Names on the board/ });
    await expect(names).toContainText('Off');
    await choose(page, /^Names on the board/);
    await expect(names).toContainText('On');
    expect(
      await page.evaluate(() => localStorage.getItem('postmortem:names')),
    ).toBe('on');
    if (project.name === 'phone') return;
    await page.keyboard.press('Escape');
    await expect(names).toBeHidden();
    // The board takes keys again a moment after the window is gone
    await atRest(page);
    await page.keyboard.press('l');
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('postmortem:names')))
      .toBe('off');
    await openMore(page);
    const line = moreLine(page, 'Names on the board');
    await expect(line).toHaveAttribute('aria-checked', 'false');
    await line.click();
    await expect(line).toHaveAttribute('aria-checked', 'true');
    expect(
      await page.evaluate(() => localStorage.getItem('postmortem:names')),
    ).toBe('on');
  });

  test('draws dots on taken cells only when asked to in Options', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    // In the column Uwe holds, with nothing on it: only the dots can change it
    const taken = cell(page, incident, FLOOR);
    await atRest(page);
    // The art is in once two pictures in a row are the same
    let plain = await taken.screenshot();
    await expect(async () => {
      const last = plain;
      plain = await taken.screenshot();
      expect(plain.equals(last)).toBe(true);
    }).toPass();
    await chooseMore(page, 'Options');
    const dots = page
      .getByRole('dialog', { name: 'Options' })
      .getByRole('button', { name: /^Dots on taken cells/ });
    await expect(dots).toContainText('Off');
    await choose(page, /^Dots on taken cells/);
    await expect(dots).toContainText('On');
    await choose(page, 'Close');
    await expect(dots).toBeHidden();
    await expect
      .poll(async () => plain.equals(await taken.screenshot()))
      .toBe(false);

    await reload(page);
    await choose(page, 'Options');
    await expect(dots).toContainText('On');
  });

  test('starts with the dots on for a system that asks for more contrast', async ({
    page,
  }) => {
    await page.emulateMedia({ contrast: 'more' });
    await open(page);
    await choose(page, 'Options');
    await expect(
      page
        .getByRole('dialog', { name: 'Options' })
        .getByRole('button', { name: /^Dots on taken cells/ }),
    ).toContainText('On');
  });

  test('places the selected person, then selects the next one', async ({
    page,
  }) => {
    await onBoard(page, saveWith(started));
    await press(page, castMember(page, 'Jo'));
    await expect(castMember(page, 'Jo')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await press(page, cell(page, incident, SOFA));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
    await expect(castMember(page, 'Finn')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect((await boardIn(page))?.placements).toEqual({ jo: SOFA });
  });

  test('refuses a move the rules forbid, and says why', async ({ page }) => {
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Finn'));
    await press(page, cell(page, incident, FRIDGE));
    await expect(
      screen(page, 'Board').getByText('Nobody sits on a fridge.'),
    ).toBeVisible();
    await press(page, cell(page, incident, [2, 1]));
    await expect(
      screen(page, 'Board').getByText('Uwe is already in this row.'),
    ).toBeVisible();
    expect(Object.keys((await boardIn(page))?.placements ?? {})).toEqual([
      it_.id,
    ]);
  });

  test('picks a placed person up and puts them back in the cast row', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Uwe'));
    await expect(castMember(page, 'Uwe')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await press(page, cell(page, incident, IT_CELL));
    await expect(castMember(page, 'Uwe')).toHaveAccessibleName(/not placed$/);
    expect((await boardIn(page))?.placements).toEqual({});
  });

  test('picks the X like a person: it marks cells until a face is picked', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    const x = crossTool(page);
    const jo = castMember(page, 'Jo');
    await press(page, jo);
    await press(page, x);
    await expect(x).toHaveAttribute('aria-pressed', 'true');
    await expect(jo).toHaveAttribute('aria-pressed', 'false');

    for (const position of [FLOOR, SOFA]) {
      await press(page, cell(page, incident, position));
      await expect(cell(page, incident, position)).toHaveAccessibleName(
        /, X(, |$)/,
      );
    }
    await press(page, cell(page, incident, FLOOR));
    await expect(cell(page, incident, FLOOR)).not.toHaveAccessibleName(
      /, X(, |$)/,
    );

    await press(page, cell(page, incident, IT_CELL));
    await expect(
      screen(page, 'Board').getByText('Uwe is here. Pick a face to move'),
    ).toBeVisible();
    await press(page, cell(page, incident, FRIDGE));
    await expect(
      screen(page, 'Board').getByText('Nobody can be here anyway.'),
    ).toBeVisible();
    await expect(x).toHaveAttribute('aria-pressed', 'true');

    await press(page, jo);
    await expect(x).toHaveAttribute('aria-pressed', 'false');
    await press(page, cell(page, incident, SOFA));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
    const board = await boardIn(page);
    expect(board?.crossed).toEqual([]);
    expect(board?.placements).toEqual({ it: IT_CELL, jo: SOFA });
  });

  test(
    'the X key picks the X, which stays for one cell after the other',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(placed));
      const x = crossTool(page);
      await press(page, castMember(page, 'Jo'));
      await page.keyboard.press('x');
      await expect(x).toHaveAttribute('aria-pressed', 'true');
      expect((await boardIn(page))?.crossed).toEqual([]);

      for (const position of [FLOOR, SOFA])
        await press(page, cell(page, incident, position));
      await expect
        .poll(async () => (await boardIn(page))?.crossed)
        .toEqual([FLOOR, SOFA]);
      await page.keyboard.press('x');
      await expect(x).toHaveAttribute('aria-pressed', 'true');

      // A quick X by the right button leaves a picked person picked
      await page.keyboard.press('1');
      await expect(x).toHaveAttribute('aria-pressed', 'false');
      await cell(page, incident, FLOOR).click({ button: 'right' });
      await expect
        .poll(async () => (await boardIn(page))?.crossed)
        .toEqual([SOFA]);
      await expect(castMember(page, 'Jo')).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    },
  );

  test('shows what a press would put down, and puts nothing down itself', async ({
    page,
  }) => {
    await onBoard(page, saveWith(started));
    await page.waitForLoadState('networkidle');
    const target = cell(page, incident, IT_CELL);
    const label = await target.getAttribute('aria-label');
    const finger = (await touching(page))
      ? await page.context().newCDPSession(page)
      : null;
    const aim = async () => {
      const box = (await target.boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      if (finger)
        await finger.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x, y }],
        });
      else await page.mouse.move(x, y);
    };
    const leave = async () => {
      if (finger)
        await finger.send('Input.dispatchTouchEvent', {
          type: 'touchCancel',
          touchPoints: [],
        });
      else await page.mouse.move(0, 0);
    };

    for (const picked of ['Uwe', 'X']) {
      await press(
        page,
        picked === 'X' ? crossTool(page) : castMember(page, picked),
      );
      await atRest(page);
      // The mouse takes the cursor along, so it is on this cell before and after
      await aim();
      await leave();
      const plain = await target.screenshot();
      const shows = async () =>
        looksDifferent(page, plain, await target.screenshot());
      await aim();
      // Before a finger's press turns into a long one
      const aimed = await target.screenshot();
      await leave();
      expect(await looksDifferent(page, plain, aimed)).toBe(true);
      await expect.poll(shows).toBe(false);
      await expect(target).toHaveAttribute('aria-label', label!);
    }
  });

  test(
    'the cursor goes with the mouse and comes back with the keys, which change nothing unseen',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      await page.waitForLoadState('networkidle');
      const target = cell(page, incident, FLOOR);
      const desk = cell(
        page,
        incident,
        incident.board.furniture.find(({ type }) => type === 'desk')!.cells[0]!,
      );
      // Without the refusal, whose tail may reach into the cell it points at
      const style = '[data-slot^=notification] { visibility: hidden }';
      const showsOn = async (at: Locator, plain: Buffer) =>
        looksDifferent(page, plain, await at.screenshot({ style }));
      const mouseOut = () => page.mouse.move(0, 0);

      // A mouse that never pressed anything takes no cursor away
      await target.hover();
      await mouseOut();
      await atRest(page);
      const byKeys = await target.screenshot();
      await press(page, castMember(page, 'Uwe'));
      await mouseOut();
      await atRest(page);
      const empty = await target.screenshot();
      expect(await looksDifferent(page, byKeys, empty)).toBe(true);

      const plainDesk = await desk.screenshot();
      await desk.hover();
      await expect.poll(() => showsOn(desk, plainDesk)).toBe(true);
      await desk.click();
      await mouseOut();
      await expect.poll(() => showsOn(desk, plainDesk)).toBe(false);

      await press(page, crossTool(page));
      await target.hover();
      await page.mouse.down();
      await page.mouse.up();
      await expect(target).toHaveAccessibleName(/, X(, |$)/);
      await target.click();
      await expect(target).not.toHaveAccessibleName(/, X(, |$)/);
      await mouseOut();
      await expect.poll(() => showsOn(target, empty)).toBe(false);
      await page.keyboard.press('Enter');
      await expect.poll(() => showsOn(target, empty)).toBe(true);
      await expect(target).not.toHaveAccessibleName(/, X(, |$)/);
      await page.keyboard.press('Enter');
      await expect(target).toHaveAccessibleName(/, X(, |$)/);
      await page.keyboard.press('Enter');
      await expect(target).not.toHaveAccessibleName(/, X(, |$)/);

      // The X key shows the cursor as well, so the next Enter counts
      await press(page, castMember(page, 'Uwe'));
      await mouseOut();
      await expect.poll(() => showsOn(target, empty)).toBe(false);
      await page.keyboard.press('x');
      await expect.poll(() => showsOn(target, empty)).toBe(true);
      await expect(target).not.toHaveAccessibleName(/, X(, |$)/);
      await page.keyboard.press('Enter');
      await expect(target).toHaveAccessibleName(/, X(, |$)/);
      await page.keyboard.press('Enter');
      await expect(target).not.toHaveAccessibleName(/, X(, |$)/);

      await target.hover();
      await target.click();
      await target.click();
      await mouseOut();
      await expect.poll(() => showsOn(target, empty)).toBe(false);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowRight');
      await expect(target).toBeFocused();
      await expect.poll(() => showsOn(target, empty)).toBe(true);
    },
  );

  test('leaves an X alone on its cell, but keeps the cursor for the keys', async ({
    page,
  }) => {
    await onBoard(page, saveWith(started));
    const target = cell(page, incident, FLOOR);
    /** The cursor's tape comes with the next key, so it was not there before */
    const tapeComesWithAKey = async () => {
      await atRest(page);
      const alone = await target.screenshot();
      await page.keyboard.press('Shift');
      await expect
        .poll(async () =>
          looksDifferent(page, alone, await target.screenshot()),
        )
        .toBe(true);
    };

    await press(page, crossTool(page));
    await press(page, target);
    await expect(target).toHaveAccessibleName(/, X(, |$)/);
    await expect(target).toBeFocused();
    await tapeComesWithAKey();

    if (!(await touching(page))) {
      await press(page, castMember(page, 'Uwe'));
      await target.click({ button: 'right' });
      await expect(target).not.toHaveAccessibleName(/, X(, |$)/);
      await target.click({ button: 'right' });
      await expect(target).toHaveAccessibleName(/, X(, |$)/);
      await tapeComesWithAKey();
    }

    // Made with the keys, an X leaves the tape where it is
    await page.keyboard.press('x');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(target).toHaveAccessibleName(/, X(, |$)/);
    await atRest(page);
    const byKeys = await target.screenshot();
    await page.keyboard.press('Shift');
    await atRest(page);
    expect(await looksDifferent(page, byKeys, await target.screenshot())).toBe(
      false,
    );
  });

  for (const width of [360, 375, 390])
    test(
      `every name stays on its own card in the cast row, picked or not, and large enough to read, in the tightest rows of any incident, ${width} wide`,
      { tag: '@phone-only' },
      async ({ browser }) => {
        test.setTimeout(60_000);
        const page = await browser.newPage({
          viewport: { width, height: 760 },
          deviceScaleFactor: 2,
          isMobile: true,
          hasTouch: true,
        });
        // A row's longest name gives all of it their size, so a row with only
        // shorter ones than those seen has more room
        for (const rows of castRows.values()) {
          let seen = 0;
          for (const incident of rows) {
            const most = mostLetters(incident);
            if (most <= seen) break;
            const { id } = incident;
            const index = incidents.indexOf(incident);
            await onBoard(
              page,
              saveWith(skipOnboarding, ...solvedBefore(index), save =>
                startIncident(save, id),
              ),
            );
            const row = screen(page, 'Board').getByRole('group', {
              name: 'Cast',
            });
            const target = row.getByRole('button', { name: /, the target/ });
            // On Day One its turn comes later
            if (id !== 'INC-000') {
              await press(page, target);
              await expect(target).toHaveAttribute('aria-pressed', 'true');
            }
            const cards = await row.evaluate(row =>
              [...row.children].map(card => {
                const box = card.getBoundingClientRect();
                const texts = document.createTreeWalker(card, 4);
                const range = document.createRange();
                let spare = Infinity;
                while (texts.nextNode()) {
                  range.selectNodeContents(texts.currentNode);
                  for (const { left, right, width } of range.getClientRects())
                    if (width > 0)
                      spare = Math.min(
                        spare,
                        left - box.left,
                        box.right - right,
                      );
                }
                const name = card.querySelector(
                  '[data-slot=nameplate] > span',
                )!;
                return {
                  name: name.textContent,
                  spare,
                  size: parseFloat(getComputedStyle(name).fontSize),
                  left: box.left,
                  right: box.right,
                };
              }),
            );
            for (const [i, { name, spare, size, left }] of cards.entries()) {
              const card = `${name}, ${id} at ${width}`;
              expect(spare, card).toBeGreaterThanOrEqual(0);
              expect(size, card).toBeGreaterThan(10.5);
              expect(left, card).toBeGreaterThan(cards[i - 1]?.right ?? 0);
            }
            const x = (await crossTool(page).boundingBox())!;
            const apart = x.x - cards.at(-1)!.right;
            expect(apart).toBeGreaterThan(cards[1]!.left - cards[0]!.right);
            expect(x.width).toBeGreaterThanOrEqual(44);
            expect(x.x + x.width).toBeLessThanOrEqual(width);
            const letters = Math.max(...cards.map(({ name }) => name!.length));
            expect(letters, id).toBeLessThanOrEqual(most);
            seen = Math.max(seen, letters);
          }
        }
        await page.close();
      },
    );

  for (const id of ['INC-005', 'INC-042', 'INC-006', 'INC-013'] as const)
    test(
      `names are large enough to read on the faces of a small window, and a screen reader hears them in full, ${id}`,
      { tag: '@desktop-only' },
      async ({ page }) => {
        await page.setViewportSize({ width: 776, height: 500 });
        const index = incidents.findIndex(one => one.id === id);
        const { cast, target } = incidents[index]!;
        await onBoard(
          page,
          saveWith(skipOnboarding, ...solvedBefore(index), save =>
            startIncident(save, id),
          ),
        );
        const row = screen(page, 'Board').getByRole('group', { name: 'Cast' });
        const names = row.locator('[data-slot=nameplate] > span');
        await expect(names).toHaveCount(cast.length);
        await expect
          .poll(() =>
            names.evaluateAll(all =>
              Math.min(
                ...all.map(name => parseFloat(getComputedStyle(name).fontSize)),
              ),
            ),
          )
          .toBeGreaterThan(10.5);
        const { name } = cast.find(member => member.id === target)!;
        await expect(
          row.getByRole('button', { name: /, the target/ }),
        ).toHaveAccessibleName(
          new RegExp(`^${name.replace(/^the /, '')}, the target`, 'i'),
        );
      },
    );

  test('undoes and redoes a move', async ({ page }) => {
    await onBoard(page, saveWith(started));
    await expect(action(page, 'Undo')).toHaveAttribute('aria-disabled', 'true');
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, incident, SOFA));
    await press(page, action(page, 'Undo'));
    await expect(cell(page, incident, SOFA)).not.toHaveAccessibleName(/, Jo$/);
    expect((await boardIn(page))?.placements).toEqual({});
    await press(page, action(page, 'Redo'));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
  });

  test('a screen reader hears what each move changed, and who is next', async ({
    page,
  }) => {
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    const parsed = parseIncident(inc001);
    if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
    const of = parsed.incident;
    const [first, second] = of.cast;
    const spot = of.solution.get(first!.id)!;
    const heard = (text: string | RegExp) =>
      expect(
        page.locator('[aria-live]').filter({ hasText: text }).first(),
      ).toBeAttached();
    const place = `${of.board.rowNames[spot[0] - 1]}, ${of.board.columnNames[spot[1] - 1]}`;

    await press(page, cell(page, of, spot));
    await heard(
      new RegExp(
        `^${place}, .*${first!.name}\\. 1 statement ticked\\. ${second!.name} is next\\.$`,
      ),
    );
    await press(page, action(page, 'Undo'));
    await heard(`Undone. ${first!.name} is not placed.`);
    await press(page, action(page, 'Redo'));
    await heard(`Redone. ${first!.name} is back: ${place}`);

    // The same row, on floor somebody could stand on
    const beside = of.board.cells
      .flat()
      .find(
        ({ position: [row, column], furniture }) =>
          row === spot[0] && column !== spot[1] && furniture === null,
      )!.position;
    await expect(cell(page, of, beside)).toHaveAccessibleName(/, row taken$/);
    await press(page, crossTool(page));
    await press(page, cell(page, of, beside));
    await heard(/^X: /);
    await expect(cell(page, of, beside)).toHaveAccessibleName(
      /, X, row taken$/,
    );
    await press(page, cell(page, of, beside));
    await heard(/^No X: /);
  });

  test(
    'on a phone no line stands over the bar, and the statements reach down to it',
    { tag: '@phone-only' },
    async ({ page }) => {
      // A page high enough to have had the line
      await page.setViewportSize({ width: 412, height: 839 });
      await onBoard(page, saveWith(started));
      const board = screen(page, 'Board');
      const line = board.locator('[data-slot=legend]');
      await press(page, castMember(page, 'Jo'));
      await expect(line).toHaveCount(0);
      await press(page, crossTool(page));
      await expect(line).toHaveCount(0);
      const list = (await board
        .getByRole('list', { name: 'Statements' })
        .boundingBox())!;
      const undo = (await board
        .getByRole('button', { name: 'Undo' })
        .boundingBox())!;
      expect(undo.y - (list.y + list.height)).toBeLessThan(1);
    },
  );

  test(
    'a finger on a wide screen reads no line under the actions',
    { tag: '@phone-only' },
    async ({ page }) => {
      // A tablet on its side: a phone's asks to be turned back
      await page.setViewportSize({ width: 1180, height: 820 });
      await onBoard(page, saveWith(started));
      await press(page, castMember(page, 'Jo'));
      await expect(
        screen(page, 'Board').locator('[data-slot=legend]'),
      ).toBeHidden();
    },
  );

  test(
    'takes no X by a long press',
    { tag: '@phone-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(placed));
      await longPress(page, cell(page, incident, FLOOR));
      // The X after it is saved too, so the save is one from after the hold
      await press(page, crossTool(page));
      await press(page, cell(page, incident, SOFA));
      await expect
        .poll(async () => (await boardIn(page))?.crossed)
        .toEqual([SOFA]);
    },
  );

  test(
    'all four corners of the cursor show on a desk',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      await page.waitForLoadState('networkidle');
      const desk = incident.board.furniture.find(
        ({ type }) => type === 'desk',
      )!;
      const target = cell(page, incident, desk.cells[0]!);
      // The arms of the tape, in from its outer edge, which showed beside a
      // desk even when the desk lay over it
      const corners = async () => {
        // The first focus scrolls the page to the stage
        await atRest(page);
        const { x, y, width, height } = (await target.boundingBox())!;
        const px = width / 24;
        return Promise.all(
          [x + 3 * px, x + width - 6 * px].flatMap(left =>
            [y + 2 * px, y + height - 6 * px].map(top =>
              page.screenshot({
                clip: { x: left, y: top, width: 3 * px, height: 5 * px },
              }),
            ),
          ),
        );
      };
      const without = await corners();
      await target.evaluate(element => element.focus({ preventScroll: true }));
      await page.keyboard.press('Shift');
      for (const [i, corner] of (await corners()).entries())
        // Some 100 of 405 change, none where the desk covers the tape
        expect(await looksDifferent(page, without[i]!, corner, 40)).toBe(true);
    },
  );

  test(
    'a sign says where the picked person cannot go',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      await page.waitForLoadState('networkidle');
      const middleOf = async (type: string) => {
        const piece = incident.board.furniture.find(one => one.type === type)!;
        const target = cell(page, incident, piece.cells[0]!);
        await atRest(page);
        const { x, y, width, height } = (await target.boundingBox())!;
        const clip = {
          x: x + width / 3,
          y: y + height / 3,
          width: width / 3,
          height: height / 3,
        };
        await page.mouse.move(0, 0);
        const before = await page.screenshot({ clip });
        await target.hover();
        const after = await page.screenshot({ clip });
        return looksDifferent(page, before, after, (width * height) / 60);
      };
      await press(page, castMember(page, 'Finn'));
      expect(await middleOf('desk')).toBe(true);
    },
  );

  test(
    'says how many statements there are',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await page.setViewportSize({ width: 770, height: 460 });
      const { clues } = await playOn(page, 'INC-018');
      await press(page, action(page, 'Hint'));
      await press(
        page,
        screen(page, 'Board').getByRole('button', {
          name: `All statements (${clues.length})`,
          exact: true,
        }),
      );
      await expect(
        page.getByRole('dialog', { name: 'Statements' }),
      ).toBeVisible();
    },
  );

  test(
    'on a phone the incident’s name is only read out, and S shows every statement',
    { tag: '@phone-only' },
    async ({ page }) => {
      const result = parseIncident(inc001);
      if (!result.ok) throw new Error(result.errors.join('\n'));
      const { title } = result.incident;
      await onBoard(
        page,
        saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
      );
      const heading = screen(page, 'Board').getByRole('heading', {
        name: new RegExp(title),
      });
      await expect(heading).toHaveCount(1);
      expect((await heading.boundingBox())!.height).toBeLessThanOrEqual(1);
      await openStatements(page);
      await expect(
        page.getByRole('dialog', { name: 'Statements' }),
      ).toBeVisible();
    },
  );

  for (const [name, start, id] of [
    ['Day One', startDayOne, 'INC-000'],
    [
      'an incident',
      (save: Save) => startIncident(skipOnboarding(save), 'INC-001'),
      'INC-001',
    ],
  ] as const)
    test(
      `on a phone the question of ${name} is the list’s first line, however high the page is`,
      { tag: '@phone-only' },
      async ({ page }) => {
        const incident = incidents.find(one => one.id === id) ?? dayOne();
        // In a browser, and with the screen to itself
        for (const height of [740, 839, 915]) {
          await page.setViewportSize({ width: 412, height });
          await onBoard(page, saveWith(start));
          const board = screen(page, 'Board');
          await expect(
            board
              .getByRole('list', { name: 'Statements' })
              .getByText(goalText(incident), { exact: true }),
            `${height}`,
          ).toBeInViewport({ ratio: 0.95, timeout: 3000 });
          const over = board.locator('p', { hasText: goalText(incident) });
          await expect(over).toHaveCount(1);
          expect(
            (await over.boundingBox())!.height,
            `${height}`,
          ).toBeLessThanOrEqual(1);
        }
      },
    );

  for (const deviceScaleFactor of [1, 2])
    test.describe(`at a pixel ratio of ${deviceScaleFactor}`, () => {
      test.use({ deviceScaleFactor });

      test(
        'the largest board ends before the faces and the statements',
        { tag: '@desktop-only' },
        async ({ page }) => {
          const largest = Math.max(...incidents.map(({ board }) => board.size));
          const index = incidents.findIndex(
            ({ board }) => board.size === largest,
          );
          await onBoard(
            page,
            saveWith(skipOnboarding, ...solvedBefore(index), save =>
              startIncident(save, incidents[index]!.id),
            ),
          );
          const board = screen(page, 'Board').getByRole('grid');
          const beside = [
            screen(page, 'Board').getByRole('group', { name: 'Cast' }),
            statementLines(page).first(),
          ];
          for (const [width, height] of [
            [1180, 740],
            [1280, 800],
            [1280, 850],
            [1440, 900],
            [1920, 1080],
          ] as const) {
            await page.setViewportSize({ width, height });
            await expect(async () => {
              const { x, width: wide } = (await board.boundingBox())!;
              // Its outer wall stands outside the grid, 13 to 18 px
              for (const part of beside)
                expect((await part.boundingBox())!.x).toBeGreaterThan(
                  x + wide + 20,
                );
            }, `${width} by ${height}`).toPass({ timeout: 2000 });
          }
        },
      );
    });

  test(
    'a low window shows all eight statements, the spacing gives way',
    { tag: '@desktop-only' },
    async ({ page }) => {
      const index = incidents.findIndex(({ clues }) => clues.length === 8);
      const { id, clues } = incidents[index]!;
      await page.setViewportSize({ width: 1280, height: 720 });
      await onBoard(
        page,
        saveWith(skipOnboarding, ...solvedBefore(index), save =>
          startIncident(save, id),
        ),
      );
      const actions = (await action(page, 'Hint').boundingBox())!;
      for (const { text } of clues) {
        const line = statementLines(page).getByRole('button', {
          name: text,
          exact: true,
        });
        await expect(line).toBeVisible();
        const { y, height } = (await line.boundingBox())!;
        expect(y + height).toBeLessThanOrEqual(actions.y);
      }
      await expect(
        screen(page, 'Board').getByRole('button', { name: /^All statements/ }),
      ).toHaveCount(0);
    },
  );

  test(
    'a hint leaves the buttons in sight',
    { tag: '@desktop-only' },
    async ({ page }) => {
      // Its first hint points at the lowest rows, right beside the buttons
      const index = incidents.findIndex(({ id }) => id === 'INC-005');
      await onBoard(
        page,
        saveWith(skipOnboarding, ...solvedBefore(index), save =>
          startIncident(save, 'INC-005'),
        ),
      );
      await action(page, 'Hint').click();
      const hint = page.getByRole('region', { name: 'Hint' });
      await expect(hint).toBeVisible();
      const bubble = (await hint.boundingBox())!;
      for (const name of ['Undo', 'Redo', 'Hint']) {
        const { x, y, height } = (await action(page, name).boundingBox())!;
        const isBeside = bubble.x + bubble.width <= x;
        const isAbove = bubble.y + bubble.height <= y;
        const isBelow = bubble.y >= y + height;
        expect(isBeside || isAbove || isBelow, name).toBe(true);
      }
    },
  );

  test('a person’s name on the board is dark on light, a room’s sign light on dark', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem('postmortem:names', 'on'),
    );
    const of = incidents.find(({ id }) => id === 'INC-001')!;
    await onBoard(
      page,
      saveWith(
        skipOnboarding,
        save => startIncident(save, of.id),
        save =>
          keepBoard(save, of.id, {
            ...emptyBoard(),
            placements: new Map([...of.solution].slice(0, 2)),
          }),
      ),
    );
    const letters = (text: Locator) =>
      text.evaluate(element => {
        const [r, g, b] = getComputedStyle(element).color.match(/[\d.]+/g)!;
        return (Number(r) + Number(g) + Number(b)) / 3;
      });
    const [id, at] = [...of.solution].find(([id]) => id !== of.target)!;
    const { name } = of.cast.find(one => one.id === id)!;
    const person = cell(page, of, at).getByText(name, { exact: true });
    const sign = screen(page, 'Board')
      .locator('[data-slot=room-sign]')
      .getByText('Kitchen', { exact: true });
    expect(await letters(person)).toBeLessThan(100);
    expect(await letters(sign)).toBeGreaterThan(155);
  });

  test('no name on the board breaks a word or leaves its cell', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem('postmortem:names', 'on'),
    );
    // The longest words, and Production, short on the board only
    const short = new Map([['INC-005', 'Prod']]);
    for (const id of ['INC-005', 'INC-001', 'INC-044']) {
      const index = incidents.findIndex(one => one.id === id);
      const large = incidents[index]!;
      await onBoard(
        page,
        saveWith(
          skipOnboarding,
          ...solvedBefore(index),
          save => startIncident(save, large.id),
          save =>
            keepBoard(
              save,
              large.id,
              [...large.solution].reduce(
                (board, [member, position]) =>
                  act(board, { kind: 'place', member, position }),
                emptyBoard(),
              ),
            ),
        ),
      );
      const target = large.cast.find(({ id }) => id === large.target)!;
      const word = short.get(id) ?? target.name.split(' ').at(-1)!;
      const at = cell(page, large, large.solution.get(target.id)!);
      const tag = at.getByText(new RegExp(`${word}$`, 'i'));
      await expect(tag).toBeVisible();
      const { lines, over } = await tag.evaluate((element, last) => {
        const text = element.firstChild as Text;
        const range = document.createRange();
        range.setStart(text, text.length - last);
        range.setEnd(text, text.length);
        const gridcell = element.closest('[role="gridcell"]')!;
        return {
          lines: range.getClientRects().length,
          over:
            range.getBoundingClientRect().width -
            gridcell.getBoundingClientRect().width,
        };
      }, word.length);
      expect(lines, word).toBe(1);
      expect(over, word).toBeLessThanOrEqual(0);
    }
  });

  test('ticks a statement off, in the list and over the board', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Jo'));
    const [line] = incident.clues
      .map((clue, index) => ({ clue, index }))
      .filter(({ clue }) => clue.subject === jo.id);
    const statement = screen(page, 'Board')
      .getByRole('list', { name: 'Statements' })
      .getByRole('button', { name: line!.clue.text });
    await press(page, statement);
    await expect(statement).toHaveAttribute('aria-pressed', 'true');
    expect((await boardIn(page))?.ticked).toEqual([line!.index]);

    await openStatements(page);
    const all = page.getByRole('dialog', { name: 'Statements' });
    await expect(all).toBeVisible();
    for (const { text } of incident.clues)
      await expect(
        all.getByRole('button', {
          name: text === line!.clue.text ? `Ticked: ${text}` : text,
          exact: true,
        }),
      ).toBeVisible();
    await choose(page, 'Close');
    await expect(all).toBeHidden();
  });

  test('plays by keys alone', { tag: '@desktop-only' }, async ({ page }) => {
    await onBoard(page, saveWith(started));
    await page.keyboard.press('2');
    await page.keyboard.press('1');
    await expect(castMember(page, 'Jo')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.keyboard.press('ArrowRight');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);

    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('x');
    await page.keyboard.press('Enter');
    await expect(cell(page, incident, FLOOR)).toHaveAccessibleName(/, X(, |$)/);
    await page.keyboard.press('u');
    await expect(cell(page, incident, FLOOR)).not.toHaveAccessibleName(
      /, X(, |$)/,
    );
    await page.keyboard.press('ControlOrMeta+Shift+z');
    await expect(cell(page, incident, FLOOR)).toHaveAccessibleName(/, X(, |$)/);

    await page.keyboard.press('s');
    const all = page.getByRole('dialog', { name: 'Statements' });
    await expect(all).toBeVisible();
    // The list takes keys a moment after it shows
    await atRest(page);
    // Jo's ticked itself as they were placed
    await page.keyboard.press('Enter');
    await expect
      .poll(async () => (await boardIn(page))?.ticked)
      .toHaveLength(2);
    await page.keyboard.press('t');
    await expect
      .poll(async () => (await boardIn(page))?.ticked)
      .toHaveLength(1);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('t');
    await expect
      .poll(async () => (await boardIn(page))?.ticked)
      .toHaveLength(2);
    await page.keyboard.press('Escape');
    await expect(all).toBeHidden();
  });

  test('More closes by Escape and gives the focus back', async ({ page }) => {
    await onBoard(page, saveWith(placed));
    await openMore(page);
    await page.keyboard.press('Escape');
    await expect(moreMenu(page)).toBeHidden();
    await expect(action(page, 'More')).toBeFocused();
    await expect(screen(page, 'Board')).toBeVisible();
  });

  test('More switches fullscreen on and off again', async ({ page }) => {
    await onBoard(page, saveWith(placed));
    await openMore(page);
    const line = moreLine(page, 'Fullscreen');
    const full = () => page.evaluate(() => document.fullscreenElement !== null);
    await expect(line).toHaveAttribute('aria-checked', 'false');
    await press(page, line);
    await expect.poll(full).toBe(true);
    await expect(line).toHaveAttribute('aria-checked', 'true');
    await press(page, line);
    await expect.poll(full).toBe(false);
    await expect(line).toHaveAttribute('aria-checked', 'false');
    // Left by the browser's own way out, the line follows
    await press(page, line);
    await expect.poll(full).toBe(true);
    await page.evaluate(() => document.exitFullscreen());
    await expect(line).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('Escape');
    await expect(action(page, 'More')).toBeFocused();
  });

  test('without fullscreen in the browser, More leaves it out', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      Object.defineProperty(document, 'fullscreenEnabled', { value: false }),
    );
    await onBoard(page, saveWith(placed));
    await openMore(page);
    await expect(moreLine(page, 'Sound')).toBeVisible();
    await expect(moreLine(page, 'Fullscreen')).toHaveCount(0);
  });

  test('a window of More gives the focus back to its button', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placed));
    await chooseMore(page, 'Options');
    const options = page.getByRole('dialog', { name: 'Options' });
    await expect(options).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(options).toBeHidden();
    await expect(moreMenu(page)).toBeHidden();
    await expect(action(page, 'More')).toBeFocused();
  });

  test('restarting, from More, asks first and clears the board', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(placed));
    await chooseMore(page, 'Restart incident');
    await expect.poll(events).toContainEqual({ type: 'screen', name: 'pause' });
    const ask = page.getByRole('alertdialog', {
      name: 'Restart the incident?',
    });
    await ask.getByRole('button', { name: 'Restart', exact: true }).click();
    await expect(ask).toBeHidden();
    expect((await boardIn(page))?.placements).toEqual({});
    await expect(cell(page, incident, IT_CELL)).not.toHaveAccessibleName(
      /, Uwe$/,
    );
    await expect(cell(page, incident, [1, 1])).toBeFocused();
  });

  test('leaves for the incident list, keeping the board', async ({ page }) => {
    await onBoard(page, saveWith(placed));
    await chooseMore(page, 'Leave');
    await expect(screen(page, 'Incidents')).toBeVisible();
    expect(Object.keys((await boardIn(page))?.placements ?? {})).toEqual([
      it_.id,
    ]);
  });

  test('skips Day One from More', async ({ page }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(placed));
    await chooseMore(page, 'Skip Day One');
    await page
      .getByRole('alertdialog', { name: 'Skip Day One?' })
      .getByRole('button', { name: 'Skip it' })
      .click();
    // INC-001's briefing once its file ships, the list until then
    await expect(
      page.getByRole('region', { name: /^Postmortem, (Briefing|Incidents)$/ }),
    ).toBeVisible();
    await expect.poll(events).toContainEqual({ type: 'onboarding:skip' });
    const save = await storedSave(page);
    expect(save.onboarding.skipped).toBe(true);
    expect(save.incidents['INC-000']?.current).toBeNull();
  });

  test('the hidden clock stops while More or a window of it is open', async ({
    page,
  }) => {
    await openWith(page, saveWith(placed));
    await page.clock.install();
    await choose(page, 'Continue');
    await expect(screen(page, 'Board')).toBeVisible();
    await page.clock.runFor(5000);
    await openMore(page);
    const before =
      (await storedSave(page)).incidents['INC-000']?.current?.timeMs ?? 0;
    expect(before).toBeGreaterThanOrEqual(5000);
    await page.clock.runFor(60_000);
    await moreLine(page, 'Options').click();
    await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
    await page.clock.runFor(60_000);
    await choose(page, 'Close');
    await chooseMore(page, 'Leave');
    const after =
      (await storedSave(page)).incidents['INC-000']?.current?.timeMs ?? 0;
    // A moment on the board between Options and Leave
    expect(after - before).toBeLessThan(5000);
  });
});
