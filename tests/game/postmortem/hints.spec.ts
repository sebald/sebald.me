import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { hint, stepAction } from '@sebald/postmortem/lib/engine';
import { CastIdSchema, parseIncident } from '@sebald/postmortem/lib/incident';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';
import { showHint } from '@sebald/postmortem/lib/shown-hint';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  castMember,
  cell,
  choose,
  dayOne,
  expect,
  moreMenu,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
  startDayOne,
} from './game';

const started = (save: Save) => startDayOne(save);

const JO_ON_THE_SOFA: Position = dayOne().solution.get(
  CastIdSchema.parse('jo'),
)!;

const withJoAt = (position: Position) => (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    act(emptyBoard(), {
      kind: 'place',
      member: CastIdSchema.parse('jo'),
      position,
    }),
  );

const onBoard = async (page: Page, save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const ask = (page: Page) =>
  press(
    page,
    screen(page, 'Board')
      .getByRole('group', { name: 'Actions' })
      .getByRole('button', { name: /Hint$/ }),
  );

const ghost = (page: Page) =>
  screen(page, 'Board').getByRole('region', { name: 'Hint' });

const current = async (page: Page) =>
  (await storedSave(page)).incidents['INC-000']?.current;

type Found = Pick<
  ReturnType<typeof showHint>,
  'next' | 'action' | 'asks' | 'lit'
>;

/** The first hint like this, with the board its incident's hints lead to */
const beforeHint = (what: string, isIt: (hint: Found) => boolean) => {
  for (const file of INCIDENT_FILES) {
    const parsed = parseIncident(file);
    if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
    const { incident } = parsed;
    let board = emptyBoard();
    for (;;) {
      const found = hint({ incident, board });
      if (found.kind !== 'step') break;
      const shown = showHint(incident, board, found);
      if (isIt(shown))
        return {
          incident,
          board,
          first: shown.text,
          next: shown.next,
          lit: shown.lit,
        };
      board = act(board, stepAction(found.step));
    }
  }
  throw new Error(`No hint ${what}`);
};

const beforeFact = beforeHint(
  'takes a fact and then an X',
  ({ next, action, asks }) =>
    !asks && next.length === 1 && action !== null && action.kind !== 'place',
);
const fact = beforeFact.first;
const step = beforeFact.next[0]!.text;

const beforeQuestion = beforeHint(
  'asks who was with the target',
  ({ next, asks }) => asks === true && next.length === 1,
);

/** Where an incident's hints lead to the only cell left for someone: the first such board, and the one before the last placement */
const beforePlacing = (which: 'first' | 'last') => {
  const parsed = parseIncident(INCIDENT_FILES[1]);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  const { incident } = parsed;
  let board = emptyBoard();
  for (;;) {
    const found = hint({ incident, board });
    if (found.kind !== 'step') throw new Error('No hint places anyone');
    const action = stepAction(found.step);
    const isLast = board.placements.size === incident.cast.length - 1;
    if (action.kind === 'place' && (which === 'first' || isLast))
      return { incident, board, ...action };
    board = act(board, action);
  }
};

const atPlacing =
  ({ incident, board }: ReturnType<typeof beforePlacing>) =>
  (save: Save) =>
    keepBoard(startIncident(save, incident.id, true), incident.id, board);

/** Through a fact or a question, if the step needs one */
const goToStep = async (page: Page) => {
  const then = button(page, /^(What then|Who)\?/);
  while (await then.isVisible()) await press(page, then);
};

const at =
  ({ incident, board }: ReturnType<typeof beforeHint>) =>
  (save: Save) =>
    keepBoard(startIncident(save, incident.id, true), incident.id, board);

const atFact = at(beforeFact);

const button = (page: Page, name: RegExp) =>
  ghost(page).getByRole('button', { name });

/** Closes a hint that shows a step: the player's own to make */
const leaveIt = (page: Page) => press(page, button(page, /^I’ll do it myself/));

test.describe('hints', () => {
  test('on Day One the ghost shows where someone fits, and the player places them', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(started));
    await ask(page);
    await expect(ghost(page)).toContainText(
      'Jo is still missing. This is the only free sofa.',
    );
    await expect(
      page.locator('[aria-live]').filter({ hasText: / Jo: .+, .+\./ }),
    ).toBeAttached();
    await expect
      .poll(events)
      .toContainEqual(
        expect.objectContaining({ type: 'hint:use', incident: 'INC-000' }),
      );

    await expect(ghost(page).getByRole('button')).toHaveCount(1);
    await leaveIt(page);
    await expect(ghost(page)).toBeHidden();
    expect((await current(page))?.board.placements).toEqual({});
    expect((await current(page))?.hints).toBe(1);

    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, dayOne(), JO_ON_THE_SOFA));
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    await expect(ghost(page)).not.toContainText('Jo is still missing.');
  });

  test('a fact goes on to the X it leads to, and one Undo takes those back', async ({
    page,
  }) => {
    const { id } = beforeFact.incident;
    await onBoard(page, saveWith(skipOnboarding, atFact));
    const boardNow = async () =>
      (await storedSave(page)).incidents[id]?.current?.board;
    const before = await boardNow();
    await ask(page);
    await expect(ghost(page)).toContainText(fact);
    await expect(ghost(page).getByRole('button')).toHaveCount(2);

    await expect(button(page, /^Got it/)).toBeVisible();
    await press(page, button(page, /^What then\?/));
    await expect(ghost(page)).toContainText(step);
    await expect(button(page, /^I’ll do it myself/)).toBeVisible();
    expect(await boardNow()).toEqual(before);

    await press(page, button(page, /^Add the X/));
    await expect(ghost(page)).toBeHidden();
    await expect.poll(boardNow).not.toEqual(before);
    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /^Undo/ }),
    );
    await expect.poll(boardNow).toEqual(before);
  });

  test('asks who was with the target, and names them only when asked again', async ({
    page,
  }) => {
    const { incident, first, next } = beforeQuestion;
    await onBoard(page, saveWith(skipOnboarding, at(beforeQuestion)));
    await ask(page);
    await expect(ghost(page)).toContainText(first);
    await expect(ghost(page)).not.toContainText(next[0]!.text);
    await expect(button(page, /^Got it/)).toBeVisible();

    await press(page, button(page, /^Who\?/));
    await expect(ghost(page)).toContainText(next[0]!.text);
    await expect(button(page, /^I’ll do it myself/)).toBeVisible();
    await expect(button(page, /^Who\?/)).toBeHidden();
    const saved = await storedSave(page);
    expect(saved.incidents[incident.id]?.current?.hints).toBe(1);
  });

  test.describe('on a phone of today', () => {
    // The board snaps to whole device pixels: with a fraction of one it is smaller, and the ghost has room beside it
    test.use({ deviceScaleFactor: 2 });
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [390, 844],
    ] as const)
      test(
        `the ghost stands on no cell of the room it asks about, at ${width} by ${height}`,
        { tag: '@phone-only' },
        async ({ page }) => {
          await page.setViewportSize({ width, height });
          const { incident, lit } = beforeQuestion;
          await onBoard(page, saveWith(skipOnboarding, at(beforeQuestion)));
          await ask(page);
          await expect(button(page, /^Who\?/)).toBeVisible();
          const figure = page.locator('[data-slot=ghost]');
          const hidden = async () => {
            const ghost = (await figure.boundingBox())!;
            const shares = await Promise.all(
              lit.map(async position => {
                const box = (await cell(
                  page,
                  incident,
                  position,
                ).boundingBox())!;
                const across =
                  Math.min(box.x + box.width, ghost.x + ghost.width) -
                  Math.max(box.x, ghost.x);
                const down =
                  Math.min(box.y + box.height, ghost.y + ghost.height) -
                  Math.max(box.y, ghost.y);
                return (
                  (Math.max(0, across) * Math.max(0, down)) /
                  (box.width * box.height)
                );
              }),
            );
            return Math.max(...shares);
          };
          await expect.poll(hidden).toBeLessThan(0.1);
        },
      );
  });

  test('places someone on their only cell when asked, as the player would, and one Undo takes it back', async ({
    page,
  }) => {
    const spot = beforePlacing('first');
    const { incident, member, position } = spot;
    const { name } = incident.cast.find(({ id }) => id === member)!;
    // Someone else is picked, and stays so
    const other = incident.cast.find(
      ({ id }) => id !== member && !spot.board.placements.has(id),
    )!;
    await onBoard(page, saveWith(skipOnboarding, atPlacing(spot)));
    const placed = async () =>
      (await storedSave(page)).incidents[incident.id]?.current?.board
        .placements;
    const before = await placed();
    await press(page, castMember(page, other.name));
    await ask(page);
    await goToStep(page);
    const place = (await button(page, /^Place /).boundingBox())!;
    const myself = (await button(page, /^I’ll do it myself/).boundingBox())!;
    expect(myself.y, 'in one row').toBe(place.y);
    await press(page, button(page, new RegExp(`^Place ${name}\\b`)));
    await expect(ghost(page)).toBeHidden();
    await expect.poll(placed).toEqual({ ...before, [member]: position });
    await expect(cell(page, incident, position)).toHaveAccessibleName(
      new RegExp(name),
    );
    await expect(
      page.locator('[aria-live]').filter({ hasText: name }).first(),
    ).toBeAttached();
    await expect(castMember(page, other.name)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await press(
      page,
      screen(page, 'Board').getByRole('button', { name: /^Undo/ }),
    );
    await expect.poll(placed).toEqual(before);
  });

  test(
    'with keys alone too, and the keyboard is back on the board after it',
    { tag: '@desktop-only' },
    async ({ page }) => {
      const spot = beforePlacing('first');
      const { incident, member } = spot;
      const { name } = incident.cast.find(({ id }) => id === member)!;
      await onBoard(page, saveWith(skipOnboarding, atPlacing(spot)));
      const isPlaced = async () =>
        member in
        ((await storedSave(page)).incidents[incident.id]?.current?.board
          .placements ?? {});
      const focused = screen(page, 'Board').locator('[role=gridcell]:focus');

      await page.keyboard.press('h');
      const place = button(page, new RegExp(`^Place ${name}\\b`));
      await expect(place).toBeVisible();
      for (let i = 0; i < 40; i++) {
        if (await place.evaluate(e => e === document.activeElement)) break;
        await page.keyboard.press('Tab');
      }
      await expect(place).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(ghost(page)).toBeHidden();
      await expect.poll(isPlaced).toBe(true);
      await expect(focused).toHaveCount(1);

      await page.keyboard.press('u');
      await expect.poll(isPlaced).toBe(false);
      await expect(focused).toHaveCount(1);
    },
  );

  test(
    'A takes the step while its button is on show, and leaves the keyboard where it was',
    { tag: '@desktop-only' },
    async ({ page }) => {
      const { id } = beforeFact.incident;
      await onBoard(page, saveWith(skipOnboarding, atFact));
      const boardNow = async () =>
        (await storedSave(page)).incidents[id]?.current?.board;
      const heard = (text: string) =>
        expect(
          page.locator('[aria-live]').filter({ hasText: text }).first(),
        ).toBeAttached();
      const before = await boardNow();
      await page.keyboard.press('ArrowRight');
      const focused = screen(page, 'Board').locator('[role=gridcell]:focus');
      const name = await focused.getAttribute('aria-label');

      await page.keyboard.press('a');
      await expect(ghost(page)).toBeHidden();
      await page.keyboard.press('h');
      await expect(button(page, /^What then\?/)).toBeVisible();
      await heard('H: What then? Escape: Got it.');
      await page.keyboard.press('a');
      await expect(ghost(page)).toContainText(fact);
      expect(await boardNow()).toEqual(before);

      await page.keyboard.press('h');
      await expect(button(page, /^Add the X.\(A\)/)).toBeVisible();
      await heard('A: Add the X. Escape: I’ll do it myself.');
      await expect(focused).toHaveAttribute('aria-label', name!);
      await page.keyboard.press('a');
      await expect(ghost(page)).toBeHidden();
      await expect.poll(boardNow).not.toEqual(before);
      await expect(focused).toHaveCount(1);
      await page.keyboard.press('u');
      await expect.poll(boardNow).toEqual(before);
    },
  );

  test(
    'a finger’s hint says nothing of keys',
    { tag: '@phone-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(skipOnboarding, atFact));
      await ask(page);
      await expect(ghost(page)).toContainText(fact);
      await expect(
        page.locator('[aria-live]').filter({ hasText: fact }).first(),
      ).toBeAttached();
      await expect(
        page.locator('[aria-live]').filter({ hasText: 'Escape:' }),
      ).toHaveCount(0);
    },
  );

  test('places the last one too, and the ghost then asks its question', async ({
    page,
  }) => {
    const spot = beforePlacing('last');
    await onBoard(page, saveWith(skipOnboarding, atPlacing(spot)));
    await ask(page);
    await goToStep(page);
    await press(page, button(page, /^Place /));
    await expect(ghost(page)).toBeHidden();
    await expect(
      screen(page, 'Board').getByRole('region', { name: 'Ghost' }),
    ).toContainText('Everything fits!');
  });

  test('a hint counts once, however often it is opened on one board', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, saveWith(started));
    await ask(page);
    await leaveIt(page);
    await expect(ghost(page)).toBeHidden();
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    expect((await current(page))?.hints).toBe(1);
    const used = (await events()).filter(event => event.type === 'hint:use');
    expect(used).toHaveLength(1);
  });

  test('the same hint is not counted again after a tick or a reload', async ({
    page,
  }) => {
    await onBoard(page, saveWith(started));
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    await leaveIt(page);
    await press(
      page,
      screen(page, 'Board')
        .getByRole('list', { name: 'Statements' })
        .getByRole('button', { name: 'Uwe was by a window.' }),
    );
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    expect((await current(page))?.hints).toBe(1);

    const kept = await storedSave(page);
    await openWith(page, kept);
    await choose(page, 'Continue');
    await ask(page);
    await expect(ghost(page)).toBeVisible();
    expect((await current(page))?.hints).toBe(1);
  });

  test('a wrong board is pointed out first, and left to the player', async ({
    page,
  }) => {
    await onBoard(page, saveWith(withJoAt([3, 1])));
    await ask(page);
    await expect(ghost(page)).toContainText(
      'This doesn’t fit yet. Jo was sitting on the sofa.',
    );
    await expect(ghost(page).getByRole('button')).toHaveCount(1);
    await expect(button(page, /^Got it/)).toBeVisible();
    const red = page.locator('[data-slot=floor-sheet][data-tone=danger]');
    await expect(red).toHaveCount(1);
    await press(page, button(page, /^Got it/));
    await expect(red).toHaveCount(0);
  });

  test(
    'H opens a hint and closes it, and never makes the step',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(started));
      const before = (await current(page))?.board;
      await page.keyboard.press('h');
      await expect(ghost(page)).toBeVisible();
      await page.keyboard.press('h');
      await expect(ghost(page)).toBeHidden();
      expect((await current(page))?.board).toEqual(before);
    },
  );

  test(
    'H goes on after a fact, Esc closes it before it opens More',
    { tag: '@desktop-only' },
    async ({ page }) => {
      await onBoard(page, saveWith(skipOnboarding, atFact));
      await page.keyboard.press('h');
      await expect(ghost(page)).toContainText(fact);
      await page.keyboard.press('h');
      await expect(ghost(page)).toContainText(step);
      await page.keyboard.press('Escape');
      await expect(ghost(page)).toBeHidden();
      await expect(moreMenu(page)).toBeHidden();
    },
  );
});
