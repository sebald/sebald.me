import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { canGoTo } from '@sebald/postmortem/lib/can-go';
import {
  type Incident,
  type IncidentId,
  parseIncident,
} from '@sebald/postmortem/lib/incident';
import { namedIn } from '@sebald/postmortem/lib/named';
import {
  type Action,
  type BoardState,
  act,
  emptyBoard,
} from '@sebald/postmortem/lib/play';
import { clueCells, nextUnplaced } from '@sebald/postmortem/lib/press';
import {
  keepBoard,
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  atRest,
  castMember,
  cell,
  choose,
  chooseMore,
  crossTool,
  dayOne,
  expect,
  openWith,
  press,
  saveWith,
  screen,
  startDayOne,
  test,
  touching,
} from './game';

const incidents = INCIDENT_FILES.map(file => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
});
const HARD = incidents.find(({ id }) => id === 'INC-032')!;

const memberOf = (incident: Incident, name: string) =>
  incident.cast.find(member => member.name === name)!;
const nadia = memberOf(HARD, 'Nadia');
const lena = memberOf(HARD, 'Lena');
const theo = memberOf(HARD, 'Theo');

const solvedBefore = (id: IncidentId) =>
  incidents
    .slice(
      1,
      incidents.findIndex(one => one.id === id),
    )
    .map(
      ({ id }) =>
        (save: Save) =>
          resolveIncident(startIncident(save, id), id)?.save ?? save,
    );

const onBoard = async (page: Page, save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
  await atRest(page);
};
const onHard = (page: Page, board: BoardState = emptyBoard()) =>
  onBoard(
    page,
    saveWith(skipOnboarding, ...solvedBefore(HARD.id), save =>
      keepBoard(startIncident(save, HARD.id), HARD.id, board),
    ),
  );

const place = (member: typeof nadia, position: Position): Action => ({
  kind: 'place',
  member: member.id,
  position,
});

/** The cells with a yellow sheet, as a player sees them once nothing fades */
const yellow = (page: Page, { board: { size } }: Incident) =>
  page
    .locator('[data-slot=floor-sheet][data-tone=primary]')
    .evaluateAll(
      (sheets, size) =>
        sheets.flatMap((sheet, i) =>
          getComputedStyle(sheet).opacity === '1'
            ? [`${Math.floor(i / size) + 1},${(i % size) + 1}`]
            : [],
        ),
      size,
    );
const named = (cells: readonly Position[] | null) =>
  (cells ?? []).map(String).toSorted();
const expectYellow = (
  page: Page,
  incident: Incident,
  cells: readonly Position[] | null,
) => expect.poll(() => yellow(page, incident)).toEqual(named(cells));

const lineOf = (page: Page, text: string) =>
  screen(page, 'Board')
    .getByRole('list', { name: 'Statements' })
    .getByRole('listitem')
    .filter({ hasText: text });
/** Reads a statement: a tap on its last words, or the mouse on them */
const look = async (page: Page, text: string) => {
  const words = lineOf(page, text).getByText(text.split(' ').at(-1)!);
  await ((await touching(page)) ? words.tap() : words.hover());
};

test.describe('where they fit', () => {
  test('is yellow for whoever is selected: by their face, their number, and as the next one', async ({
    page,
  }, { project }) => {
    await onHard(page);
    for (const member of [lena, theo, nadia]) {
      if (project.name === 'phone')
        await press(page, castMember(page, member.name));
      else await page.keyboard.press(String(HARD.cast.indexOf(member) + 1));
      await expect(castMember(page, member.name)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), member.id));
    }

    const at = HARD.solution.get(nadia.id)!;
    await press(page, cell(page, HARD, at));
    const board = act(emptyBoard(), place(nadia, at));
    const next = nextUnplaced(HARD, board, nadia.id)!;
    expect(next).toBe(lena.id);
    // Lena's place depends on Nadia's, which now counts
    const left = canGoTo(HARD, board, next)!;
    expect(left.length).toBeLessThan(canGoTo(HARD, emptyBoard(), next)!.length);
    await expectYellow(page, HARD, left);
    await expect(cell(page, HARD, left[0]!)).toHaveAccessibleName(
      /, Lena can go here(,|$)/,
    );

    // Placed, nobody has to be told where else they could be
    await press(page, castMember(page, 'Nadia'));
    await expectYellow(page, HARD, null);
  });

  test('leaves out an X, and stays while cells are crossed out or maybes set', async ({
    page,
  }) => {
    await onHard(page);
    await press(page, castMember(page, 'Theo'));
    const [first, second] = canGoTo(HARD, emptyBoard(), theo.id)!;
    await press(page, crossTool(page));
    await press(page, cell(page, HARD, first!));
    const crossed = act(emptyBoard(), { kind: 'cross', position: first! });
    await expectYellow(page, HARD, canGoTo(HARD, crossed, theo.id));
    await press(page, castMember(page, 'Theo'));
    await press(page, castMember(page, 'Theo'));
    await expect(castMember(page, 'Theo')).toHaveAccessibleName(/, maybe,/);
    await press(page, cell(page, HARD, second!));
    await expectYellow(page, HARD, canGoTo(HARD, crossed, theo.id));
  });

  test('gives way to the place of a statement looked at, and comes back', async ({
    page,
  }) => {
    await onHard(
      page,
      act(emptyBoard(), place(theo, HARD.solution.get(theo.id)!)),
    );
    const board = act(emptyBoard(), place(theo, HARD.solution.get(theo.id)!));
    await press(page, castMember(page, 'Nadia'));
    const own = canGoTo(HARD, board, nadia.id);
    await expectYellow(page, HARD, own);

    // About someone who has a place, so nobody is selected by a tap on it
    const about = HARD.clues.find(
      clue => clue.subject === theo.id && clue.type === 'inRoom',
    )!;
    await look(page, about.text);
    await expectYellow(page, HARD, clueCells(HARD, about));
    if (await touching(page)) await look(page, about.text);
    else await page.mouse.move(0, 0);
    await expectYellow(page, HARD, own);
  });

  test('is not on show in Day One', async ({ page }) => {
    await onBoard(page, saveWith(startDayOne));
    await press(page, castMember(page, 'Uwe'));
    await page.waitForTimeout(400);
    expect(await yellow(page, dayOne())).toEqual([]);
  });

  test('an open hint lays its own sheets only', async ({ page }) => {
    await onHard(page);
    await press(page, castMember(page, 'Nadia'));
    const own = canGoTo(HARD, emptyBoard(), nadia.id);
    await expectYellow(page, HARD, own);
    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /^Hint/ }),
    );
    await expect(cell(page, HARD, own![0]!)).not.toHaveAccessibleName(
      /can go here/,
    );
    await page
      .getByRole('button', { name: /^(I’ll do it myself|Got it)/ })
      .click();
    await expectYellow(page, HARD, own);
  });

  test('goes with the option, which is on from the start', async ({ page }) => {
    await onHard(page);
    await press(page, castMember(page, 'Nadia'));
    const own = canGoTo(HARD, emptyBoard(), nadia.id);
    await expectYellow(page, HARD, own);
    await chooseMore(page, 'Options');
    const option = page
      .getByRole('dialog', { name: 'Options' })
      .getByRole('button', { name: /^Show where they fit/ });
    await expect(option).toContainText('On');
    await choose(page, /^Show where they fit/);
    await expect(option).toContainText('Off');
    await choose(page, 'Close');
    await expect(option).toBeHidden();
    await expectYellow(page, HARD, null);
    await press(page, castMember(page, 'Lena'));
    await page.waitForTimeout(400);
    expect(await yellow(page, HARD)).toEqual([]);
  });

  test(
    'on a phone the selected face brings their statements back after the player scrolled away',
    { tag: '@phone-only' },
    async ({ page }) => {
      // No Maybe here, and more statements than a low phone shows
      const incident = incidents.find(({ id }) => id === 'INC-001')!;
      await page.setViewportSize({ width: 375, height: 600 });
      await onBoard(
        page,
        saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
      );
      const list = screen(page, 'Board').getByRole('list', {
        name: 'Statements',
      });
      const theirsInSight = (id: string) =>
        list.evaluate(
          (ul, texts) => {
            const { top, bottom } = ul.getBoundingClientRect();
            return [...ul.querySelectorAll('[data-point]')].some(line => {
              const box = line.getBoundingClientRect();
              return (
                texts.includes(line.textContent!) &&
                box.top >= top - 1 &&
                box.bottom <= bottom + 1
              );
            });
          },
          incident.clues
            .filter(clue => namedIn(clue).some(named => named === id))
            .map(({ text }) => text),
        );
      const jo = memberOf(incident, 'Jo');
      await press(page, castMember(page, 'Jo'));
      await expect.poll(() => theirsInSight(jo.id)).toBe(true);
      await list.evaluate(ul => ul.scrollTo(0, ul.scrollHeight));
      await expect.poll(() => theirsInSight(jo.id)).toBe(false);
      await page.waitForTimeout(300);
      await press(page, castMember(page, 'Jo'));
      await expect.poll(() => theirsInSight(jo.id)).toBe(true);
      await expect(castMember(page, 'Jo')).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      // And the next one's come by themselves
      await list.evaluate(ul => ul.scrollTo(0, ul.scrollHeight));
      await page.waitForTimeout(300);
      await press(page, cell(page, incident, incident.solution.get(jo.id)!));
      const next = nextUnplaced(incident, emptyBoard(), jo.id)!;
      await expect.poll(() => theirsInSight(next)).toBe(true);
    },
  );

  test(
    'on a phone a tick that closes the hint leaves the list where it is',
    { tag: '@phone-only' },
    async ({ page }) => {
      const incident = incidents.find(({ id }) => id === 'INC-005')!;
      await page.setViewportSize({ width: 375, height: 667 });
      await onBoard(
        page,
        saveWith(skipOnboarding, ...solvedBefore(incident.id), save =>
          startIncident(save, incident.id),
        ),
      );
      const board = screen(page, 'Board');
      const list = board.getByRole('list', { name: 'Statements' });
      const hint = board.getByRole('region', { name: 'Hint' });
      const scrolled = () => list.evaluate(ul => ul.scrollTop);
      await press(page, board.getByRole('button', { name: /Hint$/ }));
      await expect(hint).toBeVisible();
      await expect.poll(scrolled).toBeGreaterThan(0);
      await page.waitForTimeout(300);
      const before = await scrolled();

      const box = list
        .locator('[data-hinted]')
        .last()
        .getByRole('button')
        .first();
      const { x, y, width, height } = (await box.boundingBox())!;
      const there = [x + width / 2, y + height / 2] as const;
      await page.touchscreen.tap(...there);
      await expect(hint).toBeHidden();
      await expect(list.locator('[aria-pressed="true"]')).toHaveCount(1);
      await page.waitForTimeout(400);
      expect(await scrolled()).toBe(before);

      // So a second tap on the same spot takes the tick back
      await page.touchscreen.tap(...there);
      await expect(list.locator('[aria-pressed="true"]')).toHaveCount(0);

      // Someone else's statement still comes into sight
      await press(page, castMember(page, incident.cast[0]!.name));
      await press(page, castMember(page, incident.cast.at(-1)!.name));
      await expect(list.locator('[data-about]').first()).toBeInViewport();
    },
  );

  test(
    'on a phone a hint asked for again after a tick brings its statement back',
    { tag: '@phone-only' },
    async ({ page }) => {
      const incident = incidents.find(({ id }) => id === 'INC-005')!;
      await page.setViewportSize({ width: 375, height: 667 });
      await onBoard(
        page,
        saveWith(skipOnboarding, ...solvedBefore(incident.id), save =>
          startIncident(save, incident.id),
        ),
      );
      const board = screen(page, 'Board');
      const list = board.getByRole('list', { name: 'Statements' });
      const hint = board.getByRole('region', { name: 'Hint' });
      const ask = board.getByRole('button', { name: /Hint$/ });
      await press(page, ask);
      await expect(hint).toBeVisible();
      await page.waitForTimeout(300);
      // Below the hint's own, so that the ticked one can be whole without it
      await press(
        page,
        list.locator('[data-point="clue 4"]').getByRole('button').first(),
      );
      await expect(hint).toBeHidden();
      await list.evaluate(ul => ul.scrollTo(0, 0));
      await page.waitForTimeout(400);
      await press(page, ask);
      await expect(hint).toBeVisible();
      await page.waitForTimeout(400);
      const isWhole = await list.evaluate(ul => {
        const { top, bottom } = ul.getBoundingClientRect();
        const start = top + parseFloat(getComputedStyle(ul).paddingTop);
        return [...ul.querySelectorAll('[data-hinted]')].map(line => {
          const box = line.getBoundingClientRect();
          return box.top >= start - 1 && box.bottom <= bottom + 1;
        });
      });
      expect(isWhole).toEqual([true]);
    },
  );

  test.describe(
    'by a number key, in a window too low for every statement',
    { tag: '@desktop-only' },
    () => {
      const rosa = memberOf(HARD, 'Rosa');
      const own = HARD.clues.find(clue => namedIn(clue).includes(rosa.id))!;
      const lines = (page: Page) =>
        screen(page, 'Board')
          .getByRole('list', { name: 'Statements' })

          // Those out of sight have no role
          .locator('[data-point]');
      /**
       * Rosa's only statement is the last of seven, and out of sight. Low enough
       * for that also on Linux, where fewer of them take a second line
       */
      const lastInSight = async (page: Page) => {
        await page.setViewportSize({ width: 800, height: 410 });
        await onBoard(
          page,
          saveWith(skipOnboarding, ...solvedBefore(HARD.id), save =>
            startIncident(save, HARD.id),
          ),
        );
        await expect(lines(page).last()).toHaveText(own.text);
        await expect(lines(page).last()).toBeHidden();
        const shown = await lines(page).evaluateAll(all =>
          all.flatMap((line, n) =>
            getComputedStyle(line).visibility === 'visible' ? [n] : [],
          ),
        );
        return lines(page).nth(shown.at(-1)!);
      };
      const pickRosa = async (page: Page) => {
        await page.keyboard.press(String(HARD.cast.length));
        await expect(castMember(page, rosa.name)).toHaveAttribute(
          'aria-pressed',
          'true',
        );
      };

      test('their statement comes into sight after a box was ticked', async ({
        page,
      }) => {
        const line = await lastInSight(page);
        await line.getByRole('button').first().click();
        await page.mouse.move(0, 0);
        await pickRosa(page);
        await expect(lines(page).last()).toBeVisible();
        await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), rosa.id));
      });

      test('a statement that slides under the resting mouse is not looked at until the mouse moves', async ({
        page,
      }) => {
        const line = await lastInSight(page);
        const { x, y, width, height } = (await line.boundingBox())!;
        const [atX, atY] = [x + width / 2, y + height / 2];
        await page.mouse.move(atX, atY);
        await expect(line).toHaveAttribute('data-looked');
        await pickRosa(page);
        await expect(lines(page).last()).toBeVisible();
        // Longer than a statement's place takes to come
        await page.waitForTimeout(500);
        await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), rosa.id));

        const under = () =>
          lines(page).evaluateAll(
            (all, y) =>
              all.findIndex(each => {
                const box = each.getBoundingClientRect();
                return box.top <= y && box.bottom > y;
              }),
            atY,
          );
        const now = await under();
        await page.mouse.move(atX + 3, atY);
        await expect(lines(page).nth(now)).toHaveAttribute('data-looked');
      });
    },
  );
});

test.describe('a press on a statement', () => {
  const isPicked = (page: Page, name: string) =>
    expect(castMember(page, name)).toHaveAttribute('aria-pressed', 'true');
  const byType = (type: string, subject: typeof nadia) =>
    HARD.clues.find(clue => clue.type === type && clue.subject === subject.id)!
      .text;
  const ABOUT_THEO = byType('inRoom', theo);
  const PAIR = byType('relativePosition', lena);
  const NOBODY = HARD.clues.find(({ type }) => type === 'roomCount')!;
  const say = (page: Page, text: string) =>
    press(page, lineOf(page, text).getByText(text.split(' ').at(-1)!));
  const boxOf = (page: Page, text: string) =>
    lineOf(page, text).getByRole('button', { name: text, exact: true });

  test('selects who it is about and shows where they can go, its box ticks it', async ({
    page,
  }) => {
    await onHard(page);
    await press(page, castMember(page, 'Lena'));
    for (let i = 0; i < 2; i++) {
      await say(page, ABOUT_THEO);
      await isPicked(page, 'Theo');
      await expect(castMember(page, 'Theo')).toHaveAccessibleName(
        /^Theo, not placed$/,
      );
      await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), theo.id));
    }
    await expect(boxOf(page, ABOUT_THEO)).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await press(page, boxOf(page, PAIR));
    await expect(boxOf(page, PAIR)).toHaveAttribute('aria-pressed', 'true');
    await isPicked(page, 'Theo');
  });

  test('about two goes from one to the other, on a name or beside it, and stays where it is', async ({
    page,
  }) => {
    await onHard(page);
    await press(page, castMember(page, 'Theo'));
    await atRest(page);
    const line = lineOf(page, PAIR);
    const top = async () => Math.round((await line.boundingBox())!.y);
    const before = await top();
    const words = line.getByText('was in the row');
    const name = line.getByRole('button', { name: /^Lena: / });
    for (const [target, member] of [
      [words, lena],
      [name, nadia],
      [name, lena],
      [words, nadia],
    ] as const) {
      await press(page, target);
      await isPicked(page, member.name);
      await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), member.id));
      expect(await top()).toBe(before);
    }

    // With Nadia placed only Lena is left, whichever name is pressed
    await press(page, cell(page, HARD, HARD.solution.get(nadia.id)!));
    await press(page, castMember(page, 'Theo'));
    for (let i = 0; i < 2; i++) {
      await press(page, line.getByRole('button', { name: /^Nadia: / }));
      await isPicked(page, 'Lena');
    }
  });

  test(
    'on a phone the first press after opening leaves it under the finger',
    { tag: '@phone-only' },
    async ({ page }) => {
      await onHard(page);
      const line = lineOf(page, PAIR);
      const { x, y, width, height } = (await line.boundingBox())!;
      const tap = () => page.touchscreen.tap(x + width / 2, y + height / 2);
      await tap();
      await isPicked(page, 'Lena');
      await page.waitForTimeout(400);
      await tap();
      await isPicked(page, 'Nadia');
    },
  );

  test(
    'of a mouse gives way to the next statement pointed at',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onHard(page);
      await say(page, ABOUT_THEO);
      const own = canGoTo(HARD, emptyBoard(), theo.id);
      await expectYellow(page, HARD, own);
      await look(page, NOBODY.text);
      await expectYellow(page, HARD, clueCells(HARD, NOBODY));
      await page.mouse.move(0, 0);
      await expectYellow(page, HARD, own);
    },
  );

  test('that names nobody to place selects nobody and shows its place', async ({
    page,
  }) => {
    await onHard(page);
    await press(page, castMember(page, 'Theo'));
    await say(page, NOBODY.text);
    await isPicked(page, 'Theo');
    await expectYellow(page, HARD, clueCells(HARD, NOBODY));
    if (await touching(page)) await say(page, NOBODY.text);
    else await page.mouse.move(0, 0);
    await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), theo.id));

    await press(page, cell(page, HARD, HARD.solution.get(theo.id)!));
    await press(page, castMember(page, 'Lena'));
    await say(page, ABOUT_THEO);
    await isPicked(page, 'Lena');
  });

  test('never switches a maybe, and ends Cross out', async ({ page }) => {
    await onHard(page);
    await press(page, castMember(page, 'Theo'));
    await press(page, castMember(page, 'Theo'));
    const maybe = castMember(page, 'Theo');
    await expect(maybe).toHaveAccessibleName(/, maybe,/);
    await say(page, ABOUT_THEO);
    await say(page, ABOUT_THEO);
    await expect(maybe).toHaveAccessibleName(/, maybe,/);
    await press(page, lineOf(page, PAIR).getByText('was in the row'));
    await expect(castMember(page, 'Lena')).toHaveAccessibleName(
      /^Lena, not placed$/,
    );

    await press(page, crossTool(page));
    await expect(crossTool(page)).toHaveAttribute('aria-pressed', 'true');
    await say(page, ABOUT_THEO);
    await expect(crossTool(page)).toHaveAttribute('aria-pressed', 'false');
    await isPicked(page, 'Theo');
    // Whoever was selected before, too
    await press(page, crossTool(page));
    await say(page, ABOUT_THEO);
    await expect(crossTool(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(castMember(page, 'Theo')).toHaveAccessibleName(
      /^Theo, not placed$/,
    );
  });

  test('selects nobody under an open hint, where a click ticks', async ({
    page,
  }) => {
    await onHard(page);
    await press(page, castMember(page, 'Lena'));
    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /^Hint/ }),
    );
    await say(page, ABOUT_THEO);
    await isPicked(page, 'Lena');
    await expect(boxOf(page, ABOUT_THEO)).toHaveAttribute(
      'aria-pressed',
      String(!(await touching(page))),
    );
  });

  test('selects nobody in Day One, where a click ticks and a tap shows its place', async ({
    page,
  }) => {
    await onBoard(page, saveWith(startDayOne));
    await press(page, castMember(page, 'Jo'));
    const { clues } = dayOne();
    const about = clues.find(({ text }) => text === 'Uwe was by a window.')!;
    await say(page, about.text);
    await isPicked(page, 'Jo');
    const isTouch = await touching(page);
    await expect(boxOf(page, about.text)).toHaveAttribute(
      'aria-pressed',
      String(!isTouch),
    );
    if (isTouch) await expectYellow(page, dayOne(), clueCells(dayOne(), about));
  });

  test('shows the statement’s own place with the option off', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem('postmortem:can-go', 'off'),
    );
    await onHard(page);
    await say(page, ABOUT_THEO);
    await isPicked(page, 'Theo');
    const about = HARD.clues.find(({ text }) => text === ABOUT_THEO)!;
    await expectYellow(page, HARD, clueCells(HARD, about));
    if (await touching(page)) await say(page, ABOUT_THEO);
    else await page.mouse.move(0, 0);
    await expectYellow(page, HARD, null);
  });

  test(
    'leaves the option its say while the statement is still marked',
    { tag: '@phone-only' },
    async ({ page }) => {
      await page.addInitScript(() => {
        if (!localStorage.getItem('postmortem:can-go'))
          localStorage.setItem('postmortem:can-go', 'off');
      });
      await onHard(page);
      await say(page, ABOUT_THEO);
      const about = HARD.clues.find(({ text }) => text === ABOUT_THEO)!;
      await expectYellow(page, HARD, clueCells(HARD, about));
      await chooseMore(page, 'Options');
      await choose(page, /^Show where they fit/);
      await choose(page, 'Close');
      await expectYellow(page, HARD, canGoTo(HARD, emptyBoard(), theo.id));
    },
  );
});
