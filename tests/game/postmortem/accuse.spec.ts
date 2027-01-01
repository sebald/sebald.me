import type { Locator, Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import {
  type CastId,
  CastIdSchema,
  type Incident,
  parseIncident,
} from '@sebald/postmortem/lib/incident';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import { refusingAt } from '@sebald/postmortem/lib/rules';
import type { Save } from '@sebald/postmortem/lib/save';

import inc001 from '../../../packages/postmortem/src/incidents/inc-001.json' with { type: 'json' };
import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import { ROOM_SIGNS } from '../../../packages/postmortem/src/ui/room-signs';
import {
  castMember,
  cell,
  choose,
  dayOne,
  expect,
  faceOf,
  longPress,
  moreMenu,
  nameCulprit,
  openStatements,
  openWith,
  plateOf,
  press,
  recordEvents,
  reload,
  saveWith,
  screen,
  storedSave,
  test,
  startDayOne,
  touching,
  atRest,
} from './game';

const incident = dayOne();

const placedAt =
  (places: Record<string, Position>) =>
  (save: Save): Save =>
    keepBoard(
      startDayOne(save),
      'INC-000',
      Object.entries(places)
        .map(([member, position]): Action => ({
          kind: 'place',
          member: CastIdSchema.parse(member),
          position,
        }))
        .reduce(act, emptyBoard()),
    );

const SOLVED = Object.fromEntries(incident.solution);

/** Every row and column held, but Jo is not on the sofa */
const JO_OFF_THE_SOFA = {
  ...SOLVED,
  jo: [3, 2],
  intern: [4, 3],
  it: [1, 1],
} as Record<string, Position>;

const onBoard = async (page: Page, save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const board = (page: Page) => screen(page, 'Board');

const action = (page: Page, name: string) =>
  board(page)
    .getByRole('group', { name: 'Actions' })
    .getByRole('button', { name: new RegExp(`^${name}`) });

const QUESTION = 'Everything fits! So who was alone with the laptop?';
const WRONG = 'Everyone has a place, but something doesn’t fit yet.';

const says = (page: Page, text: string) =>
  expect(
    board(page)
      .getByRole('region', { name: 'Ghost' })
      .getByText(text, { exact: false }),
  ).toBeVisible();

const at = (page: Page, member: string) =>
  cell(page, incident, SOLVED[member]!);

const asked = async (page: Page) => {
  await says(page, QUESTION);
  await expect(at(page, 'intern')).toHaveAccessibleName(/press to name them$/);
};

const current = async (page: Page) =>
  (await storedSave(page)).incidents['INC-000']?.current;

const heard = (page: Page, text: string) =>
  expect(
    page.locator('[aria-live]').filter({ hasText: text }).first(),
  ).toBeAttached();

const yoghurt = (): Incident => {
  const result = parseIncident(inc001);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
};

/** Two people who trade columns, so every row and column still holds one */
const traded = (of: Incident) => {
  const entries = [...of.solution];
  for (const [i, [one, [row, column]]] of entries.entries())
    for (const [other, [otherRow, otherColumn]] of entries.slice(i + 1)) {
      const cells: [CastId, Position][] = [
        [one, [row, otherColumn]],
        [other, [otherRow, column]],
      ];
      if (cells.every(([member, cell]) => !refusingAt(of, member, cell)))
        return new Map([...of.solution, ...cells]);
    }
  throw new Error('nobody can trade');
};

/**
 * On the smallest phones no face has its name under it: while the ghost asks,
 * whoever can be named wears it on the board, with nothing on top of it
 */
const namesOnFigures = async (page: Page, of: Incident) => {
  await expect(
    board(page)
      .getByRole('region', { name: 'Ghost' })
      .locator('[data-slot=speech-bubble]'),
  ).toBeVisible();
  const cards = board(page).getByRole('group', { name: 'Cast' });
  for (const { id, name } of of.cast) {
    const face = castMember(page, name);
    await expect(face).toHaveCount(1);
    await expect(
      plateOf(
        cards
          .locator('[data-slot=face]')
          .nth(of.cast.findIndex(one => one.id === id)),
      ),
      `${name}, only the target has a plate on the face`,
    ).toHaveCount(id === of.target ? 1 : 0);
    if (id === of.target) continue;
    const figure = board(page)
      .getByRole('gridcell')
      .getByText(new RegExp(`(^|\\s)${name.split(' ').at(-1)}$`, 'i'));
    await expect(figure, name).toBeVisible();
    expect(await hiddenParts(figure), `${name} on the board`).toEqual([]);
  }
  for (const portrait of await board(page)
    .getByRole('group', { name: 'Put on the board' })
    .locator('[data-slot=portrait]')
    .all())
    expect(await hiddenParts(portrait), 'a face').toEqual([]);
  expect(
    await hiddenParts(plateOf(faceOf(cards, /, the target/))),
    'the target’s plate',
  ).toEqual([]);
};

/**
 * What lies over it, by points all over it, or that it leaves the screen.
 * The ghost and the figures let a press through, so all of them take it here
 */
const hiddenParts = (part: Locator) =>
  part.evaluate(element => {
    const all = document.createElement('style');
    all.textContent = '* { pointer-events: auto !important }';
    document.head.append(all);
    const { left, top, width, height } = element.getBoundingClientRect();
    const over = new Set<string>();
    for (const across of [0.05, 0.25, 0.5, 0.75, 0.95])
      for (const down of [0.1, 0.5, 0.9]) {
        const at = [left + width * across, top + height * down] as const;
        // All that is painted there, the uppermost first
        const pile = document.elementsFromPoint(...at);
        if (pile.length === 0) over.add('the edge of the screen');
        const own = pile.findIndex(
          one => element.contains(one) || one.contains(element),
        );
        for (const one of pile.slice(0, own < 0 ? pile.length : own)) {
          // Its own marks and its press area belong to a face
          const face = element.closest(
            '[aria-label="Put on the board"] > *, [aria-label=Cast] > *',
          );
          if (face?.contains(one)) continue;
          // A box that only keeps room shows nothing
          const { backgroundColor, backgroundImage, borderWidth } =
            getComputedStyle(one);
          const isEmpty =
            /, 0\)$|^transparent$/.test(backgroundColor) &&
            backgroundImage === 'none' &&
            borderWidth === '0px' &&
            !(one instanceof SVGElement) &&
            [...one.childNodes].every(
              node =>
                node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim(),
            );
          if (isEmpty) continue;
          over.add(
            one.closest('[data-slot=speech-bubble]')
              ? 'the bubble'
              : one.closest('[data-figure]')
                ? 'a figure'
                : one.closest('[data-slot=ghost], [data-ghost-figure]')
                  ? 'the ghost'
                  : `${one.tagName} ${one.getAttribute('class')?.slice(0, 80)}`,
          );
        }
      }
    all.remove();
    return [...over];
  });

test.describe('the ending', () => {
  test('the goal is on show from the start, and there is no button to file', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placedAt({})));
    // On a phone it is in the list, and over the board only read out
    const around = (await touching(page))
      ? board(page).getByRole('list', { name: 'Statements' })
      : board(page);
    await expect(
      around.getByText('Who was alone with the laptop?', { exact: true }),
    ).toBeVisible();
    await expect(action(page, 'Hint')).toBeVisible();
    await expect(board(page).getByRole('button', { name: /File/ })).toHaveCount(
      0,
    );
  });

  test('a full board that does not fit is doubted, without a word on what is wrong', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placedAt(JO_OFF_THE_SOFA)));
    await says(page, WRONG);
    await heard(page, WRONG);
    await expect(
      board(page).getByRole('region', { name: 'Ghost' }),
    ).not.toContainText(/Jo|sofa|statement/);
    const run = await current(page);
    expect(run?.rejected).toBe(0);
    expect(run?.hints).toBe(0);

    await press(
      page,
      board(page).getByRole('button', { name: /^Keep looking/ }),
    );
    await expect(board(page).getByText(WRONG)).toBeHidden();
    await press(page, cell(page, incident, JO_OFF_THE_SOFA.jo!));
    await press(page, cell(page, incident, JO_OFF_THE_SOFA.jo!));
    await expect(castMember(page, 'Jo')).toHaveAccessibleName(/not placed/);
    await press(page, cell(page, incident, JO_OFF_THE_SOFA.jo!));
    await says(page, WRONG);
  });

  test('a full board that does not fit goes on the card, each arrangement once', async ({
    page,
  }) => {
    const of = yoghurt();
    const wrong = traded(of);
    const events = await recordEvents(page);
    const misses = async () =>
      (await storedSave(page)).incidents['INC-001']?.current?.misses;
    await openWith(
      page,
      saveWith(
        skipOnboarding,
        save => startIncident(save, 'INC-001'),
        save =>
          keepBoard(
            save,
            'INC-001',
            [...wrong]
              .map(([member, position]): Action => ({
                kind: 'place',
                member,
                position,
              }))
              .reduce(act, emptyBoard()),
          ),
      ),
    );
    await choose(page, 'Continue');
    const doubt = board(page).getByRole('region', { name: 'Ghost' });
    await expect(doubt).toContainText('I’ve noted it on the card.');
    await expect.poll(misses).toBe(1);
    await expect.poll(events).toContainEqual({
      type: 'board:miss',
      incident: 'INC-001',
      severity: of.severity,
      misses: 1,
    });

    const [moved] = [...wrong].filter(
      ([id, at]) => String(at) !== String(of.solution.get(id)),
    );
    const { name } = of.cast.find(({ id }) => id === moved![0])!;
    await press(page, castMember(page, name));
    await press(page, cell(page, of, moved![1]));
    await expect(doubt).toBeHidden();
    await press(page, action(page, 'Undo'));
    await expect(doubt).toBeVisible();
    await expect.poll(misses).toBe(1);

    for (const [id, at] of of.solution) {
      if (String(wrong.get(id)) === String(at)) continue;
      const member = of.cast.find(other => other.id === id)!;
      await press(page, castMember(page, member.name));
      await press(page, cell(page, of, wrong.get(id)!));
    }
    for (const [id, at] of of.solution) {
      if (String(wrong.get(id)) === String(at)) continue;
      const member = of.cast.find(other => other.id === id)!;
      if (
        /not placed/.test(
          (await castMember(page, member.name).getAttribute('aria-label')) ??
            '',
        )
      ) {
        await press(page, castMember(page, member.name));
        await press(page, cell(page, of, at));
      }
    }
    await nameCulprit(page, of.cast.find(({ id }) => id === of.culprit)!.name);
    const result = screen(page, 'Result');
    await expect(result).toBeVisible();
    await expect(
      result.getByRole('heading', { name: 'Solved!' }),
    ).toBeVisible();
    await expect(result).toContainText(/Wrong full boards\s*1(?!\d)/);
    expect((await storedSave(page)).incidents['INC-001']?.best?.misses).toBe(1);
  });

  test('“Show me” is the normal hint and counts as one', async ({ page }) => {
    await onBoard(page, saveWith(placedAt(JO_OFF_THE_SOFA)));
    await says(page, WRONG);
    await press(page, board(page).getByRole('button', { name: /^Show me/ }));
    await expect(
      board(page).getByRole('region', { name: 'Hint' }),
    ).toBeVisible();
    await expect.poll(async () => (await current(page))?.hints).toBe(1);
    await press(page, board(page).getByRole('button', { name: /^Got it/ }));
    await expect(board(page).getByText(WRONG)).toBeHidden();
  });

  test(
    'Escape keeps looking before it opens More',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(placedAt(JO_OFF_THE_SOFA)));
      await says(page, WRONG);
      await page.keyboard.press('Escape');
      await expect(board(page).getByText(WRONG)).toBeHidden();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(moreMenu(page)).toBeVisible();
    },
  );

  test('the press that places the last one is no answer', async ({ page }) => {
    // The culprit last: a double press on them would name them
    const { it, ...three } = SOLVED;
    await onBoard(page, saveWith(placedAt(three)));
    await press(page, castMember(page, 'Uwe'));
    await press(page, cell(page, incident, it!));
    await press(page, cell(page, incident, it!));
    await asked(page);
    await heard(page, QUESTION);
    expect((await current(page))?.rejected).toBe(0);
    expect((await current(page))?.board.placements).toEqual(SOLVED);
  });

  test('while the ghost asks nobody moves, and only people are answers', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await expect(action(page, 'Hint')).toBeDisabled();
    await expect(at(page, 'laptop')).not.toHaveAccessibleName(/press to name/);
    await press(page, at(page, 'laptop'));
    await press(page, castMember(page, 'the laptop'));
    await press(page, cell(page, incident, [3, 3]));
    await longPress(page, cell(page, incident, [3, 3]));
    await says(page, QUESTION);
    const run = await current(page);
    expect(run?.rejected).toBe(0);
    expect(run?.board.placements).toEqual(SOLVED);
    expect(run?.board.crossed).toEqual([]);
  });

  test(
    'on small phones the question leaves the names on show, each line on its card',
    { tag: '@phone-only' },
    async ({ page }) => {
      for (const size of [
        { width: 360, height: 640 },
        { width: 375, height: 553 },
      ]) {
        await page.setViewportSize(size);
        await onBoard(page, saveWith(placedAt(SOLVED)));
        await asked(page);
        const cards = board(page).getByRole('group', { name: 'Cast' });
        await expect(cards.getByText('Laptop', { exact: true })).toBeVisible();
        const spare = await cards.evaluate(row => {
          const card = row.lastElementChild!;
          const text = document.createRange();
          text.selectNodeContents(
            card.querySelector('[data-slot=nameplate] > span > :last-child')!,
          );
          const line = text.getBoundingClientRect();
          const { left, right } = card.getBoundingClientRect();
          return Math.min(line.left - left, right - line.right);
        });
        expect(spare, `${size.width} wide`).toBeGreaterThan(0);
      }
    },
  );

  test(
    'the question leaves them on show over a six by six board too',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      const { id, solution } = yoghurt();
      const full = [...solution]
        .map(([member, position]): Action => ({
          kind: 'place',
          member,
          position,
        }))
        .reduce(act, emptyBoard());
      for (const [width, height, deviceScaleFactor] of [
        [375, 553, 3],
        [390, 553, 3],
        [360, 640, 3],
      ] as const) {
        const page = await browser.newPage({
          viewport: { width, height },
          deviceScaleFactor,
          isMobile: true,
          hasTouch: true,
          baseURL: project.use.baseURL,
        });
        await onBoard(
          page,
          saveWith(
            skipOnboarding,
            save => startIncident(save, id),
            save => keepBoard(save, id, full),
          ),
        );
        await says(page, 'Everything fits!');
        const cards = board(page).getByRole('group', { name: 'Cast' });
        if (height < 640) await namesOnFigures(page, yoghurt());
        else
          for (const name of ['Walter', 'Yoghurt'])
            await expect(
              cards.getByText(name, { exact: true }),
              `${name} at ${width} by ${height}`,
            ).toBeVisible();
        await page.close();
      }
    },
  );

  test(
    'on the smallest phone the question and a wrong answer cover no face, nor the X or the bar',
    { tag: '@phone-only' },
    async ({ browser }, { project }) => {
      test.slow();
      const all = INCIDENT_FILES.map(file => {
        const result = parseIncident(file);
        if (!result.ok) throw new Error(result.errors.join('\n'));
        return result.incident;
      });
      // The longest questions and the longest answer
      for (const id of ['INC-006', 'INC-047', 'INC-049']) {
        const index = all.findIndex(incident => incident.id === id);
        const { cast, culprit, target, solution } = all[index]!;
        const full = [...solution]
          .map(([member, position]): Action => ({
            kind: 'place',
            member,
            position,
          }))
          .reduce(act, emptyBoard());
        const page = await browser.newPage({
          viewport: { width: 375, height: 553 },
          deviceScaleFactor: 2,
          isMobile: true,
          hasTouch: true,
          baseURL: project.use.baseURL,
        });
        await onBoard(
          page,
          saveWith(
            skipOnboarding,
            ...all
              .slice(1, index)
              .map(
                before => (save: Save) =>
                  resolveIncident(startIncident(save, before.id), before.id)!
                    .save,
              ),
            save => startIncident(save, all[index]!.id),
            save => keepBoard(save, all[index]!.id, full),
          ),
        );
        const isClear = async (what: string) => {
          const bubble = (await board(page)
            .getByRole('region', { name: 'Ghost' })
            .locator('[data-slot=speech-bubble]')
            .boundingBox())!;
          const faces = await board(page)
            .getByRole('group', { name: 'Put on the board' })
            .locator('[data-slot=portrait]')
            .all();
          expect(faces).toHaveLength(cast.length + 1);
          for (const face of faces) {
            const { y, height } = (await face.boundingBox())!;
            expect(bubble.y, `${id}, ${what}`).toBeGreaterThanOrEqual(
              y + height - 0.5,
            );
          }
          const bar = (await board(page)
            .getByRole('group', { name: 'Actions' })
            .boundingBox())!;
          expect(
            bubble.y + bubble.height,
            `${id}, ${what}`,
          ).toBeLessThanOrEqual(bar.y + 0.5);
        };
        await says(page, 'Everything fits!');
        await isClear('question');
        const wrong = cast
          .filter(member => member.id !== culprit && member.id !== target)
          .toSorted((a, b) => b.name.length - a.name.length)[0]!;
        await nameCulprit(page, wrong.name);
        await says(page, 'Not ');
        await isClear('answer');
        await page.close();
      }
    },
  );

  test('a wrong guess says why, counts once and leaves the question open', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    const no = 'Not Finn. The laptop was in another room. Look again!';
    await press(page, at(page, 'intern'));
    await says(page, no);
    await heard(page, no);
    await press(page, at(page, 'intern'));
    expect((await current(page))?.rejected).toBe(1);
    await expect.poll(events).toContainEqual(
      expect.objectContaining({
        type: 'postmortem:reject',
        reason: 'culprit',
      }),
    );
    await press(page, castMember(page, 'Jo'));
    await says(page, 'Not Jo.');
    await expect.poll(async () => (await current(page))?.rejected).toBe(2);
  });

  test('a statement ticked while the ghost asks brings no wrong guess back', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await nameCulprit(page, 'Finn');
    await says(page, 'Not Finn.');
    const run = async () => {
      const now = await current(page);
      return { wrong: now?.rejected, ticked: now?.board.ticked.length };
    };
    expect(await run()).toEqual({ wrong: 1, ticked: 0 });

    const list = page.getByRole('dialog', { name: 'Statements' });
    for (const ticked of [1, 0]) {
      await openStatements(page);
      await press(
        page,
        list.getByRole('button', { name: /Jo was sitting/ }).first(),
      );
      await expect.poll(run).toEqual({ wrong: 1, ticked });
      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await says(page, 'Not Finn.');
      await expect(castMember(page, 'Finn')).toHaveAccessibleName(
        /it was not them$/,
      );
    }
    await press(page, castMember(page, 'Finn'));
    await says(page, 'Not Finn.');
    expect(await run()).toEqual({ wrong: 1, ticked: 0 });
  });

  test(
    'a statement ticked while the ghost flies to someone keeps its answer',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await onBoard(page, saveWith(placedAt(SOLVED)));
      await asked(page);
      await nameCulprit(page, 'Finn');
      // The flight waits under the window
      await page.keyboard.press('s');
      await page.keyboard.press('t');
      await expect
        .poll(async () => (await current(page))?.board.ticked.length)
        .toBe(1);
      await page.keyboard.press('Escape');
      await says(page, 'Not Finn.');
      expect((await current(page))?.rejected).toBe(1);
    },
  );

  test('nothing but the ghost tells a wrong board from a right one', async ({
    page,
  }) => {
    const { laptop, ...three } = SOLVED;
    const { jo, ...others } = JO_OFF_THE_SOFA;
    for (const [places, name, last] of [
      [three, 'the laptop', laptop!],
      [others, 'Jo', jo!],
    ] as const) {
      await onBoard(page, saveWith(placedAt(places)));
      await press(page, castMember(page, name));
      await cell(page, incident, last).dispatchEvent('click');
      const early = await action(page, 'Hint').evaluate(
        button => button.ariaDisabled,
      );
      expect(early).toBeNull();
      await action(page, 'Hint').dispatchEvent('click');
      await expect(
        board(page).getByRole('region', { name: 'Hint' }),
      ).toBeHidden();
    }
  });

  test(
    'the ghost waits while a window is open',
    { tag: '@desktop-only' },
    async ({ page }) => {
      const { laptop, ...three } = SOLVED;
      await onBoard(page, saveWith(placedAt(three)));
      await press(page, castMember(page, 'the laptop'));
      await press(page, cell(page, incident, laptop!));
      await page.keyboard.press('s');
      const all = page.getByRole('dialog', { name: 'Statements' });
      await expect(all).toBeVisible();
      await page.waitForTimeout(1000);
      await expect(board(page).getByText(QUESTION)).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(all).toBeHidden();
      await asked(page);
      await heard(page, QUESTION);
    },
  );

  test(
    'a choice made by keys leaves the focus on the board',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(placedAt(JO_OFF_THE_SOFA)));
      await says(page, WRONG);
      await board(page)
        .getByRole('button', { name: /^Keep looking/ })
        .focus();
      await page.keyboard.press('Enter');
      await expect(board(page).getByText(WRONG)).toBeHidden();
      await expect(board(page).locator('[role=gridcell]:focus')).toHaveCount(1);
    },
  );

  test('the rooms’ signs go out while the ghost asks, and only the culprit’s comes back', async ({
    page,
  }) => {
    const { rooms, cells } = incident.board;
    const [row, column] = SOLVED['laptop']!;
    const scene = cells[row - 1]![column - 1]!.room;
    const sign = (kind: (typeof rooms)[number]['kind']) =>
      board(page)
        .locator('[data-slot=room-sign]')
        .filter({ hasText: ROOM_SIGNS[kind].name });
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    for (const { kind } of rooms)
      await expect(sign(kind)).toHaveCSS('opacity', '0');
    await nameCulprit(page, 'Uwe');
    for (const { id, kind } of rooms)
      await expect(sign(kind)).toHaveCSS('opacity', id === scene ? '1' : '0');
  });

  test('a name leaves no gap for a sign that is out', async ({ page }) => {
    const of = yoghurt();
    await page.addInitScript(() =>
      localStorage.setItem('postmortem:names', 'on'),
    );
    await onBoard(
      page,
      saveWith(skipOnboarding, save =>
        keepBoard(startIncident(save, of.id), of.id, {
          ...emptyBoard(),
          placements: of.solution,
        }),
      ),
    );
    await says(page, 'Everything fits!');
    // Walter stands in the server room, whose sign fills the wall under him
    const figure = board(page).locator('[data-figure=boss]');
    const plate = board(page)
      .getByRole('grid')
      .locator('[data-slot=nameplate]')
      .filter({ hasText: /^Walter$/ });
    await atRest(page);
    const { y, height } = (await figure.boundingBox())!;
    const name = (await plate.boundingBox())!;
    expect(name.y - y - height).toBeLessThan(height / 10);
  });

  test('a name stays clear of a sign until it has faded', async ({ page }) => {
    const of = yoghurt();
    const walter = CastIdSchema.parse('boss');
    const [last, ...others] = [...of.solution].filter(([id]) => id !== walter);
    await page.addInitScript(() =>
      localStorage.setItem('postmortem:names', 'on'),
    );
    await onBoard(
      page,
      saveWith(skipOnboarding, save =>
        keepBoard(startIncident(save, of.id), of.id, {
          ...emptyBoard(),
          placements: new Map([...others, [walter, of.solution.get(walter)!]]),
        }),
      ),
    );
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const name = of.cast.find(({ id }) => id === last![0])!.name;
    await press(page, castMember(page, name));
    await page.evaluate(() => {
      const seen = { frames: 0, overlap: 0 };
      Object.assign(window, { seen });
      const look = () => {
        const signs = [
          ...document.querySelectorAll('[data-slot=room-sign]'),
        ].filter(sign => {
          const opacity = Number(getComputedStyle(sign).opacity);
          if (opacity > 0 && opacity < 1) seen.frames++;
          return opacity > 0;
        });
        const plates = document.querySelectorAll(
          '[role=grid] [data-slot=nameplate]',
        );
        for (const plate of plates)
          for (const sign of signs) {
            const a = plate.getBoundingClientRect();
            const b = sign.getBoundingClientRect();
            if (a.right <= b.left || b.right <= a.left) continue;
            seen.overlap = Math.max(
              seen.overlap,
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
            );
          }
        requestAnimationFrame(look);
      };
      look();
    });
    await press(page, cell(page, of, last![1]));
    await says(page, 'Everything fits!');
    const seen = await page.evaluate(
      () =>
        (window as unknown as { seen: { frames: number; overlap: number } })
          .seen,
    );
    expect(seen.frames).toBeGreaterThan(0);
    expect(seen.overlap).toBeLessThan(1);
  });

  test('on a full board with a mistake, it says that someone has to move', async ({
    page,
  }) => {
    const of = yoghurt();
    const places = traded(of);
    await onBoard(
      page,
      saveWith(skipOnboarding, save =>
        keepBoard(startIncident(save, of.id), of.id, {
          ...emptyBoard(),
          placements: places,
        }),
      ),
    );
    await says(page, WRONG);
    await press(
      page,
      board(page).getByRole('button', { name: /^Keep looking/ }),
    );
    const taken = [...places.values()];
    const free = of.board.cells
      .flat()
      .find(
        ({ position: [row, column], furniture }) =>
          furniture === null &&
          !taken.some(at => at[0] === row && at[1] === column),
      )!;
    await press(page, cell(page, of, free.position));
    await expect(
      board(page).getByText('Everyone is placed. Pick who to move.'),
    ).toBeVisible();
  });

  test('Undo goes back to playing', async ({ page }) => {
    const { laptop, ...three } = SOLVED;
    await onBoard(page, saveWith(placedAt(three)));
    await press(page, castMember(page, 'the laptop'));
    await press(page, cell(page, incident, laptop!));
    await asked(page);
    await press(page, action(page, 'Undo'));
    await expect(castMember(page, 'the laptop')).toHaveAccessibleName(
      /not placed$/,
    );
    await expect(at(page, 'intern')).not.toHaveAccessibleName(/press to name/);
    await expect(action(page, 'Hint')).toBeEnabled();
  });

  for (const by of ['cell', 'face', 'number'] as const)
    test(
      `the culprit named by their ${by} resolves the incident`,
      by === 'number' ? { tag: '@desktop-only' } : {},
      async ({ page }) => {
        const events = await recordEvents(page);
        await onBoard(page, saveWith(placedAt(SOLVED)));
        await asked(page);
        if (by === 'cell') await press(page, at(page, 'it'));
        else if (by === 'face') await press(page, castMember(page, 'Uwe'));
        else
          await page.keyboard.press(
            String(incident.cast.findIndex(({ id }) => id === 'it') + 1),
          );
        await says(page, 'Uwe! Alone with the laptop the whole time.');
        await heard(page, 'Uwe! Alone with the laptop the whole time.');
        const result = screen(page, 'Result');
        await expect(result).toBeVisible();
        await expect(
          result.getByText(incident.reveal, { exact: false }),
        ).toBeVisible();
        await expect(
          result.getByText('Root cause: Uwe').first(),
        ).toBeAttached();
        await expect(result.getByText('Time')).toBeVisible();
        await expect(result.getByText('Wrong person named')).toBeVisible();
        await expect(
          result.getByText(
            'It was Uwe, alone with the laptop in the IT corner.',
          ),
        ).toBeVisible();
        await expect.poll(events).toContainEqual(
          expect.objectContaining({
            type: 'incident:resolve',
            incident: 'INC-000',
          }),
        );
        await expect.poll(events).toContainEqual({ type: 'onboarding:finish' });
        const progress = (await storedSave(page)).incidents['INC-000'];
        expect(progress?.current).toBeNull();
        expect(progress?.best).not.toBeNull();

        await choose(page, 'Next: The Missing Yoghurt');
        await expect(screen(page, 'Briefing')).toBeVisible();
      },
    );

  test('a press skips on to the result, and is no press there', async ({
    page,
  }, info) => {
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await press(page, at(page, 'it'));
    await says(page, 'Uwe! Alone with the laptop the whole time.');
    await page.waitForTimeout(400);
    if (info.project.name === 'phone') await page.touchscreen.tap(200, 300);
    else await page.keyboard.press('Enter');
    await expect(screen(page, 'Result')).toBeVisible({ timeout: 1000 });
    await page.waitForTimeout(300);
    await expect(screen(page, 'Result')).toBeVisible();
  });

  test('whoever was named wrongly is out, and heard to be', async ({
    page,
  }) => {
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await nameCulprit(page, 'Jo');
    await says(page, 'Not Jo.');
    await expect(castMember(page, 'Jo')).toHaveAccessibleName(
      /it was not them$/,
    );
    await nameCulprit(page, 'Finn');
    await says(page, 'Not Finn.');
    await press(page, castMember(page, 'Jo'));
    await says(page, 'Not Finn.');
    const progress = (await storedSave(page)).incidents['INC-000'];
    expect(progress?.current?.rejected).toBe(2);
  });

  test('with motion the answer waits for the ghost, and a press goes on from the scene', async ({
    page,
  }, info) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await press(page, at(page, 'jo'));
    await says(page, 'Not Jo.');
    await press(page, at(page, 'it'));
    await says(page, 'Uwe! Alone with the laptop the whole time.');
    const result = screen(page, 'Result');
    const goOn = result.getByRole('button', { name: 'Go on to the result' });
    await expect(goOn).toBeVisible();
    // Each finishes what is running: the lights, the excuse, the silence
    // and the flash
    const card = result.getByRole('heading', { name: 'Solved!' });
    for (let presses = 0; presses < 4 && (await goOn.isVisible()); presses++) {
      await page.waitForTimeout(400);
      if (await card.isVisible()) break;
      if (info.project.name === 'phone') await goOn.tap();
      else await page.keyboard.press('Enter');
    }
    await expect(card).toBeVisible({ timeout: 1000 });
    await expect(goOn).toBeHidden();
  });

  for (const [what, placed, words] of [
    ['asks', SOLVED, QUESTION],
    ['doubts', JO_OFF_THE_SOFA, WRONG],
    ['says who it was not', SOLVED, 'Not Jo.'],
  ] as const)
    test(`the ghost ${what} from beside its words, which open once it is there`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await openWith(page, saveWith(placedAt(placed)));
      await page.evaluate(words => {
        const seen: string[] = [];
        Object.assign(window, { __early: seen });
        const look = () => {
          const ghost = document.querySelector(
            '[data-plan] > [data-slot=ghost]',
          );
          const bubble = document.querySelector(
            'section[aria-label=Ghost] [data-slot=speech-bubble]',
          );
          if (
            bubble?.textContent.includes(words) &&
            bubble.checkVisibility({ visibilityProperty: true })
          ) {
            if (!ghost) seen.push('no ghost');
            // The float starts as it arrives, in the step that opens the words
            for (const each of ghost?.getAnimations({ subtree: true }) ?? []) {
              const name =
                each instanceof CSSAnimation ? each.animationName : 'glide';
              if (each.playState === 'running' && name !== 'ghost-floats')
                seen.push(name);
            }
            return;
          }
          requestAnimationFrame(look);
        };
        look();
      }, words);
      await choose(page, 'Continue');
      if (words === 'Not Jo.') {
        await says(page, QUESTION);
        await press(page, at(page, 'jo'));
      }
      await says(page, words);
      expect(
        await page.evaluate(
          () => (window as unknown as { __early: string[] }).__early,
        ),
      ).toEqual([]);
      const ghost = (await page
        .locator('[data-plan] > [data-slot=ghost]')
        .boundingBox())!;
      const bubble = (await board(page)
        .getByRole('region', { name: 'Ghost' })
        .locator('[data-slot=speech-bubble]')
        .boundingBox())!;
      const gap = bubble.x - (ghost.x + ghost.width);
      expect(gap).toBeGreaterThan(0);
      expect(gap).toBeLessThan(30);
      const middle = ghost.y + ghost.height / 2;
      expect(middle).toBeGreaterThan(bubble.y);
      expect(middle).toBeLessThan(bubble.y + bubble.height);
      const plan = (await page.locator('[data-plan]').boundingBox())!;
      expect(
        ghost.x >= plan.x + plan.width || ghost.y >= plan.y + plan.height,
      ).toBe(true);
    });

  for (const of of [incident, yoghurt()])
    for (const reducedMotion of ['reduce', 'no-preference'] as const)
      for (const [project, width, height] of [
        ['desktop', 1280, 800],
        ['desktop', 900, 500],
        ['phone', 412, 839],
        ['phone', 375, 553],
      ] as const)
        test(
          `${of.id}: the ghost says who it was from where it points at them, ${width} by ${height}, motion: ${reducedMotion}`,
          { tag: `@${project}-only` },
          async ({ page }) => {
            await page.setViewportSize({ width, height });
            await page.emulateMedia({ reducedMotion });
            const full = [...of.solution]
              .map(([member, position]): Action => ({
                kind: 'place',
                member,
                position,
              }))
              .reduce(act, emptyBoard());
            await onBoard(
              page,
              saveWith(of === incident ? startDayOne : skipOnboarding, save =>
                keepBoard(startIncident(save, of.id), of.id, full),
              ),
            );
            await says(page, 'Everything fits!');
            // The bubble rises and glides with the ghost, so one look would
            // depend on when it is. The figures and not their cells: those are
            // wider, and the bubble may reach over the empty floor at their edge
            await page.evaluate(
              ([culprit, target]) => {
                const seen: Record<string, number>[] = [];
                Object.assign(window, { __seen: seen });
                const boxOf = (selector: string) =>
                  [...document.querySelectorAll(selector)]
                    .find(each =>
                      each.checkVisibility({ visibilityProperty: true }),
                    )
                    ?.getBoundingClientRect();
                const apart = (one: DOMRect, other: DOMRect) =>
                  Math.hypot(
                    Math.max(0, one.left - other.right, other.left - one.right),
                    Math.max(0, one.top - other.bottom, other.top - one.bottom),
                  );
                const targetFigure = `[data-plan] [data-figure="${target}"]`;
                const stood = boxOf(targetFigure)!;
                const look = () => {
                  requestAnimationFrame(look);
                  const words = boxOf(
                    '[data-plan] section[aria-label=Ghost] [data-slot=speech-bubble]',
                  );
                  // What is drawn: its frame stays on the floor in the wave
                  const ghost = boxOf(
                    '[data-plan] > [data-slot=ghost] [aria-hidden]',
                  );
                  const them = boxOf(`[data-plan] [data-figure="${culprit}"]`);
                  if (!words || !ghost || !them) return;
                  // As it answers it is a canvas with room around it, in its place
                  const it = boxOf(targetFigure) ?? stood;
                  seen.push({
                    ghost: apart(words, ghost),
                    culprit: apart(words, them),
                    target: apart(words, it),
                    edge: Math.min(
                      words.left,
                      words.top,
                      innerWidth - words.right,
                      innerHeight - words.bottom,
                    ),
                  });
                };
                look();
              },
              [of.culprit, of.target] as const,
            );
            await press(page, cell(page, of, of.solution.get(of.culprit)!));
            await says(page, 'the whole time.');
            await expect(screen(page, 'Result')).toBeVisible({
              timeout: 10_000,
            });
            const seen = await page.evaluate(
              () =>
                (window as unknown as { __seen: Record<string, number>[] })
                  .__seen,
            );
            expect(seen.length).toBeGreaterThan(5);
            const all = (what: string) => seen.map(each => each[what]!);
            expect(Math.min(...all('ghost'))).toBeGreaterThan(0);
            expect(Math.max(...all('ghost'))).toBeLessThan(30);
            expect(Math.min(...all('culprit'))).toBeGreaterThan(0);
            expect(Math.min(...all('target'))).toBeGreaterThan(0);
            expect(Math.min(...all('edge'))).toBeGreaterThanOrEqual(0);
          },
        );

  test('the ghost’s words open even where it never arrives', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openWith(page, saveWith(placedAt(SOLVED)));
    // Its way back takes longer than anyone waits, as in a tab in the
    // background, which draws nothing
    await page.addStyleTag({
      content:
        '[data-plan] > [data-slot=ghost] { transition-duration: 100s !important; }',
    });
    await choose(page, 'Continue');
    await says(page, QUESTION);
    await press(page, at(page, 'jo'));
    await says(page, 'Not Jo.');
  });

  test('a quick player names someone before the ghost is there', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await heard(page, QUESTION);
    const words = board(page).getByRole('region', { name: 'Ghost' });
    await press(page, at(page, 'jo'));
    await expect(words.getByText(QUESTION)).toBeHidden();
    await heard(page, 'Not Jo.');
    await says(page, 'Not Jo.');
  });

  test(
    'a quick player answers the doubt before it is written',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await onBoard(page, saveWith(placedAt(JO_OFF_THE_SOFA)));
      await heard(page, WRONG);
      await page.keyboard.press('Escape');
      await expect(
        board(page).getByRole('region', { name: 'Ghost' }),
      ).toHaveCount(0);
      await expect(page.getByRole('menu')).toHaveCount(0);
    },
  );

  test('the wave is only for the first two cases a player solves', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const solve = (id: 'INC-001' | 'INC-005') => (save: Save) =>
      resolveIncident(startIncident(save, id)!, id)!.save;
    await onBoard(
      page,
      saveWith(
        skipOnboarding,
        solve('INC-001'),
        solve('INC-005'),
        placedAt(SOLVED),
      ),
    );
    await asked(page);
    await nameCulprit(page, 'Uwe');
    await heard(page, 'Uwe! Alone with the laptop the whole time.');
    // The wave alone takes 4.5 seconds
    await expect(
      screen(page, 'Result').getByRole('button', {
        name: 'Go on to the result',
      }),
    ).toBeVisible({ timeout: 3500 });
  });

  test('a press skips the late wave', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await nameCulprit(page, 'Uwe');
    await heard(page, 'Uwe! Alone with the laptop the whole time.');
    // The press that named them must be over
    await page.waitForTimeout(700);
    await expect(screen(page, 'Result')).toBeHidden();
    if (info.project.name === 'phone') await page.touchscreen.tap(200, 300);
    else await page.keyboard.press('Enter');
    await expect(screen(page, 'Result')).toBeVisible({ timeout: 1000 });
  });

  for (const during of ['wave', 'scene'] as const)
    test(`the win is kept when the page goes during the ${during}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const events = await recordEvents(page);
      await onBoard(page, saveWith(placedAt(SOLVED)));
      await asked(page);
      await nameCulprit(page, 'Uwe');
      await heard(page, 'Uwe! Alone with the laptop the whole time.');
      if (during === 'scene')
        await expect(
          screen(page, 'Result').getByRole('button', {
            name: 'Go on to the result',
          }),
          // The wave and the lights going out take five seconds
        ).toBeVisible({ timeout: 10_000 });
      const won = (await storedSave(page)).incidents['INC-000'];
      expect(won?.current).toBeNull();
      expect(won?.best).not.toBeNull();
      const told = (await events()).map(({ type }) => type);
      expect(told.filter(type => type === 'incident:resolve')).toHaveLength(1);
      expect(told.filter(type => type === 'onboarding:finish')).toHaveLength(1);

      await reload(page);
      expect((await storedSave(page)).incidents['INC-000']).toEqual(won);
      await choose(page, 'Continue');
      await expect(screen(page, 'Briefing')).toContainText(
        'The Missing Yoghurt',
      );
      expect((await events()).map(({ type }) => type)).not.toContain(
        'incident:resolve',
      );
    });

  test('the win is counted once, with the time the card shows', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const events = await recordEvents(page);
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await nameCulprit(page, 'Uwe');
    await heard(page, 'Uwe! Alone with the laptop the whole time.');
    const won = (await storedSave(page)).incidents['INC-000'];
    await expect(
      screen(page, 'Result').getByText('Wrong person named'),
    ).toBeVisible({ timeout: 20_000 });
    expect((await storedSave(page)).incidents['INC-000']).toEqual(won);
    const resolved = (await events()).filter(
      ({ type }) => type === 'incident:resolve',
    );
    expect(resolved).toEqual([
      expect.objectContaining({ timeMs: won!.best!.timeMs }),
    ]);
  });

  test('the scene says that a press skips it, from the line on', async ({
    page,
  }, { project }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await press(page, at(page, 'it'));
    const result = screen(page, 'Result');
    await expect(
      result.getByText(
        project.name === 'phone' ? 'Tap to skip' : 'Press any key to skip',
      ),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      result.getByRole('button', { name: 'Go on to the result' }),
    ).toBeVisible();
    await expect(result.getByText('Wrong person named')).toBeVisible({
      timeout: 15_000,
    });
    await expect(result.getByText(/to skip$/)).toHaveCount(0);
  });

  test('the scene goes on to the result by itself', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placedAt(SOLVED)));
    await asked(page);
    await press(page, at(page, 'it'));
    await expect(
      screen(page, 'Result').getByText('Wrong person named'),
    ).toBeVisible({ timeout: 20_000 });
  });
});
