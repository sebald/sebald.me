import type { Locator } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { type CastId, parseIncident } from '@sebald/postmortem/lib/incident';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  advanceBeats,
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { DAY_ONE_BEATS } from '../../../packages/postmortem/src/incidents/day-one';
import inc001 from '../../../packages/postmortem/src/incidents/inc-001.json' with { type: 'json' };
import inc019 from '../../../packages/postmortem/src/incidents/inc-019.json' with { type: 'json' };
import {
  atRest,
  castMember,
  cell,
  choose,
  dayOne,
  expect,
  nameCulprit,
  openWith,
  press,
  saveWith,
  screen,
  test,
  startDayOne,
} from './game';

const incident = dayOne();
const it_ = incident.cast.find(member => member.id === 'it')!;
const jo = incident.cast.find(member => member.id === 'jo')!;

const SOFA: Position = [4, 2];
const IT_CELL: Position = [2, 3];
/** Free floor in the row Uwe holds */
const IT_ROW: Position = [2, 1];
const FRIDGE: Position = [1, 2];

const placed = (save: Save) =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    act(emptyBoard(), { kind: 'place', member: it_.id, position: IT_CELL }),
  );

const onBoard = async (page: Parameters<typeof choose>[0], save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
  // The page glides to the board, and a tap meanwhile meets the row below
  await atRest(page);
  // Whatever starts on the board waits at its first frame: a landing takes
  // 375 ms, and a busy machine looked only after it was over
  await page.addStyleTag({
    content:
      '[role=gridcell], [role=gridcell] * { animation-play-state: paused !important; }',
  });
};

/** What moves in `target`: looping, or once, like a landing */
const motion = (target: Locator) =>
  target.evaluate(element =>
    element
      .getAnimations({ subtree: true })
      .map(animation =>
        animation.effect?.getTiming().iterations === Infinity ? 'loop' : 'once',
      ),
  );

/** How far from the middle of its cell, in CSS pixels, what moved in it comes to rest */
const restsOffCentre = (target: Locator) =>
  target.evaluate(element => {
    const animations = element.getAnimations({ subtree: true });
    for (const each of animations) each.finish();
    const [animation] = animations;
    const moved = (animation!.effect as KeyframeEffect).target!;
    const [at, around] = [moved, element].map(box => {
      const { left, width } = box.getBoundingClientRect();
      return left + width / 2;
    });
    return Math.abs(at! - around!);
  });

/**
 * The pictures of who just landed in `target`, one entry per step of the
 * drop and one after it: the same letter for the same picture, two letters
 * when two show at once
 */
const pictures = (target: Locator) =>
  target.evaluate(element => {
    const animations = element.getAnimations({ subtree: true });
    const seen: string[] = [];
    return [60, 190, 310, 440].map(time => {
      for (const animation of animations) {
        animation.currentTime = time;
      }
      return [...element.querySelectorAll('span')]
        .map(span => getComputedStyle(span))
        .filter(
          style =>
            style.visibility === 'visible' &&
            style.backgroundImage.includes('url(') &&
            // The cursor's tape on the floor
            !style.backgroundImage.includes('markers'),
        )
        .map(({ backgroundImage, backgroundPosition }) => {
          const picture = `${backgroundImage} ${backgroundPosition}`;
          if (!seen.includes(picture)) seen.push(picture);
          return 'abc'[seen.indexOf(picture)];
        })
        .join('');
    });
  });

test.describe('motion on the board', () => {
  test('only an automatic pick lifts a face on a phone', async ({ page }, {
    project,
  }) => {
    const result = parseIncident(inc001);
    if (!result.ok) throw new Error(result.errors.join('\n'));
    const first = result.incident;
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, first.id)),
    );
    const cast = screen(page, 'Board').getByRole('group', { name: 'Cast' });
    await page.addStyleTag({
      content:
        '[aria-label="Cast"] * { animation-play-state: paused !important; }',
    });
    await press(page, castMember(page, 'Leni'));
    expect(await motion(cast)).toEqual([]);
    await press(page, cell(page, first, [2, 2]));
    await expect(castMember(page, 'Nadia’s yoghurt')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const phone = project.name === 'phone';
    expect(await motion(cast)).toEqual(phone ? ['once', 'once'] : []);
    await press(page, cell(page, first, [1, 3]));
    await expect(castMember(page, 'Jo')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await motion(cast)).toEqual(phone ? ['once'] : []);
    await press(page, castMember(page, 'Bo'));
    expect(await motion(cast)).toEqual([]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await press(page, cell(page, first, [5, 1]));
    expect(await motion(cast)).toEqual([]);
  });

  test('placed figures stand still, and only a figure just placed drops in', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placed));
    expect(await motion(cell(page, incident, IT_CELL))).toEqual([]);
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, incident, SOFA));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
    // The drop, and the pose and the landing picture taking turns in it
    expect(await motion(cell(page, incident, SOFA))).toEqual([
      'once',
      'once',
      'once',
    ]);
    expect(await restsOffCentre(cell(page, incident, SOFA))).toBeLessThan(2);
    expect(await motion(cell(page, incident, IT_CELL))).toEqual([]);
  });

  test('a landing shows one picture at a time, and Leni has one more', async ({
    page,
  }) => {
    const result = parseIncident(inc001);
    if (!result.ok) throw new Error(result.errors.join('\n'));
    const first = result.incident;
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    for (const [name, position, shown] of [
      ['Leni', [5, 1], ['a', 'b', 'c', 'a']],
      ['Bo', [3, 2], ['a', 'b', 'a', 'a']],
    ] as const) {
      await press(page, castMember(page, name));
      const target = cell(page, first, [position[0], position[1]]);
      await press(page, target);
      await expect(target).toHaveAccessibleName(new RegExp(`, ${name}$`));
      expect(await pictures(target)).toEqual(shown);
    }
  });

  test('with reduced motion nothing on the board moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, incident, SOFA));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
    expect(await motion(screen(page, 'Board'))).toEqual([]);
  });

  test('what refuses a press shakes: who holds the row, or the furniture', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Jo'));
    const holder = cell(page, incident, IT_CELL);
    const fridge = cell(page, incident, FRIDGE);

    await press(page, cell(page, incident, IT_ROW));
    await expect(
      screen(page, 'Board').getByText('Uwe is already in this row.'),
    ).toBeVisible();
    expect(await motion(holder)).toEqual(['once']);
    expect(await restsOffCentre(holder)).toBeLessThan(2);

    await press(page, fridge);
    await expect(
      screen(page, 'Board').getByText('Nobody sits on a fridge.'),
    ).toBeVisible();
    expect(await motion(fridge)).toEqual(['once']);
    expect(await restsOffCentre(fridge)).toBeLessThan(2);
    expect(await motion(holder)).toEqual([]);
  });

  test('with reduced motion a refusal only says why', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, incident, IT_ROW));
    await expect(
      screen(page, 'Board').getByText('Uwe is already in this row.'),
    ).toBeVisible();
    expect(await motion(cell(page, incident, IT_CELL))).toEqual([]);
  });
});

test.describe('the ghost of Day One', () => {
  const beat = (id: string) => DAY_ONE_BEATS.findIndex(beat => beat.id === id);

  /** Opened at a line, with every size and flight of the ghost from then on */
  const openedAt = async (page: Parameters<typeof choose>[0], id: string) => {
    await openWith(
      page,
      saveWith(
        save => startIncident(save, 'INC-000'),
        save =>
          keepBoard(
            save,
            'INC-000',
            act(emptyBoard(), {
              kind: 'place',
              member: jo.id,
              position: SOFA,
            }),
          ),
        save => advanceBeats(save, beat(id)),
      ),
    );
    await page.evaluate(() => {
      const seen = { sizes: [] as string[], flights: [] as string[] };
      Object.assign(window, { __ghost: seen });
      const look = () => {
        const ghost = document.querySelector<HTMLElement>('[data-slot=ghost]');
        const size = ghost && `${ghost.offsetWidth} ${ghost.offsetHeight}`;
        if (size && !seen.sizes.includes(size)) seen.sizes.push(size);
        requestAnimationFrame(look);
      };
      look();
      document.addEventListener('transitionrun', ({ target }) => {
        if (!(target instanceof HTMLElement)) return;
        if (target.dataset.slot !== 'ghost') return;
        seen.flights.push(
          `${target.getAnimations()[0]?.effect?.getTiming().easing}`,
        );
      });
    });
    await choose(page, 'Continue');
    const ghost = screen(page, 'Board').getByRole('region', {
      name: 'Ghost',
      exact: true,
    });
    const says = (id: string) =>
      expect(ghost).toContainText(DAY_ONE_BEATS[beat(id)]!.say);
    await says(id);
    return {
      says,
      next: () => press(page, ghost.getByRole('button', { name: /^Next/ })),
      seen: () =>
        page.evaluate(
          () =>
            (
              window as unknown as {
                __ghost: { sizes: string[]; flights: string[] };
              }
            ).__ghost,
        ),
    };
  };

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('floats a pixel up and down in thirds, its bubble still, on through a glide', async ({
      page,
    }) => {
      const { says, next } = await openedAt(page, 'wall');
      const floating = page.locator('[data-slot=ghost] > *');
      await expect
        .poll(() => floating.evaluate(el => el.getAnimations().length))
        .toBe(1);
      const spots = await floating.evaluate(el => {
        const [float] = el.getAnimations();
        const bubble = document.querySelector('section[data-ghost]')!;
        const art = parseFloat(getComputedStyle(el).getPropertyValue('--art'));
        float!.pause();
        const seen = [0, 100, 300, 600, 1200, 1300, 1500, 1800].map(time => {
          float!.currentTime = time;
          return [el, bubble].map(each => each.getBoundingClientRect().top);
        });
        float!.play();
        Object.assign(el, { sameGhost: true });
        return seen.map(([ghost, words]) => [
          Math.round(((ghost! - seen[0]![0]!) / art) * 3),
          words! - seen[0]![1]!,
        ]);
      });
      expect(spots).toEqual([
        [0, 0],
        [-1, 0],
        [-2, 0],
        [-3, 0],
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
      ]);
      await next();
      await says('finn');
      expect(await floating.evaluate(el => 'sameGhost' in el)).toBe(true);
    });

    // On a phone the board only settles after the line has changed, and then
    // the ghost has to glide all the same
    for (const [from, to] of [
      ['wall', 'finn'],
      ['undo', 'lines'],
    ] as const)
      test(`glides from “${from}” to “${to}” at one size`, async ({ page }) => {
        const { says, next, seen } = await openedAt(page, from);
        // It is there at first, and flies only for something new to say
        expect((await seen()).flights).toEqual([]);
        await next();
        await says(to);
        await expect
          .poll(async () => (await seen()).flights.at(-1))
          .toMatch(/^cubic-bezier/);
        expect((await seen()).sizes).toHaveLength(1);
      });
  });

  test('is at once where it goes with reduced motion', async ({ page }) => {
    const { says, next, seen } = await openedAt(page, 'wall');
    await next();
    await says('finn');
    await next();
    await says('x');
    const { sizes, flights } = await seen();
    expect(flights).toEqual([]);
    expect(sizes).toHaveLength(1);
    expect(await motion(page.locator('[data-slot=ghost]'))).toEqual([]);
  });
});

test.describe('the ghost at the question', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('floats while it waits, and is held where it is while it flies and says no', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(save =>
        keepBoard(
          startDayOne(save),
          'INC-000',
          [...incident.solution].reduce(
            (board, [member, position]) =>
              act(board, { kind: 'place', member, position }),
            emptyBoard(),
          ),
        ),
      ),
    );
    // Every change of the float from the first one on, with its height then
    await page.evaluate(() => {
      const seen: { state: string; before: string; after: string }[] = [];
      Object.assign(window, { __floats: seen });
      let last: { state: string; at: string } | null = null;
      const look = () => {
        const ghost = document.querySelector(
          '[data-plan] > [data-slot=ghost] > * > *',
        );
        if (ghost) {
          const { animationPlayState: state, translate: at } =
            getComputedStyle(ghost);
          if (last && last.state !== state)
            seen.push({ state, before: last.at, after: at });
          last = { state, at };
        }
        requestAnimationFrame(look);
      };
      look();
    });
    const floats = () =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              __floats: { state: string; before: string; after: string }[];
            }
          ).__floats,
      );
    const states = async () => (await floats()).map(({ state }) => state);
    await choose(page, 'Continue');
    await expect.poll(states).toEqual(['running']);
    // Off its own height, or there is nothing to jump from
    await expect
      .poll(() =>
        page
          .locator('[data-plan] > [data-slot=ghost] > * > *')
          .evaluate(el =>
            parseFloat(getComputedStyle(el).translate.split(' ')[1] ?? '0'),
          ),
      )
      .not.toBe(0);
    await nameCulprit(page, 'Jo');
    await expect.poll(states).toEqual(['running', 'paused', 'running']);
    const art = await page
      .locator('[data-plan] > [data-slot=ghost]')
      .evaluate(el => el.getBoundingClientRect().height / 38);
    const height = (at: string) => parseFloat(at.split(' ')[1] ?? '0');
    // At most the float's next step, a third of a pixel, falls between two looks
    for (const { before, after } of await floats())
      expect(Math.abs(height(after) - height(before))).toBeLessThan(art * 0.7);
  });
});

test.describe('the late wave', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('a target keeps its own picture, where the others touch down in another', async ({
    page,
  }) => {
    const parsed = parseIncident(inc019);
    if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
    const { incident: inc } = parsed;
    const nameOf = (id: string) =>
      inc.cast.find(member => member.id === id)!.name;
    const solved = saveWith(skipOnboarding, save =>
      keepBoard(
        startIncident(save, 'INC-019', true),
        'INC-019',
        [...inc.solution].reduce(
          (board, [member, position]) =>
            act(board, { kind: 'place', member, position }),
          emptyBoard(),
        ),
      ),
    );
    await onBoard(page, solved);
    await nameCulprit(page, nameOf(inc.culprit));
    const figure = (id: CastId) =>
      cell(page, inc, inc.solution.get(id)!).locator('[data-figure]');
    // The culprit's hop, and the turns of both their pictures. One of the
    // others, by chance, sits the wave out
    await expect.poll(() => motion(figure(inc.culprit))).toHaveLength(3);
    expect(await motion(figure(inc.target))).toHaveLength(1);
  });
});

test.describe('who is next hops into view', { tag: '@phone-only' }, () => {
  /** What of the faces has hopped since the board opened */
  const hopping = async (page: Parameters<typeof choose>[0]) => {
    await page.addInitScript(() =>
      document.addEventListener('animationstart', event => {
        if (event.animationName !== 'next-face') return;
        const { dataset } = event.target as HTMLElement;
        const seen = ((window as { __hops?: string[] }).__hops ??= []);
        seen.push(dataset.slot!);
      }),
    );
    const result = parseIncident(inc001);
    if (!result.ok) throw new Error(result.errors.join('\n'));
    await onBoard(
      page,
      saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
    );
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, result.incident, [6, 2]));
    await expect(castMember(page, 'Nadia')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.waitForTimeout(300);
    return () =>
      page.evaluate(() => (window as { __hops?: string[] }).__hops ?? []);
  };

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('with its plate, as one thing', async ({ page }) => {
      const parts = await (await hopping(page))();
      expect(new Set(parts)).toContain('portrait');
      expect(new Set(parts)).toContain('nameplate');
    });
  });

  test('not with reduced motion', async ({ page }) => {
    expect(await (await hopping(page))()).toEqual([]);
  });
});
