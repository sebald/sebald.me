import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL } from '../assets/manifest';
import { HEADING, keepsBoard, LEGEND, listRoom, tallBoard } from './tall-board';
import measured from './tall-board.fixture.json' with { type: 'json' };

const WIDTHS = Object.keys(measured.cells[2]).map(Number);
const DENSITIES = ['2', '2.625', '3'] as const;
const STAGE = 320;

/** What the stage makes of a phone's page: whole stage pixels high */
const pageOf = (width: number, height: number) => {
  const scale = width / STAGE;
  return { width, height: Math.floor(height / scale + 1e-6) * scale };
};

const boardOn = (width: number, height: number, dpr: number) =>
  tallBoard({ ...pageOf(width, height), dpr });

const roomOn = (width: number, height: number, art: number, names: boolean) =>
  listRoom({ ...pageOf(width, height), art, names });

/** By how much the building is narrower than the screen, in CSS pixels */
const narrower = (width: number, height: number, dpr: number) =>
  width - boardOn(width, height, dpr).art * 150;

// `tall-board.fixture.json`: the board as it was before its building filled
// a phone's width (a0dbc938), measured in Chrome at every width and density
// here and every tenth pixel of height from 540 to 900. `heights` is
// INC-001's list, an incident's own is that and its offset; `incidents` has
// that offset and the lines of text of each statement, once in the closer
// spacing of a low phone and once in the wider one; `about` the statements
// about each person
const OLD_LINE = {
  tight: { 1: 44, 2: 44, 3: 61.17 },
  loose: { 1: 44, 2: 58.34, 3: 86.39 },
} as const;
const NEW_LINE = { 1: 41, 2: 41, 3: 61.2 } as const;

type Lines = keyof typeof NEW_LINE;
const linesOf = (digits: string) => [...digits].map(n => Number(n) as Lines);

const about = Object.entries(measured.about).map(
  ([id, people]) =>
    [
      id,
      people
        .split(' ')
        .map(which => (which === '-' ? [] : [...which].map(Number))),
    ] as const,
);

/** Whole statements the old list showed after each person was picked in turn, by its own rules */
const shownBefore = (
  room: number,
  heights: readonly number[],
  people: readonly (readonly number[])[],
) => {
  const from = (first: number) => {
    let used = 0;
    let to = first;
    while (to < heights.length && used + heights[to]! <= room + 1)
      used += heights[to++]!;
    return { first, to };
  };
  let now = from(0);
  return people.map(own => {
    const inSight = own.some(n => n >= now.first && n < now.to);
    if (now.to === now.first || (own.length > 0 && !inSight)) {
      const anchor = own[0] ?? now.first;
      let first = anchor;
      const rest = (n: number) => heights.slice(n).reduce((a, b) => a + b, 0);
      while (first > 0 && rest(first - 1) <= room) first -= 1;
      now = from(first);
      if (anchor >= now.to) now = { first: anchor, to: anchor };
    }
    return now.to - now.first;
  });
};

/** The most whole statements in the new list with one about the picked person among them */
const shownNow = (
  room: number,
  heights: readonly number[],
  own: readonly number[],
) => {
  let best = 0;
  for (let first = 0; first < heights.length; first++) {
    let used = 0;
    let to = first;
    while (to < heights.length && used + heights[to]! <= room + 1)
      used += heights[to++]!;
    if (own.length === 0 || own.some(n => n >= first && n < to))
      best = Math.max(best, to - first);
  }
  return best;
};

const before = new Map<string, readonly (readonly [string, number[]])[]>();
for (const dpr of DENSITIES)
  for (const width of WIDTHS) {
    const key = String(width) as keyof (typeof measured.heights)[2];
    measured.heights[dpr][key].split(' ').forEach((height, i) => {
      const page = 540 + i * 10;
      const isLoose = page >= measured.looseFrom[key];
      const incidents: Record<string, string> = measured.incidents[key];
      before.set(
        `${width} ${page} ${dpr}`,
        about.map(([id, people]) => {
          const [tightOffset, tight, looseOffset, loose] =
            incidents[id]!.split(' ');
          const room =
            Number(height) + Number(isLoose ? looseOffset : tightOffset);
          const line = OLD_LINE[isLoose ? 'loose' : 'tight'];
          const heights = linesOf((isLoose ? loose : tight)!).map(n => line[n]);
          return [id, shownBefore(Math.max(0, room), heights, people)] as const;
        }),
      );
    });
  }

/** A list rests on whole device pixels, up to half of one off at two a CSS pixel; the rest is the browser's rounding */
const OFF = 0.4;

/** The picks that would show fewer statements in a list so high than they did */
const fewer = (width: number, page: number, dpr: string, room: number) => {
  const incidents: Record<string, string> =
    measured.incidents[String(width) as '360'];
  return before.get(`${width} ${page} ${dpr}`)!.flatMap(([id, counts], i) => {
    const heights = linesOf(incidents[id]!.split(' ')[1]!).map(
      n => NEW_LINE[n],
    );
    return counts.flatMap((count, n) =>
      shownNow(room - OFF, heights, about[i]![1][n]!) < count
        ? [`${id} at ${width}x${page}@${dpr}, person ${n + 1}`]
        : [],
    );
  });
};

const everyPage = DENSITIES.flatMap(dpr =>
  WIDTHS.flatMap(width =>
    Array.from({ length: 37 }, (_, i) => ({
      width,
      page: 540 + i * 10,
      dpr,
    })),
  ),
);

describe('tallBoard', () => {
  it('fills the width of the phones that have room for it', () => {
    for (const [width, height, dpr] of [
      [390, 664, 3],
      [402, 714, 3],
      [412, 839, 2.625],
      [411, 802, 2.625],
      [430, 739, 3],
    ] as const)
      assert.ok(narrower(width, height, dpr) < 1, `${width}x${height}`);
  });

  it('is only a little narrower where statements would be lost', () => {
    for (const [width, height, dpr, by] of [
      [375, 553, 2, 14],
      [360, 640, 3, 6],
      [412, 740, 2.625, 5],
      [411, 778, 2.625, 6],
    ] as const)
      assert.ok(
        Math.abs(narrower(width, height, dpr) - by) <= 1,
        `${width}x${height}: ${narrower(width, height, dpr)}`,
      );
  });

  it('shows no pick of any incident fewer whole statements than before', () => {
    assert.deepEqual(
      everyPage
        .flatMap(({ width, page, dpr }) => {
          const { art, names } = boardOn(width, page, Number(dpr));
          // Where a cell can't get any smaller there is no more to win
          const cell = measured.cells[dpr][String(width) as '360'].split(' ');
          if (art * CELL <= Number(cell[(page - 540) / 10]) + 0.1) return [];
          return fewer(width, page, dpr, roomOn(width, page, art, names));
        })
        .slice(0, 5),
      [],
    );
  });

  it('is no narrower than that takes', () => {
    const wasted = everyPage.filter(({ width, page, dpr }) => {
      const { art, names } = boardOn(width, page, Number(dpr));
      if (width - art * 150 < 1) return false;
      const wider = roomOn(width, page, art + 2 / 150, names);
      // One statement in sight is worth it even where none was
      return wider >= 41 && fewer(width, page, dpr, wider).length === 0;
    });
    assert.deepEqual(wasted.slice(0, 5), []);
  });

  it('has room for a statement on every page a cell may shrink for', () => {
    for (const { width, page, dpr } of everyPage) {
      const { art, names } = boardOn(width, page, Number(dpr));
      const cell = measured.cells[dpr][String(width) as '360'].split(' ');
      if (art * CELL <= Number(cell[(page - 540) / 10]) + 0.1) continue;
      const room = roomOn(width, page, art, names);
      assert.ok(room >= 39.9, `${width}x${page}@${dpr}: ${room}`);
    }
  });

  it('never has smaller cells than before', () => {
    for (const { width, page, dpr } of everyPage) {
      const cell = measured.cells[dpr][String(width) as '360'].split(' ');
      assert.ok(
        boardOn(width, page, Number(dpr)).art * CELL >=
          Number(cell[(page - 540) / 10]) - 0.1,
        `${width}x${page}@${dpr}`,
      );
    }
  });

  it('leaves out the names under the faces on the smallest phones only', () => {
    assert.equal(boardOn(375, 553, 2).names, false);
    for (const [width, height, dpr] of [
      [360, 640, 3],
      [390, 664, 3],
      [411, 778, 2.625],
      [411, 802, 2.625],
      [430, 739, 3],
    ] as const)
      assert.ok(boardOn(width, height, dpr).names, `${width}x${height}`);
  });
});

describe('the question over the building', () => {
  it('stands there where the statements can spare the room, and nowhere else', () => {
    for (const [width, height, dpr, heading] of [
      [375, 553, 2, false],
      [360, 640, 3, false],
      [390, 664, 3, false],
      [402, 714, 3, false],
      [411, 778, 2.625, false],
      [411, 802, 2.625, false],
      [412, 839, 2.625, false],
      [411, 858, 2.625, true],
    ] as const)
      assert.equal(
        boardOn(width, height, dpr).heading,
        heading,
        `${width}x${height}`,
      );
  });

  it('costs no pick of any incident a statement', () => {
    assert.deepEqual(
      everyPage
        .flatMap(({ width, page, dpr }) => {
          const { art, names, heading } = boardOn(width, page, Number(dpr));
          return heading
            ? fewer(width, page, dpr, roomOn(width, page, art, names) - HEADING)
            : [];
        })
        .slice(0, 5),
      [],
    );
  });

  it('costs none either where a browser’s bars come back under an open board', () => {
    const lost: string[] = [];
    for (const opened of everyPage) {
      const { width, dpr } = opened;
      const kept = boardOn(width, opened.page, Number(dpr));
      if (!kept.heading) continue;
      for (let page = opened.page - 10; page >= opened.page - 60; page -= 10) {
        if (page < 540) break;
        // The building keeps its size, and that alone may cost one
        const room = roomOn(width, page, kept.art, kept.names);
        const allowed = new Set(fewer(width, page, dpr, room));
        lost.push(
          ...fewer(width, page, dpr, room - HEADING).filter(
            pick => !allowed.has(pick),
          ),
        );
      }
    }
    assert.deepEqual(lost.slice(0, 5), []);
  });

  it('stands over Day One’s smaller building sooner', () => {
    const page = { ...pageOf(390, 664), dpr: 3 };
    assert.equal(tallBoard(page).heading, false);
    assert.equal(tallBoard(page, 4).heading, true);
  });
});

describe('the legend over the buttons', () => {
  const legendOn = (
    width: number,
    height: number,
    dpr: number,
    from = height,
  ) =>
    tallBoard({ ...pageOf(width, height), dpr }, 6, {
      ...pageOf(width, from),
      dpr,
    }).legend;

  it('stands there where the statements can spare its line, also without the question', () => {
    for (const [width, height, dpr, legend] of [
      [375, 553, 2, false],
      [360, 640, 3, false],
      [411, 778, 2.625, false],
      [411, 802, 2.625, true],
      [412, 839, 2.625, true],
      [411, 858, 2.625, true],
    ] as const)
      assert.equal(legendOn(width, height, dpr), legend, `${width}x${height}`);
  });

  it('comes and goes with a browser’s bars', () => {
    assert.equal(legendOn(411, 778, 2.625, 802), false);
    assert.equal(legendOn(411, 802, 2.625, 778), true);
  });

  it('costs no pick of any incident a statement, whatever height the board opened at', () => {
    const lost: string[] = [];
    for (const { width, page, dpr } of everyPage)
      for (let from = page - 60; from <= page + 60; from += 10) {
        if (from < 540 || from > 900) continue;
        const opened = { ...pageOf(width, from), dpr: Number(dpr) };
        const now = { ...pageOf(width, page), dpr: Number(dpr) };
        const { art, names, heading, legend } = tallBoard(now, 6, opened);
        // The question's room has the legend's in it
        if (!legend || heading) continue;
        const room = roomOn(width, page, art, names);
        const allowed = new Set(fewer(width, page, dpr, room));
        lost.push(
          ...fewer(width, page, dpr, room - LEGEND).filter(
            pick => !allowed.has(pick),
          ),
        );
      }
    assert.deepEqual(lost.slice(0, 5), []);
  });

  it('stands under Day One’s question only, whose bubble needs the room', () => {
    for (const height of [553, 640, 664, 740, 802, 858]) {
      const { heading, legend } = tallBoard(
        { ...pageOf(390, height), dpr: 3 },
        4,
      );
      assert.equal(legend, heading, `390x${height}`);
    }
  });
});

describe('keepsBoard', () => {
  const page = { width: 411, height: 802, dpr: 2.625 };

  it('keeps the building while a browser’s bars come and go', () => {
    assert.ok(keepsBoard(page, { ...page, height: 778 }));
    assert.ok(keepsBoard({ ...page, height: 778 }, page));
    assert.ok(keepsBoard(page, { ...page, height: 858 }));
  });

  it('works it out again in another window', () => {
    assert.ok(!keepsBoard(page, { ...page, height: 700 }));
    assert.ok(!keepsBoard(page, { ...page, width: 412 }));
    assert.ok(!keepsBoard(page, { ...page, dpr: 3 }));
  });
});
