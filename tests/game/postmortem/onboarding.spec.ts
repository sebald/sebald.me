import type { Page } from '@playwright/test';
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
  board(page).getByRole('button', { name: /^Cross out, for a cell/ });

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

/** Who has a place by then */
const placedBefore = (id: string): Record<string, Position> => ({
  ...(beat(id) > beat('sofa') && { jo: [4, 2] }),
  ...(beat(id) > beat('one-window') && { it: [1, 3] }),
  ...(beat(id) > beat('laptop') && { laptop: [2, 4] }),
});

/** Day One opened at a beat, on the board it comes with or as given */
const openAt = async (
  page: Page,
  id: string,
  placed: Record<string, Position> = placedBefore(id),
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
  await says(page, id);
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
    await seen('desk');
    await expect(action(page, 'Hint')).toBeDisabled();
    await press(page, cell(page, incident, [4, 4]));
    await seen('missing');
    await next(page);
    await seen('goal');
    await next(page);
    await seen('furniture');
    await placeOn(page, 'jo', [4, 4]);
    await seen('sofa');
    await press(page, cell(page, incident, [4, 2]));
    await seen('lines');
    await next(page);
    await seen('windows');
    await expect(empty(page)).toBeDisabled();
    await next(page);
    await seen('first-x');
    await crossOut(page, [1, 4]);
    await seen('beside');
    await next(page);
    await seen('wall');
    await next(page);
    await seen('second-x');
    await press(page, cell(page, incident, [1, 1]));
    await seen('one-window');
    await placeOn(page, 'it', [1, 3]);
    await seen('thing');
    await next(page);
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
    ).toBeVisible({ timeout: 15_000 });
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
    await openAt(page, 'desk');
    await press(page, cell(page, incident, [3, 3]));
    await note('That’s not your desk.');
    await says(page, 'desk');

    await openAt(page, 'furniture');
    await placeOn(page, 'jo', [3, 3]);
    await expect(ghost(page)).toContainText('Jo fits there.');
    await press(page, cell(page, incident, [4, 4]));
    await note('Pick Jo first.');
    await placeOn(page, 'jo', [4, 4]);
    // Its own line first, although Jo stands in the wrong place already
    await says(page, 'sofa');
    await placeOn(page, 'jo', [3, 4]);
    await expect(ghost(page)).toContainText('There is only one sofa.');

    await openAt(page, 'first-x');
    await press(page, cell(page, incident, [1, 4]));
    await note('Pick the X beside the faces first.');
    await crossOut(page, [3, 1]);
    await expect(ghost(page)).toContainText('Someone could still be there.');
    await press(page, cell(page, incident, [3, 1]));
    await says(page, 'first-x');
  });

  test('takes its first X by the X key and Enter', async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'phone', 'keys are the desktop’s');
    await openAt(page, 'windows');
    await page.keyboard.press('x');
    await expect(empty(page)).toHaveAttribute('aria-pressed', 'false');
    await next(page);
    await says(page, 'first-x');
    await page.keyboard.press('x');
    await expect(empty(page)).toHaveAttribute('aria-pressed', 'true');
    await says(page, 'first-x');
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowRight');
    }
    await page.keyboard.press('Enter');
    await says(page, 'beside');
  });

  test('moves nobody by the press meant for an X', async ({ page }) => {
    await openAt(page, 'sofa');
    await placeOn(page, 'jo', [3, 3]);
    await placeOn(page, 'jo', [4, 2]);
    await next(page);
    await next(page);
    await says(page, 'first-x');
    await expect(castMember(page, nameOf('jo'))).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await press(page, cell(page, incident, [1, 4]));
    await expect(
      board(page).getByText('Pick the X beside the faces first.', {
        exact: true,
      }),
    ).toBeVisible();
    await says(page, 'first-x');
  });

  test('asks for someone back who left the board', async ({ page }) => {
    await openAt(page, 'sofa');
    await placeOn(page, 'jo', [4, 2]);
    await next(page);
    await next(page);
    await says(page, 'first-x');
    await press(page, action(page, 'Undo'));
    await expect(ghost(page)).toContainText('Jo is off the sofa again.');
    await press(page, action(page, 'Redo'));
    await says(page, 'first-x');
  });

  test('says what is wrong until the board no longer shows it', async ({
    page,
  }) => {
    await openAt(page, 'sofa');
    await placeOn(page, 'jo', [3, 3]);
    await expect(ghost(page)).toContainText('There is only one sofa.');
    await press(page, action(page, 'Undo'));
    await says(page, 'sofa');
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
    await says(page, 'lines');
  });

  test('goes on, away and back by keys, and Escape still opens More', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
    await openAt(page, 'goal');
    await page.keyboard.press('g');
    await says(page, 'furniture');
    await page.keyboard.press('Escape');
    await expect(ghost(page)).toBeHidden();
    await page.keyboard.press('g');
    await says(page, 'furniture');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(moreMenu(page)).toBeVisible();
  });

  test('leaves the focus on the board when its buttons go', async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'phone', 'keys are the desktop’s');
    await openAt(page, 'goal');
    const onBoard = () =>
      expect(board(page).locator('[role=gridcell]:focus')).toHaveCount(1);
    await ghost(page).getByRole('button', { name: /^Next/ }).focus();
    await page.keyboard.press('g');
    await says(page, 'furniture');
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
    await says(page, 'furniture');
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
              position: [3, 3],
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
    await openAt(page, 'beside', { jo: [4, 2] });
    await next(page);
    await expect(
      page.locator('[aria-live]').filter({
        hasText: /there is a wall.*Lit: the second row, in the third column/,
      }),
    ).toBeAttached();
  });

  test('says when it is the player’s turn, and not where it only explains', async ({
    page,
  }) => {
    await openAt(page, 'beside', { jo: [4, 2] });
    await expect(ghost(page)).not.toContainText('Your turn');
    await next(page);
    await says(page, 'wall');
    await expect(ghost(page)).not.toContainText('Your turn');
    await next(page);
    await says(page, 'second-x');
    await expect(ghost(page).getByText('Your turn')).toBeVisible();
    await expect(
      page.locator('[aria-live]').filter({
        hasText: `Your turn. ${DAY_ONE_BEATS[beat('second-x')]!.say}`,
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
      ['sofa', [4, 2]],
      ['first-x', [1, 4]],
      ['second-x', [1, 1]],
      ['one-window', [1, 3]],
      ['laptop', [2, 4]],
    ] as const) {
      await openAt(page, id);
      await atRest(page);
      const bubble = (await ghost(page).boundingBox())!;
      const at = (await cell(page, incident, needed).boundingBox())!;
      const apart =
        bubble.x + bubble.width <= at.x + 1 ||
        at.x + at.width <= bubble.x + 1 ||
        bubble.y + bubble.height <= at.y + 1 ||
        at.y + at.height <= bubble.y + 1;
      expect(apart, id).toBe(true);
    }
  });

  test('shows its whole bubble in the window, zoomed or on a low phone', async ({
    page,
  }, info) => {
    await page.setViewportSize(
      info.project.name === 'phone'
        ? { width: 375, height: 553 }
        : { width: 640, height: 400 },
    );
    for (const id of ['desk', 'sofa', 'second-x', 'one-window']) {
      await openAt(page, id);
      await expect(ghost(page)).toBeInViewport({ ratio: 0.99 });
    }
    await openAt(page, 'lines', { jo: [4, 2] });
    await next(page);
    await says(page, 'windows');
    await expect(ghost(page)).toBeInViewport({ ratio: 0.99 });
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
    await says(page, 'desk');
    expect((await storedSave(page)).onboarding.beats).toBe(0);
  });

  test('is skipped from its first bubble', async ({ page }) => {
    await openAt(page, 'desk');
    await press(
      page,
      ghost(page).getByRole('button', { name: 'Skip Day One' }),
    );
    await expect(screen(page, 'Briefing')).toContainText('The Missing Yoghurt');
    expect((await storedSave(page)).onboarding.skipped).toBe(true);
  });
});
