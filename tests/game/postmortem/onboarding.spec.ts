import type { Locator, Page } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  advanceBeats,
  keepBoard,
  startIncident,
} from '@sebald/postmortem/lib/progress';

import { DAY_ONE_BEATS } from '../../../packages/postmortem/src/incidents/day-one';
import {
  atRest,
  castMember,
  cell,
  choose,
  chooseMore,
  dayOne,
  evidence,
  expect,
  moreMenu,
  nameCulprit,
  open,
  openWith,
  press,
  saveWith,
  screen,
  storedSave,
  test,
} from './game';

const incident = dayOne();
const nameOf = (id: string) =>
  incident.cast.find(member => member.id === id)!.name;

const board = (page: Page) => screen(page, 'Board');

const ghost = (page: Page) =>
  board(page).getByRole('region', { name: 'Ghost', exact: true });

const action = (page: Page, name: string) =>
  board(page)
    .getByRole('group', { name: 'Actions' })
    .getByRole('button', { name: new RegExp(`^${name}`) });

const empty = (page: Page) =>
  board(page).getByRole('button', { name: /^(X: c|C)ross out, for a cell/ });

const statements = (page: Page) =>
  board(page).getByRole('list', { name: 'Statements' }).getByRole('listitem');

const beat = (id: string) => {
  const at = DAY_ONE_BEATS.findIndex(beat => beat.id === id);
  if (at < 0) throw new Error(id);
  return at;
};

const says = (page: Page, id: string) =>
  expect(ghost(page)).toContainText(DAY_ONE_BEATS[beat(id)]!.say);

const next = async (page: Page) =>
  press(page, ghost(page).getByRole('button', { name: /^Next/ }));

const placeOn = async (page: Page, id: string, position: Position) => {
  await press(page, castMember(page, nameOf(id)));
  await press(page, cell(page, incident, position));
};

const crossOut = async (page: Page, position: Position) => {
  await press(page, empty(page));
  await press(page, cell(page, incident, position));
};

/** The ghost's bubble lies over no part of it */
const clearOf = async (page: Page, target: Locator, what: string) => {
  const bubble = (await ghost(page).boundingBox())!;
  const at = (await target.boundingBox())!;
  const apart =
    bubble.x + bubble.width <= at.x + 1 ||
    at.x + at.width <= bubble.x + 1 ||
    bubble.y + bubble.height <= at.y + 1 ||
    at.y + at.height <= bubble.y + 1;
  expect.soft(apart, what).toBe(true);
};

/** Who has a place by then */
const placedBefore = (id: string): Record<string, Position> => ({
  ...(beat(id) > beat('floor') && {
    jo: beat(id) > beat('sofa') ? [4, 2] : [3, 3],
  }),
  ...(beat(id) > beat('one-window') && { it: [1, 3] }),
  ...(beat(id) > beat('laptop') && { laptop: [2, 4] }),
});

/** Day One opened at a beat, on the board it comes with or as given */
const openAt = async (
  page: Page,
  id: string,
  placed: Record<string, Position> = placedBefore(id),
  words = DAY_ONE_BEATS[beat(id)]!.say,
) => {
  const state = Object.entries(placed).reduce(
    (state, [member, position]) =>
      act(state, {
        kind: 'place',
        member: incident.cast.find(({ id }) => id === member)!.id,
        position,
      }),
    emptyBoard(),
  );
  await openWith(
    page,
    saveWith(
      save => startIncident(save, 'INC-000'),
      save => keepBoard(save, 'INC-000', state),
      save => advanceBeats(save, beat(id)),
    ),
  );
  await choose(page, 'Continue');
  await expect(ghost(page)).toContainText(words);
};

test.describe('Day One, “Ask around”', () => {
  test('walks a new player from their desk to the culprit', async ({
    page,
  }) => {
    const seen = async (id: string) => {
      await says(page, id);
      await expect(statements(page)).toHaveCount(
        DAY_ONE_BEATS[beat(id)]!.statements,
      );
      await evidence(page, `day-one-${beat(id)}-${id}`);
    };
    await open(page);
    await choose(page, 'Start');
    await expect(screen(page, 'Briefing')).toBeVisible();
    await choose(page, 'Start');
    await seen('task');
    await expect(action(page, 'Hint')).toBeDisabled();
    await next(page);
    await seen('floor');
    await placeOn(page, 'jo', [3, 3]);
    await seen('desk');
    await placeOn(page, 'jo', [4, 4]);
    await seen('thing');
    await placeOn(page, 'laptop', [4, 2]);
    await seen('sofa');
    await placeOn(page, 'jo', [4, 2]);
    await seen('undo');
    await next(page);
    await seen('lines');
    await placeOn(page, 'laptop', [4, 3]);
    await seen('windows');
    await next(page);
    await seen('beside');
    await expect(empty(page)).toBeDisabled();
    await press(page, cell(page, incident, [3, 1]));
    await seen('wall');
    await next(page);
    await seen('finn');
    await next(page);
    await seen('x');
    await crossOut(page, [1, 1]);
    await seen('one-window');
    await placeOn(page, 'it', [1, 3]);
    await seen('laptop');
    await placeOn(page, 'laptop', [2, 4]);
    await seen('alone');
    await expect(action(page, 'Hint')).toBeEnabled();
    await placeOn(page, 'intern', [3, 1]);
    await expect(ghost(page)).toContainText('Everything fits!');
    await nameCulprit(page, nameOf('it'));
    const result = screen(page, 'Result');
    await expect(result).toBeVisible();
    await expect(ghost(page)).toHaveCount(0);
    await expect(
      result.getByRole('region', { name: 'Ghost', exact: true }),
    ).toContainText('someone’s yoghurt is gone');
    expect((await storedSave(page)).onboarding.beats).toBe(
      DAY_ONE_BEATS.length,
    );
  });

  test('floats at the result with its goodbye, over nothing the player needs', async ({
    page,
  }, { project }) => {
    const sizes =
      project.name === 'phone'
        ? [
            { width: 390, height: 844 },
            { width: 375, height: 553 },
            { width: 320, height: 568 },
          ]
        : [
            { width: 1280, height: 800 },
            { width: 1024, height: 700 },
          ];
    await openAt(page, 'alone', {
      jo: [4, 2],
      it: [1, 3],
      laptop: [2, 4],
    });
    await placeOn(page, 'intern', [3, 1]);
    await nameCulprit(page, nameOf('it'));
    const result = screen(page, 'Result');
    const goodbye = result.getByRole('region', { name: 'Ghost', exact: true });
    await expect(goodbye).toContainText('Not bad for a first day.');
    for (const size of sizes) {
      await page.setViewportSize(size);
      await expect
        .poll(() =>
          goodbye.evaluate(region => {
            const boxes = [...region.children].map(part =>
              part.getBoundingClientRect(),
            );
            const card = region.closest('[data-slot=window]')!;
            const needed = [
              ...card.querySelectorAll('p, dl > *, button'),
              ...document.querySelectorAll('[data-slot=controls] button'),
            ].filter(part => !region.contains(part));
            const hit = needed.filter(part => {
              const words = document.createRange();
              words.selectNodeContents(part);
              const box = words.getBoundingClientRect();
              return boxes.some(
                own =>
                  own.left < box.right &&
                  own.right > box.left &&
                  own.top < box.bottom &&
                  own.bottom > box.top,
              );
            });
            const isOut = boxes.some(
              ({ left, top, right, bottom }) =>
                left < 0 ||
                top < 0 ||
                right > window.innerWidth ||
                bottom > window.innerHeight,
            );
            return {
              seen: needed.length > 4,
              hit: hit.map(part => part.textContent),
              isOut,
            };
          }),
        )
        .toEqual({ seen: true, hit: [], isOut: false });
    }
  });

  test('comes to the result after the card, and leaves the focus where it was', async ({
    page,
  }, { project }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openAt(page, 'alone', {
      jo: [4, 2],
      it: [1, 3],
      laptop: [2, 4],
    });
    await placeOn(page, 'intern', [3, 1]);
    await expect(ghost(page)).toContainText('Everything fits!');
    await nameCulprit(page, nameOf('it'));
    const result = screen(page, 'Result');
    const goodbye = result.getByRole('region', { name: 'Ghost', exact: true });
    const skip = () =>
      project.name === 'phone'
        ? page.touchscreen.tap(200, 300)
        : page.keyboard.press('Enter');
    await expect(async () => {
      if (!(await goodbye.count())) await skip();
      await expect(goodbye).toBeAttached({ timeout: 400 });
    }).toPass();
    await expect(goodbye).toBeEmpty();
    const focus = await page.evaluateHandle(() => document.activeElement);
    await expect(goodbye).toContainText('Not bad for a first day.');
    expect(
      await focus.evaluate(before => before === document.activeElement),
    ).toBe(true);
  });

  test('says its goodbye coming in dots, where it stays', async ({ page }) => {
    await openAt(page, 'alone', {
      jo: [4, 2],
      it: [1, 3],
      laptop: [2, 4],
    });
    await placeOn(page, 'intern', [3, 1]);
    await expect(ghost(page)).toContainText('Everything fits!');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => {
      const seen = { levels: [] as number[], left: new Set<number>() };
      Object.assign(window, { __goodbye: seen });
      const look = () => {
        const figure = document.querySelector(
          '[data-slot=window] [data-slot=ghost]',
        );
        if (figure) {
          seen.left.add(Math.round(figure.getBoundingClientRect().left));
          const level = Number(
            figure.querySelector('[data-level]')?.getAttribute('data-level'),
          );
          if (seen.levels.at(-1) !== level) seen.levels.push(level);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    await nameCulprit(page, nameOf('it'));
    await expect(
      screen(page, 'Result').getByText('Not bad for a first day.'),
    ).toBeVisible({ timeout: 20_000 });
    const seen = () =>
      page.evaluate(() => {
        const { levels, left } = (
          window as unknown as {
            __goodbye: { levels: number[]; left: Set<number> };
          }
        ).__goodbye;
        return { levels, places: left.size };
      });
    await expect.poll(async () => (await seen()).levels.at(-1)).toBe(6);
    const { levels, places } = await seen();
    expect(levels[0]).toBe(1);
    // A busy machine may miss one, but none comes twice
    expect(levels).toEqual([...new Set(levels)].toSorted((a, b) => a - b));
    expect(places).toBe(1);
  });

  test('comes back to its last line when the player undoes at the question', async ({
    page,
  }) => {
    await openAt(page, 'alone');
    await placeOn(page, 'intern', [3, 1]);
    await expect(ghost(page)).toContainText('Everything fits!');
    await press(page, action(page, 'Undo'));
    await says(page, 'alone');
    await placeOn(page, 'intern', [3, 1]);
    await expect(ghost(page)).toContainText('Everything fits!');
    await nameCulprit(page, nameOf('it'));
    await expect(screen(page, 'Result')).toBeVisible();
  });

  test('answers a first try that goes elsewhere', async ({ page }) => {
    const note = (text: string) =>
      expect(board(page).getByText(text, { exact: true })).toBeVisible();
    await openAt(page, 'floor');
    await placeOn(page, 'jo', [3, 1]);
    await expect(ghost(page)).toContainText('Jo can be there too.');
    await placeOn(page, 'jo', [3, 3]);
    await says(page, 'desk');
    await openAt(page, 'desk');
    await press(page, cell(page, incident, [4, 4]));
    await note('Pick Jo first.');
    await placeOn(page, 'jo', [4, 4]);
    await says(page, 'thing');
    await placeOn(page, 'laptop', [1, 1]);
    await expect(ghost(page)).toContainText('That’s free floor, so it fits.');
    await press(page, action(page, 'Undo'));
    await says(page, 'thing');
    await placeOn(page, 'laptop', [4, 2]);
    // Its own line first, although Jo stands in the wrong place already
    await says(page, 'sofa');
    await placeOn(page, 'jo', [3, 4]);
    await expect(ghost(page)).toContainText('There is only one sofa.');

    await openAt(page, 'x');
    await press(page, cell(page, incident, [1, 1]));
    await note('Pick the X beside the faces first.');
    await crossOut(page, [3, 1]);
    await expect(ghost(page)).toContainText('Finn could still be there.');
    await press(page, cell(page, incident, [3, 1]));
    await says(page, 'x');
  });

  test('takes no way a bubble invites to a dead end', async ({ page }) => {
    test.slow();
    // On seats, as it says
    await openAt(page, 'desk');
    await placeOn(page, 'jo', [4, 2]);
    await placeOn(page, 'jo', [4, 4]);
    await says(page, 'thing');
    await placeOn(page, 'laptop', [4, 2]);
    await expect(
      board(page).getByText('The sofa is for people.', { exact: true }),
    ).toBeVisible();
    // Told all the same that statements are true
    await expect(ghost(page)).toContainText(
      DAY_ONE_BEATS[beat('sofa')]!.already!.say,
    );
    await atRest(page);
    await clearOf(page, cell(page, incident, [4, 2]), 'Jo on the sofa');
    await evidence(page, 'already');
    await next(page);
    await says(page, 'undo');

    // Undo as often as they like
    await openAt(page, 'sofa');
    await placeOn(page, 'jo', [4, 2]);
    await press(page, action(page, 'Undo'));
    await next(page);
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await placeOn(page, 'jo', [3, 4]);
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await placeOn(page, 'jo', [4, 2]);
    await says(page, 'lines');
    await placeOn(page, 'laptop', [4, 3]);
    await says(page, 'windows');
    await press(page, action(page, 'Undo'));
    await next(page);
    // A press moves Jo there, and is no look
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await placeOn(page, 'jo', [4, 2]);
    await says(page, 'beside');
    await press(page, cell(page, incident, [3, 1]));
    await says(page, 'wall');

    // The X is down again
    await openAt(page, 'x');
    await crossOut(page, [1, 1]);
    await says(page, 'one-window');
    await press(page, cell(page, incident, [1, 3]));
    await expect(
      board(page).getByText('Pick someone from the cast first.'),
    ).toBeVisible();
    await expect(cell(page, incident, [1, 3])).not.toHaveAccessibleName(/, X/);
  });

  test('asks for someone back, and hides neither their cell nor lets another take it', async ({
    page,
  }, info) => {
    test.slow();
    const sizes =
      info.project.name === 'phone'
        ? [
            { width: 412, height: 839 },
            { width: 390, height: 664 },
            { width: 375, height: 553 },
            { width: 360, height: 640 },
          ]
        : [
            { width: 1280, height: 800 },
            { width: 640, height: 400 },
          ];
    const homes: Record<string, Position> = {
      jo: [4, 2],
      it: [1, 3],
      laptop: [2, 4],
    };
    for (const size of sizes) {
      await page.setViewportSize(size);
      for (const [id, who, words] of [
        ['lines', 'jo', 'Jo is off the sofa again.'],
        ['x', 'jo', 'Jo is off the sofa again.'],
        ['laptop', 'it', 'Uwe is off the board again.'],
        ['alone', 'it', 'Uwe is off the board again.'],
        ['alone', 'laptop', 'The laptop is off the board again.'],
      ] as const) {
        const { [who]: _gone, ...placed } = placedBefore(id);
        await openAt(page, id, placed, words);
        await atRest(page);
        const home = cell(page, incident, homes[who]!);
        const what = `${who} in ${id} at ${size.width}x${size.height}`;
        await clearOf(page, home, `${what}: cell`);
        await clearOf(page, castMember(page, nameOf(who)), `${what}: face`);
        await evidence(page, `back-${id}-${who}-${size.width}`);
      }
    }
    // As they get there: with the laptop picked as Undo takes Uwe away
    await openAt(page, 'one-window');
    await placeOn(page, 'it', [1, 3]);
    await says(page, 'laptop');
    await press(page, action(page, 'Undo'));
    await expect(ghost(page)).toContainText('Uwe is off the board again.');
    await press(page, cell(page, incident, [1, 3]));
    await expect(cell(page, incident, [1, 3])).not.toHaveAccessibleName(
      /laptop/i,
    );
    await placeOn(page, 'it', [1, 3]);
    await says(page, 'laptop');
  });

  test('names who to pick where a press comes too early', async ({ page }) => {
    const early = async (id: string, position: Position, words: string) => {
      await says(page, id);
      await press(page, cell(page, incident, position));
      await expect(board(page).getByText(words, { exact: true })).toBeVisible();
    };
    await openAt(page, 'task');
    await next(page);
    await early('floor', [3, 3], 'Pick Jo first.');
    await placeOn(page, 'jo', [3, 3]);
    await placeOn(page, 'jo', [4, 4]);
    await early('thing', [4, 2], 'Pick the laptop first.');
    await placeOn(page, 'laptop', [4, 2]);
    await placeOn(page, 'jo', [4, 2]);
    await next(page);
    await early('lines', [4, 3], 'Pick the laptop first.');
  });

  test('leaves Finn’s face free, and nobody else picked', async ({
    page,
  }, info) => {
    test.slow();
    const sizes =
      info.project.name === 'phone'
        ? [
            { width: 412, height: 839 },
            { width: 390, height: 664 },
            { width: 375, height: 553 },
            { width: 360, height: 640 },
          ]
        : [
            { width: 1280, height: 800 },
            { width: 640, height: 400 },
          ];
    for (const size of sizes) {
      await page.setViewportSize(size);
      await openAt(page, 'laptop');
      await placeOn(page, 'laptop', [3, 4]);
      await expect(ghost(page)).toContainText('Not in the IT corner.');
      await placeOn(page, 'laptop', [2, 4]);
      await says(page, 'alone');
      await atRest(page);
      await expect(castMember(page, nameOf('laptop'))).toHaveAttribute(
        'aria-pressed',
        'false',
      );
      const at = `${size.width}x${size.height}`;
      // On the smallest there is room for the bubble only over a shirt
      const isFree = await castMember(page, nameOf('intern')).evaluate(face => {
        const { left, top, width, height } = face.getBoundingClientRect();
        const there = document.elementFromPoint(
          left + width / 2,
          top + height / 2,
        );
        return there !== null && face.contains(there);
      });
      expect.soft(isFree, `face ${at}`).toBe(true);
      await clearOf(page, cell(page, incident, [2, 1]), `[2,1] ${at}`);
      await clearOf(page, cell(page, incident, [3, 1]), `[3,1] ${at}`);
      await clearOf(page, action(page, 'Hint'), `Hint ${at}`);
    }
  });

  test('has furniture in Jo’s row teach nothing about rows', async ({
    page,
  }) => {
    await openAt(page, 'lines');
    await placeOn(page, 'laptop', [4, 4]);
    await expect(
      board(page).getByText(/^That’s furniture, nobody can be there anyway/),
    ).toBeVisible();
    await says(page, 'lines');
    await placeOn(page, 'laptop', [4, 3]);
    await expect(
      board(page).getByText('Jo is already in this row.', { exact: true }),
    ).toBeVisible();
    await says(page, 'windows');
    await expect(castMember(page, nameOf('laptop'))).toBeDisabled();
  });

  test('moves nobody while it asks for the cell beside the plant', async ({
    page,
  }) => {
    await openAt(page, 'beside');
    await press(page, castMember(page, nameOf('jo')));
    await press(page, cell(page, incident, [2, 1]));
    await expect(
      board(page).getByText('That’s not beside this plant.', { exact: true }),
    ).toBeVisible();
    await press(page, cell(page, incident, [4, 2]));
    await expect(
      board(page).getByText('That’s beside it too, but Jo is there.', {
        exact: true,
      }),
    ).toBeVisible();
    await press(page, cell(page, incident, [3, 1]));
    await says(page, 'wall');
    await expect(cell(page, incident, [4, 2])).toHaveAccessibleName(/, Jo/);
  });

  test('says what a tick means to someone in the wrong place', async ({
    page,
  }) => {
    await openAt(page, 'one-window');
    await placeOn(page, 'it', [2, 3]);
    await expect(ghost(page)).toContainText('A tick only means “placed”.');
    await placeOn(page, 'it', [1, 3]);
    await says(page, 'laptop');
  });

  test('takes its first X by the X key and Enter', async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'phone', 'keys are the desktop’s');
    await openAt(page, 'finn');
    await page.keyboard.press('x');
    await expect(empty(page)).toHaveAttribute('aria-pressed', 'false');
    await next(page);
    await says(page, 'x');
    await page.keyboard.press('x');
    await expect(empty(page)).toHaveAttribute('aria-pressed', 'true');
    await says(page, 'x');
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowLeft');
    }
    await page.keyboard.press('Enter');
    await says(page, 'one-window');
  });

  test('moves nobody by the press meant for an X', async ({ page }) => {
    await openAt(page, 'x');
    await placeOn(page, 'jo', [3, 3]);
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await placeOn(page, 'jo', [4, 2]);
    await says(page, 'x');
    await expect(castMember(page, nameOf('jo'))).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await press(page, cell(page, incident, [1, 1]));
    await expect(
      board(page).getByText('Pick the X beside the faces first.', {
        exact: true,
      }),
    ).toBeVisible();
    await says(page, 'x');
  });

  test('asks for someone back who left the board', async ({ page }) => {
    await openAt(page, 'sofa', {});
    await placeOn(page, 'jo', [4, 2]);
    await next(page);
    await says(page, 'lines');
    await press(page, action(page, 'Undo'));
    await expect(ghost(page)).toContainText('Jo is off the sofa again.');
    await press(page, action(page, 'Redo'));
    await says(page, 'lines');
  });

  test('says what is wrong until the board no longer shows it', async ({
    page,
  }) => {
    await openAt(page, 'sofa');
    await placeOn(page, 'jo', [3, 4]);
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await press(page, action(page, 'Undo'));
    await says(page, 'sofa');
    await placeOn(page, 'jo', [4, 2]);
    await says(page, 'undo');
  });

  test('lets nobody be picked before their statement is used', async ({
    page,
  }) => {
    await openAt(page, 'sofa');
    const intern = castMember(page, nameOf('intern'));
    await expect(intern).toBeDisabled();
    await intern.dispatchEvent('click');
    await expect(intern).toHaveAttribute('aria-pressed', 'false');
  });

  test('is put away and called back, and what it asked for still counts', async ({
    page,
  }) => {
    await openAt(page, 'sofa');
    await press(page, ghost(page).getByRole('button', { name: /^Close/ }));
    await expect(ghost(page)).toBeHidden();
    await press(
      page,
      board(page).getByRole('button', { name: 'Ghost, say it again' }),
    );
    await says(page, 'sofa');
    await press(page, ghost(page).getByRole('button', { name: /^Close/ }));
    await placeOn(page, 'jo', [4, 2]);
    await says(page, 'undo');
  });

  test('goes on, away and back by keys, and Escape still opens More', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
    await openAt(page, 'undo');
    await page.keyboard.press('g');
    await says(page, 'lines');
    await page.keyboard.press('Escape');
    await expect(ghost(page)).toBeHidden();
    await page.keyboard.press('g');
    await says(page, 'lines');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(moreMenu(page)).toBeVisible();
  });

  test('leaves the focus on the board when its buttons go', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
    await openAt(page, 'undo');
    const onBoard = () =>
      expect(board(page).locator('[role=gridcell]:focus')).toHaveCount(1);
    await ghost(page).getByRole('button', { name: /^Next/ }).focus();
    await page.keyboard.press('g');
    await says(page, 'lines');
    await onBoard();
    await ghost(page)
      .getByRole('button', { name: /^Close/ })
      .focus();
    await page.keyboard.press('Escape');
    await onBoard();
    await board(page)
      .getByRole('button', { name: 'Ghost, say it again' })
      .focus();
    await page.keyboard.press('Enter');
    await says(page, 'lines');
    await onBoard();
  });

  test('lets a mistake be undone after coming back to it', async ({ page }) => {
    await openWith(
      page,
      saveWith(
        save => startIncident(save, 'INC-000'),
        save =>
          keepBoard(save, 'INC-000', {
            ...act(emptyBoard(), {
              kind: 'place',
              member: incident.cast.find(({ id }) => id === 'jo')!.id,
              position: [3, 4],
            }),
            ticked: new Set([0]),
            selfTicked: new Set([0]),
          }),
        save => advanceBeats(save, beat('sofa')),
      ),
    );
    await choose(page, 'Continue');
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await press(page, action(page, 'Undo'));
    await says(page, 'sofa');
    expect(
      (await storedSave(page)).incidents['INC-000']?.current?.board.placements,
    ).toEqual({});
    // The statement that ticked itself with them is open again, too
    const board = async () =>
      (await storedSave(page)).incidents['INC-000']?.current?.board;
    await expect.poll(async () => (await board())?.ticked).toEqual([]);
  });

  test('tells a screen reader which cell it means', async ({ page }) => {
    await openAt(page, 'finn');
    await next(page);
    await expect(
      page.locator('[aria-live]').filter({
        hasText: /put one here.*Lit: the top row, in the first column/,
      }),
    ).toBeAttached();
  });

  test('says when it is the player’s turn, and not where it only explains', async ({
    page,
  }) => {
    await openAt(page, 'wall');
    await expect(ghost(page)).not.toContainText('Your turn');
    await next(page);
    await says(page, 'finn');
    await expect(ghost(page)).not.toContainText('Your turn');
    await next(page);
    await says(page, 'x');
    await expect(ghost(page).getByText('Your turn')).toBeVisible();
    await expect(
      page.locator('[aria-live]').filter({
        hasText: `Your turn. ${DAY_ONE_BEATS[beat('x')]!.say}`,
      }),
    ).toBeAttached();
  });

  test('moves nothing on the screen as it comes and goes', async ({ page }) => {
    await openAt(page, 'sofa');
    await atRest(page);
    const parts = [
      cell(page, incident, [1, 1]),
      castMember(page, nameOf('jo')),
      statements(page).first(),
      action(page, 'Undo'),
    ];
    const places = async () => {
      const boxes = await Promise.all(parts.map(part => part.boundingBox()));
      return boxes.map(box => Object.values(box!).map(Math.round));
    };
    // The first press brings the stage into the middle of the window
    await press(page, ghost(page).getByRole('button', { name: /^Close/ }));
    await press(
      page,
      board(page).getByRole('button', { name: 'Ghost, say it again' }),
    );
    await says(page, 'sofa');
    await atRest(page);
    const before = await places();
    await press(page, ghost(page).getByRole('button', { name: /^Close/ }));
    await expect(ghost(page)).toBeHidden();
    await atRest(page);
    expect(await places()).toEqual(before);
  });

  test('hides neither what it points at nor what the player needs', async ({
    page,
  }) => {
    test.slow();
    for (const [id, needed] of [
      ['floor', [3, 3]],
      ['desk', [4, 4]],
      ['thing', [4, 2]],
      ['sofa', [4, 2]],
      ['lines', [4, 3]],
      ['beside', [3, 1]],
      ['x', [1, 1]],
      ['one-window', [1, 3]],
      ['laptop', [2, 4]],
      // Both of the cells Finn could be on
      ['alone', [2, 1]],
      ['alone', [3, 1]],
    ] as const) {
      await openAt(page, id);
      await atRest(page);
      await clearOf(page, cell(page, incident, needed), id);
    }
    await clearOf(page, action(page, 'Hint'), 'Hint');
  });

  for (const { deviceScaleFactor, ...size } of [
    { width: 375, height: 553, deviceScaleFactor: 2 },
    { width: 360, height: 640, deviceScaleFactor: 3 },
  ] as const)
    test(`leaves the buttons in the bar free in every step, on a phone of ${size.width} by ${size.height}`, async ({
      browser,
    }, { project }) => {
      test.skip(project.name !== 'phone', 'phones');
      test.setTimeout(180_000);
      const free = async (page: Page, what: string) => {
        await atRest(page);
        const bubble = (await ghost(page).boundingBox())!;
        const bar = (await board(page)
          .getByRole('group', { name: 'Actions' })
          .boundingBox())!;
        expect
          .soft(bubble.y + bubble.height - bar.y, what)
          .toBeLessThanOrEqual(1);
      };
      const page = await browser.newPage({
        viewport: size,
        deviceScaleFactor,
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
        baseURL: project.use.baseURL,
      });
      const at = `${size.width}x${size.height}`;
      for (const { id } of DAY_ONE_BEATS) {
        await openAt(page, id);
        await free(page, `${id} at ${at}`);
      }
      // As a player gets there, with whoever they just placed
      await openAt(page, 'floor');
      await placeOn(page, 'jo', [3, 3]);
      await says(page, 'desk');
      await free(page, `desk after floor at ${at}`);
      await press(page, action(page, 'Undo'));
      await expect(cell(page, incident, [3, 3])).not.toHaveAccessibleName(/Jo/);
      await page.close();
    });

  test('shows its whole bubble in the window, zoomed or on a low phone', async ({
    page,
  }, info) => {
    await page.setViewportSize(
      info.project.name === 'phone'
        ? { width: 375, height: 553 }
        : { width: 640, height: 400 },
    );
    test.slow();
    for (const { id } of DAY_ONE_BEATS) {
      await openAt(page, id);
      await expect(ghost(page)).toBeInViewport({ ratio: 0.99 });
    }
  });

  test('starts over with its board, and goes on where the player left', async ({
    page,
  }) => {
    await openAt(page, 'windows', { jo: [4, 2] });
    await chooseMore(page, 'Restart incident');
    await page
      .getByRole('alertdialog', { name: 'Restart the incident?' })
      .getByRole('button', { name: 'Restart', exact: true })
      .click();
    await says(page, 'task');
    expect((await storedSave(page)).onboarding.beats).toBe(0);
  });

  test('is skipped from its first bubble', async ({ page }) => {
    await openAt(page, 'task');
    await press(
      page,
      ghost(page).getByRole('button', { name: 'Skip Day One' }),
    );
    await expect(screen(page, 'Briefing')).toContainText('The Missing Yoghurt');
    expect((await storedSave(page)).onboarding.skipped).toBe(true);
  });
});
