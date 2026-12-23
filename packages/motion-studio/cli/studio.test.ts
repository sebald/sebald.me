import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  type ArtSet,
  type Cast,
  type Drawing,
  checkSeats,
  markProps,
} from './art-set';
import { unusedExceptions, withReasons } from './check';
import { checkDrawings } from './drawings';
import { DRAWING_FAULTS, MOTION_FAULTS, seeded } from './faults';
import { breaksIn } from './flow';
import { checkMotion, onePerCause, unmarkedSeats } from './motion';
import { momentOf, normalFor, pixelsOf, spotsOf } from './review';
import { parseShot } from './strip';
import type { Move } from './trace';

const INK = [30, 26, 46];
const SKIN = [224, 160, 120];
const SHIRTS = [
  [60, 170, 160],
  [200, 70, 90],
  [90, 110, 210],
];
const HAIR = [110, 60, 30];

/** A small person: outlined, hair, a face with eyes, a shirt, two legs. With `hang` only a front shoe reaches the last rows */
const person = (
  who: string,
  key: string,
  shirt: number[],
  { hang = 0, lift = 0 } = {},
): Drawing => {
  const [width, height] = [60, 100];
  const pixels = Buffer.alloc(width * height * 4);
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    colour: number[],
  ) => {
    for (let row = y; row < y + h; row++)
      for (let column = x; column < x + w; column++)
        pixels.set([...colour, 255], (row * width + column) * 4);
  };
  box(14, 0, 33, 41, INK);
  box(15, 1, 31, 12, HAIR);
  box(15, 13, 31, 27, SKIN);
  box(22, 20, 3, 5, INK);
  box(35, 20, 3, 5, INK);
  box(9, 40, 43, 31, INK);
  box(10, 41, 41, 29, shirt);
  // A fold in a near shade and seams, so softening has something to spoil
  box(
    10,
    41,
    12,
    29,
    shirt.map(value => value - 12),
  );
  for (const x of [26, 32, 38, 44]) box(x, 45, 1, 20, INK);
  const legs = height - hang;
  box(13, 70, 13, legs - 70, INK);
  box(35, 70, 13, legs - 70, INK);
  box(26, 70, 9, legs - 70, INK);
  if (hang > 0) box(48, legs - 4, 10, hang + 4, INK);
  return { who, key, width, height, pixels, hang, lift };
};

const PEOPLE = ['ann', 'ben', 'cat'];
const set: ArtSet = {
  dir: '',
  atlas: {},
  manifest: {
    people: PEOPLE,
    rooms: ['hall'],
    eyes: Object.fromEntries(PEOPLE.map(who => [who, [30, 22]])),
    seated: [],
    exceptions: { 'ann k1 holes': 'a moth' },
  },
  cast: Object.fromEntries(
    PEOPLE.map((who, i) => [
      who,
      {
        k1: person(who, 'k1', SHIRTS[i]),
        k5: person(who, 'k5', SHIRTS[i], { lift: 18 }),
        k6: person(who, 'k6', SHIRTS[i], { hang: 6 }),
        h4: person(who, 'h4', SHIRTS[i], { lift: 20 }),
      },
    ]),
  ) satisfies Cast,
};

const hold = (f: string, y: number, times: number) =>
  Array.from({ length: times }, () => ({ f, x: 0, y, sink: 0 }));

const hop = (from: number, to: number) => [
  ...hold('k1', 0, 3).map(place => ({ ...place, x: from, sink: 2 })),
  ...[0, 5, 8, 9, 9, 8, 5, 0].map((y, i) => ({
    f: 'k1',
    x: from + Math.round(((to - from) * (i + 1)) / 8),
    y,
    sink: 0,
  })),
];

/** Everyone jumps, is thrown up and sits down, the way it should look */
const moves: Move[] = PEOPLE.map((left, i) => ({
  left,
  right: PEOPLE[(i + 1) % PEOPLE.length],
  name: 'lose',
  pictures: [
    ...hold('k1', 0, 4),
    ...hold('k5', 18, 6),
    ...hold('k1', 6, 3),
    ...hold('h4', 20, 8),
    ...hold('h4', 14, 1),
    ...hold('h4', 8, 3),
    ...hold('k6', 0, 40),
    ...hop(0, 24),
    ...hop(24, 48),
  ].map(fighter => ({
    sides: [fighter, { f: 'k1', x: 100, y: 0, sink: 0 }],
    frozen: false,
  })),
}));

test('finds nothing in a clean cast', () => {
  assert.deepEqual(checkDrawings(set), []);
  assert.deepEqual(checkMotion(set, moves), []);
});

for (const { name, rule, onlyGuard, plant } of DRAWING_FAULTS)
  test(`notices in a drawing: ${name}`, async () => {
    const drawing = set.cast.ben[onlyGuard ? 'k1' : 'k5'];
    const pixels = await plant(drawing, set, seeded(7));
    const findings = checkDrawings({
      ...set,
      cast: {
        ...set.cast,
        ben: { ...set.cast.ben, [drawing.key]: { ...drawing, pixels } },
      },
    });
    assert.ok(
      findings.some(
        f => f.who === 'ben' && f.key === drawing.key && f.rule === rule,
      ),
    );
    assert.deepEqual(
      findings.filter(f => f.who !== 'ben' || f.key !== drawing.key),
      [],
    );
  });

for (const { name, rule, targets, plant } of MOTION_FAULTS)
  test(`notices in a move: ${name}`, () => {
    const found = targets(set, moves);
    assert.ok(PEOPLE.every(who => found.some(target => target.who === who)));
    for (const target of found) {
      const changed = plant(set, moves, target);
      const findings = checkMotion(changed.set, changed.moves);
      assert.ok(findings.some(f => f.who === target.who && f.rule === rule));
      assert.deepEqual(
        findings.filter(f => f.who !== target.who),
        [],
      );
    }
  });

test('a marked seat hovers even where a leg fills the gap', () => {
  // Legs down to the last row, so the outline alone looks like it rests
  const sitting = (hang: number, seats?: Record<string, number>): ArtSet => ({
    ...set,
    manifest: { ...set.manifest, seats },
    cast: {
      ...set.cast,
      ben: {
        ...set.cast.ben,
        k6: { ...person('ben', 'k6', SHIRTS[1]), hang },
      },
    },
  });
  const seats = { 'ben k6': 93 };
  assert.deepEqual(checkMotion(sitting(0), moves), []);
  assert.deepEqual(checkMotion(sitting(6, seats), moves), []);
  const [finding, ...others] = checkMotion(sitting(0, seats), moves);
  assert.deepEqual(others, []);
  assert.equal(
    `${finding.who} ${finding.key} ${finding.rule}`,
    'ben k6 floating',
  );
  assert.equal(finding.score, 6);
  assert.deepEqual(unmarkedSeats(sitting(0, seats)), ['ann k6', 'cat k6']);
});

test('refuses a seat mark that fits no drawing', () => {
  const marked = (seats: Record<string, number>) => () =>
    checkSeats({ ...set.manifest, seats }, set.cast);
  assert.doesNotThrow(marked({ 'ben k6': 93 }));
  assert.throws(marked({ 'ben k7': 93 }), /no drawing/);
  assert.throws(marked({ 'ben k6': 100 }), /rows 0 to 99/);
});

test('judges a prop by none of the rules for a body', () => {
  const plane = {
    ...person('ann', 'plane', [250, 250, 250]),
    width: 6,
    height: 1000,
  };
  const cast = () => ({ ...set.cast, ann: { ...set.cast.ann, plane } });
  const about = (props?: string[]) => {
    const manifest = { ...set.manifest, props };
    const drawn = structuredClone(cast());
    for (const drawings of Object.values(drawn))
      for (const drawing of Object.values(drawings))
        drawing.pixels = Buffer.from(drawing.pixels);
    markProps(manifest, drawn);
    return checkDrawings({ ...set, manifest, cast: drawn }).filter(
      ({ key }) => key === 'plane',
    );
  };
  assert.notDeepEqual(about(), []);
  assert.deepEqual(about(['plane']), []);
  assert.throws(() => about(['plain']), /no drawing/);
  assert.throws(() => about(['k1']), /guard/);
});

test('gives a finding the reason written down for it', () => {
  const finding = { who: 'ann', key: 'k1', rule: 'holes', score: 1, text: '' };
  const [meant, fault] = withReasons(
    [finding, { ...finding, who: 'ben' }],
    set,
  );
  assert.equal(meant.reason, 'a moth');
  assert.equal(fault.reason, undefined);
});

test('names exceptions that match nothing', () => {
  const finding = { who: 'ann', key: 'k1', rule: 'holes', score: 1, text: '' };
  assert.deepEqual(unusedExceptions([finding], set), []);
  assert.deepEqual(unusedExceptions([], set), ['ann k1 holes']);
});

test('reads a move for a film strip', () => {
  assert.deepEqual(parseShot('ann:ben:win:0,12', set), {
    left: 'ann',
    right: 'ben',
    name: 'win',
    times: [0, 12],
    room: 'hall',
  });
  assert.throws(() => parseShot('ann:ben:win', set), /is no move/);
  assert.throws(() => parseShot('ann:dan:win:1', set), /is no move/);
  assert.throws(() => parseShot('ann:ben:win:1,x', set), /is no move/);
});

test('points at the pixels a finding is about', () => {
  const drawing = set.cast.ben.k1;
  const pixels = Buffer.from(drawing.pixels);
  const hole = 50 * drawing.width + 34;
  pixels[hole * 4 + 3] = 0;
  const torn = {
    ...set,
    cast: {
      ...set.cast,
      ben: { ...set.cast.ben, k1: { ...drawing, pixels } },
    },
  };
  const finding = { who: 'ben', key: 'k1', rule: 'holes' };
  assert.deepEqual(pixelsOf(torn, finding), [hole]);
  assert.deepEqual(pixelsOf(set, finding), []);
});

test('shows every gap up close, however far apart', () => {
  const drawing = person('ben', 'k1', SHIRTS[1]);
  const gaps = [
    [20, 15],
    [45, 65],
  ];
  for (const [x, y] of gaps) drawing.pixels[(y * 60 + x) * 4 + 3] = 0;
  const torn: ArtSet = {
    ...set,
    cast: { ...set.cast, ben: { ...set.cast.ben, k1: drawing } },
  };
  const spots = spotsOf(torn, { who: 'ben', key: 'k1', rule: 'holes' });
  assert.equal(spots.length, 2);
  for (const [x, y] of gaps)
    assert.ok(
      spots.some(
        spot =>
          x >= spot.x && x < spot.x + 40 && y >= spot.y && y < spot.y + 36,
      ),
    );
});

test('compares with a drawing that does not have the fault', () => {
  const rim = { who: 'ben', key: 'k2', rule: 'rim' };
  const { who, key } = normalFor(set, rim, [rim])!;
  assert.deepEqual([who, key], ['ben', 'k1']);
  const outline = { who: 'ann', key: 'k1', rule: 'outline' };
  assert.equal(
    normalFor(set, outline, [outline, { ...outline, who: 'ben' }])?.who,
    'cat',
  );
});

test('finds the pictures around a moment', () => {
  assert.deepEqual(momentOf('cat win t4', set), {
    left: 'cat',
    right: 'ann',
    name: 'win',
    at: 4,
  });
  assert.equal(momentOf('ann attack against cat t0', set).right, 'cat');
  assert.throws(() => momentOf('ann', set), /no moment/);
});

const walk = (xs: number[], change = {}) =>
  xs.map(x => ({
    sides: [
      { f: 'k1', x, y: 0, sink: 0, ...change },
      { f: 'k1', x: 0, y: 0, sink: 0 },
    ] as Move['pictures'][number]['sides'],
    frozen: false,
  }));
const onFoot = { guard: 'k1', wheels: false };
const rulesOf = (pictures: Move['pictures'], how = onFoot) =>
  breaksIn(pictures, 0, how).map(({ rule }) => rule);

test('notices a halt in the middle of a movement, but not a landing', () => {
  const halting = [0, 4, 8, 8, 8, 12, 16];
  assert.deepEqual(rulesOf(walk(halting)), ['jerky']);
  assert.deepEqual(rulesOf(walk(halting, { sink: 2 })), []);
  assert.deepEqual(rulesOf(walk([0, 4, 8, 12, 16, 20])), []);
  // Under one pixel a picture stands still in between
  assert.deepEqual(rulesOf(walk([0, 1, 1, 2, 2, 3])), []);
});

test('lets a chair on wheels glide, and nobody off the stage', () => {
  const far = [0, 6, 12, 18, 24, 30];
  assert.ok(rulesOf(walk(far)).includes('sliding'));
  assert.deepEqual(rulesOf(walk(far), { ...onFoot, wheels: true }), []);
  assert.deepEqual(rulesOf(walk([0, 0, 0, 400, 400, 400], { off: true })), []);
});

test('calls someone a statue only while the rest of the stage is still', () => {
  const statue = walk(Array.from({ length: 100 }, () => 0));
  const breathing = statue.map((picture, i) => ({
    ...picture,
    sides: [
      picture.sides[0],
      { ...picture.sides[1], sink: (i >> 3) % 2 },
    ] as typeof picture.sides,
  }));
  assert.deepEqual(rulesOf(statue), ['stiff']);
  assert.deepEqual(rulesOf(breathing), ['stiff']);
  const walking = statue.map((picture, i) => ({
    ...picture,
    sides: [
      picture.sides[0],
      { ...picture.sides[1], x: i },
    ] as typeof picture.sides,
  }));
  assert.deepEqual(rulesOf(walking), []);
  const effect = statue.map((picture, i) =>
    i % 10 === 0 ? { ...picture, stir: true as const } : picture,
  );
  assert.deepEqual(rulesOf(effect), []);
});

test('reports a mistake in one script once, whoever is hit', () => {
  const hit = (who: string, rule = 'sliding') => ({
    who,
    key: 'h1',
    rule,
    score: 1,
    text: '',
    where: `ann attack against ${who} t9`,
  });
  const [once, ...rest] = onePerCause([hit('ben'), hit('cat')]);
  assert.deepEqual(rest, []);
  assert.deepEqual(once.also, ['cat']);
  // The leap depends on the person's own drawing
  assert.equal(
    onePerCause([hit('ben', 'height-jump'), hit('cat', 'height-jump')]).length,
    2,
  );
});
