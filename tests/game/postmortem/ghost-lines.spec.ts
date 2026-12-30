import type { Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import {
  type IncidentId,
  parseIncident,
} from '@sebald/postmortem/lib/incident';
import {
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { GHOST_LINES } from '../../../packages/postmortem/src/incidents/ghost-lines';
import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import {
  castMember,
  cell,
  choose,
  crossTool,
  expect,
  moreMenu,
  open,
  openStatements,
  openWith,
  press,
  saveWith,
  screen,
  storedSave,
  test,
  touching,
} from './game';

const incidents = INCIDENT_FILES.map(file => {
  const result = parseIncident(file);
  if (!result.ok) throw new Error(result.errors.join('\n'));
  return result.incident;
});
const byId = (id: IncidentId) => incidents.find(one => one.id === id)!;

/** On the incident's board, with these lines still to be said */
const onBoard = async (page: Page, id: IncidentId, ...unsaid: string[]) => {
  const before = incidents.slice(1, incidents.indexOf(byId(id)));
  const save = saveWith(
    skipOnboarding,
    ...before.map(
      one => (save: Save) =>
        resolveIncident(startIncident(save, one.id), one.id)?.save ?? save,
    ),
    save => startIncident(save, id),
  );
  await openWith(page, {
    ...save,
    said: save.said.filter(line => !unsaid.includes(line)),
  });
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const ghost = (page: Page) =>
  screen(page, 'Board').getByRole('region', { name: 'Ghost' });
const hint = (page: Page) =>
  screen(page, 'Board').getByRole('region', { name: 'Hint' });
const button = (page: Page, name: RegExp) =>
  screen(page, 'Board').getByRole('button', { name });
const says = (page: Page, text: string | RegExp) =>
  expect(ghost(page)).toContainText(text);
const quiet = (page: Page) => expect(ghost(page)).toHaveCount(0);
/** As the player would, by the button: on a phone there is no key */
const close = (page: Page) =>
  press(page, ghost(page).getByRole('button', { name: /^Close/ }));

const placeJo = async (page: Page) => {
  const incident = byId('INC-001');
  const jo = incident.cast.find(({ name }) => name === 'Jo')!;
  await press(page, castMember(page, 'Jo'));
  await press(page, cell(page, incident, incident.solution.get(jo.id)!));
};

test.describe('what the ghost says after Day One', () => {
  test('on opening INC-001, once per player', async ({ page }) => {
    await onBoard(page, 'INC-001', 'first-incident');
    await says(
      page,
      'This one is yours. Hint shows your next step: free here,',
    );
    await says(
      page,
      (await touching(page))
        ? 'Hint is in the bar below.'
        : 'Press H for a hint.',
    );
    await expect(
      page.locator('[aria-live]').filter({ hasText: 'This one is yours.' }),
    ).not.toHaveCount(0);
    await close(page);
    await quiet(page);

    // Another page of the same browser: a reload would put `openWith`'s save back
    const later = await page.context().newPage();
    await open(later);
    await choose(later, 'Continue');
    await expect(screen(later, 'Board')).toBeVisible();
    await quiet(later);
  });

  test('Escape puts a line away before it opens More', async ({ page }) => {
    await onBoard(page, 'INC-001', 'first-incident');
    await says(page, 'This one is yours.');
    await page.keyboard.press('Escape');
    await quiet(page);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(moreMenu(page)).toBeVisible();
  });

  test('after the first placement, until a statement is ticked', async ({
    page,
  }) => {
    await onBoard(page, 'INC-001', 'tick');
    await quiet(page);
    await placeJo(page);
    await says(page, 'A tick only means');
    const ticked = async () =>
      (await storedSave(page)).incidents['INC-001']?.current?.board.ticked
        .length;
    const before = await ticked();
    await openStatements(page);
    if (await touching(page))
      await press(page, page.getByRole('dialog').getByRole('button').first());
    else await page.keyboard.press('t');
    await expect.poll(ticked).not.toBe(before);
    await page.keyboard.press('Escape');
    await quiet(page);
  });

  test('of ticks only once a statement has ticked itself, and points at that one', async ({
    page,
  }) => {
    await onBoard(page, 'INC-026', 'tick');
    const incident = byId('INC-026');
    const { cast, clues, solution } = incident;
    const place = async ({ id, name }: (typeof cast)[number]) => {
      await press(page, castMember(page, name));
      await press(page, cell(page, incident, solution.get(id)!));
    };
    const own = (id: string) => clues.filter(({ subject }) => subject === id);
    // Said of two people: with one of them placed it stays open
    await place(
      cast.find(({ id }) => own(id).every(({ type }) => type === 'aloneWith'))!,
    );
    await quiet(page);

    const next = cast.find(({ id }) =>
      own(id).every(({ type }) => type === 'besideFurniture'),
    )!;
    await place(next);
    await says(page, 'A tick only means');
    if (await touching(page)) return;
    const line = screen(page, 'Board')
      .getByRole('list', { name: 'Statements' })
      .getByRole('listitem')
      .filter({ hasText: own(next.id)[0]!.text });
    await expect(line.getByRole('button').first()).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect
      .poll(async () => {
        const figure = (await page.locator('[data-slot=ghost]').boundingBox())!;
        const at = (await line.boundingBox())!;
        return figure.y < at.y + at.height && at.y < figure.y + figure.height;
      })
      .toBe(true);
  });

  test('what “beside” means, once someone it is said of is picked', async ({
    page,
  }) => {
    await onBoard(page, 'INC-026', 'beside');
    const { cast, clues } = byId('INC-026');
    const isBeside = (id: string) =>
      clues.some(
        ({ subject, type }) =>
          subject === id && /^(not)?besideFurniture$/i.test(type),
      );
    const other = cast.find(({ id }) => !isBeside(id))!;
    const someone = cast.find(({ id }) => isBeside(id))!;
    const clue = clues.find(
      ({ subject, type }) =>
        subject === someone.id && /besideFurniture$/i.test(type),
    )!;
    await quiet(page);
    await press(page, castMember(page, someone.name));
    await says(page, 'A wall in between? Not beside.');
    await expect(
      screen(page, 'Board')
        .getByRole('list', { name: 'Statements' })
        .getByRole('listitem')
        .filter({ hasText: clue.text }),
    ).toBeVisible();
    // It goes with them, and is said for good
    await press(page, castMember(page, other.name));
    await quiet(page);
    await press(page, castMember(page, someone.name));
    await quiet(page);
    expect((await storedSave(page)).said).toContain('beside');
  });

  test('that Leni can be on seats, while Leni is picked', async ({ page }) => {
    await onBoard(page, 'INC-001', 'leni');
    await quiet(page);
    await press(page, castMember(page, 'Leni'));
    await says(page, 'Leni counts as a person');
    await press(page, castMember(page, 'Jo'));
    await quiet(page);
    await press(page, castMember(page, 'Leni'));
    await quiet(page);
    expect((await storedSave(page)).said).toContain('leni');
  });

  test('that Leni can be on seats, however Leni came to be picked', async ({
    page,
  }, { project }) => {
    test.slow();
    // Over the opening line, which the player leaves open
    await onBoard(page, 'INC-001', 'first-incident', 'leni');
    await says(page, 'This one is yours. Hint shows your next step');
    await press(page, castMember(page, 'Jo'));
    await says(page, 'This one is yours.');
    await press(page, castMember(page, 'Leni'));
    await says(page, 'Leni counts as a person');

    // Over the one about the number keys
    if (project.name !== 'phone') {
      await onBoard(page, 'INC-001', 'number-keys', 'leni');
      for (const name of ['Nadia', 'Bo', 'Jo', 'Walter'])
        await press(page, castMember(page, name));
      await says(page, 'The numbers are keys');
      await press(page, castMember(page, 'Leni'));
      await says(page, 'Leni counts as a person');
    }

    // By the game, after a hint has placed the one before
    await onBoard(page, 'INC-001', 'leni');
    const incident = byId('INC-001');
    for (const name of ['Jo', 'Nadia', 'Bo']) {
      const { id } = incident.cast.find(member => member.name === name)!;
      await press(page, castMember(page, name));
      await press(page, cell(page, incident, incident.solution.get(id)!));
    }
    await expect(castMember(page, 'Walter')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const place = hint(page).getByRole('button', { name: /^Place Walter/ });
    const cross = hint(page).getByRole('button', { name: /^Add the X/ });
    await expect(async () => {
      if (!(await hint(page).count())) await press(page, button(page, /^Hint/));
      if (await cross.count()) await press(page, cross);
      await expect(place).toBeVisible({ timeout: 500 });
    }).toPass();
    await press(page, place);
    await says(page, 'Leni counts as a person');
  });

  test('about the one picked, once a line that asks for something is closed', async ({
    page,
  }) => {
    await onBoard(page, 'INC-027', 'maybe', 'beside');
    const { cast, clues } = byId('INC-027');
    const someone = cast.find(({ id }) =>
      clues.some(
        ({ subject, type }) =>
          subject === id && /^(not)?besideFurniture$/i.test(type),
      ),
    )!;
    await press(page, castMember(page, someone.name));
    await says(page, 'Not sure? Tap');
    await close(page);
    await says(page, 'A wall in between? Not beside.');
    await close(page);
    await quiet(page);
  });

  test('waits while a message says why a press was refused', async ({
    page,
  }) => {
    await onBoard(page, 'INC-001', 'tick');
    await placeJo(page);
    await says(page, 'A tick only means');
    const incident = byId('INC-001');
    const jo = incident.cast.find(({ name }) => name === 'Jo')!;
    const [row, column] = incident.solution.get(jo.id)!;
    // Jo's row or column is taken: a cell there the bubble leaves free
    const { rowNames } = incident.board;
    const free = async (at: Position) => {
      const target = cell(page, incident, at);
      return target.evaluate(element => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);
        return element.contains(hit);
      });
    };
    let taken = cell(page, incident, [row, column]);
    for (let n = 1; n <= rowNames.length; n++)
      for (const at of [
        [row, n],
        [n, column],
      ] as const)
        if ((at[0] !== row || at[1] !== column) && (await free(at)))
          taken = cell(page, incident, at);
    await press(page, taken);
    await quiet(page);
    await press(page, castMember(page, 'Bo'));
    await says(page, 'A tick only means');
  });

  test('instead of the first hint that counts, which then costs nothing', async ({
    page,
  }) => {
    const hints = async () =>
      (await storedSave(page)).incidents['INC-005']?.current?.hints;
    await onBoard(page, 'INC-005', 'hints-count');
    await press(page, button(page, /^Hint/));
    await says(page, 'how many hints you used');
    await expect(hint(page)).toHaveCount(0);
    expect(await hints()).toBe(0);
    await close(page);
    await quiet(page);
    expect(await hints()).toBe(0);

    await press(page, button(page, /^Hint/));
    await expect(hint(page)).toBeVisible();
    expect(await hints()).toBe(1);
  });

  test('and shows that hint when asked to', async ({ page }) => {
    await onBoard(page, 'INC-005', 'hints-count');
    await press(page, button(page, /^Hint/));
    await press(page, ghost(page).getByRole('button', { name: /^Show me/ }));
    await expect(hint(page)).toBeVisible();
    await quiet(page);
  });

  test('not in INC-001, where hints are free', async ({ page }) => {
    await onBoard(page, 'INC-001', 'hints-count');
    await press(page, button(page, /^Hint/));
    await expect(hint(page)).toBeVisible();
    await quiet(page);
  });

  test('about a maybe, by the name of whoever is picked, until there is one', async ({
    page,
  }) => {
    await onBoard(page, 'INC-032', 'maybe');
    await press(page, castMember(page, 'Lena'));
    await says(page, 'Not sure? Tap the ? on Lena, then each cell');
    await press(page, castMember(page, 'Rosa'));
    await says(page, 'Not sure? Tap the ? on Rosa, then each cell');
    // Nobody to tap again
    await press(page, crossTool(page));
    await quiet(page);
    await press(page, castMember(page, 'Rosa'));
    await says(page, 'Not sure? Tap the ? on Rosa, then each cell');

    // Neither the face nor its sign lies under the bubble
    const face = (await castMember(page, 'Rosa').boundingBox())!;
    const bubble = (await ghost(page).boundingBox())!;
    expect(
      bubble.x + bubble.width <= face.x ||
        face.x + face.width <= bubble.x ||
        bubble.y + bubble.height <= face.y ||
        face.y + face.height <= bubble.y,
    ).toBe(true);

    await press(page, castMember(page, 'Rosa'));
    await expect(castMember(page, 'Rosa')).toHaveAccessibleName(/, maybe,/);
    await quiet(page);
  });

  test('how to move someone, after an Undo of the next person placed by mistake', async ({
    page,
  }) => {
    await onBoard(page, 'INC-001', 'move-first');
    const incident = byId('INC-001');
    const [first, second] = incident.cast;
    const spot = (id: typeof first) =>
      cell(page, incident, incident.solution.get(id!.id)!);
    const undo = button(page, /^Undo/);
    // On its own an Undo says nothing
    await press(page, spot(first));
    await press(page, undo);
    await quiet(page);
    // Nor when the player picked the second one
    await press(page, spot(first));
    await press(page, castMember(page, second!.name));
    await press(page, spot(second));
    await press(page, undo);
    await quiet(page);
    await press(page, undo);

    await press(page, castMember(page, first!.name));
    await press(page, spot(first));
    await press(page, spot(second));
    await press(page, undo);
    await says(
      page,
      `To move ${first!.name}, pick ${first!.name} first, then the new cell.`,
    );
    await press(page, spot(first));
    await quiet(page);
    await expect(castMember(page, first!.name)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('that the numbers are keys, after four faces picked with the mouse', async ({
    page,
  }) => {
    const names = byId('INC-001').cast.map(({ name }) => name);
    const pick = (at: number) => press(page, castMember(page, names[at]!));
    await onBoard(page, 'INC-001', 'number-keys');
    for (const at of [1, 2, 3]) await pick(at);
    await quiet(page);
    await pick(4);
    if (await touching(page)) {
      await quiet(page);
      return;
    }
    await says(page, `5 picks ${names[4]}.`);
    // Still about the same one, and gone once a number is pressed
    await pick(1);
    await says(page, `5 picks ${names[4]}.`);
    await page.keyboard.press('3');
    await expect(castMember(page, names[2]!)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await quiet(page);
    expect((await storedSave(page)).said).toContain('number-keys');
  });

  test('nothing about the number keys to a player who uses them', async ({
    page,
  }) => {
    test.skip(await touching(page), 'no keys there');
    const names = byId('INC-001').cast.map(({ name }) => name);
    await onBoard(page, 'INC-001', 'number-keys');
    await page.keyboard.press('2');
    for (const at of [2, 3, 4, 1, 2])
      await press(page, castMember(page, names[at]!));
    await quiet(page);
  });

  test('never on Day One, which has its own words', async ({ page }) => {
    const save = saveWith(save => startIncident(save, 'INC-000'));
    await openWith(page, { ...save, said: [] });
    await choose(page, 'Continue');
    await expect(screen(page, 'Board')).toBeVisible();
    for (const { say } of GHOST_LINES)
      await expect(
        screen(page, 'Board').getByText(say.split('{')[0]!),
      ).toHaveCount(0);
    expect((await storedSave(page)).said).toEqual([]);
  });
});
