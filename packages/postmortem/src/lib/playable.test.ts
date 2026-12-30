import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import inc001 from '../incidents/inc-001.json' with { type: 'json' };
import lastCoffee from '../incidents/inc-011.json' with { type: 'json' };
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Incident, type Severity, parseIncident } from './incident';
import { markingStart, solveByMarking, stepsFor } from './marking';
import { footholdsOf, narrowRunOf, playability } from './playable';
import { supportsOf, traceBack } from './trace';

/** The worked example of docs/postmortem/puzzle-design.md, on The Last Coffee's floor plan */
const COACH = {
  subject: 'coach',
  type: 'besideFurniture',
  furniture: 'coffeeMachine',
};
const LENI = { subject: 'leni', type: 'onFurniture', furniture: 'sofa' };
const BO = { subject: 'bo', type: 'rowOrColumn', axis: 'column', index: 4 };
const INES = {
  subject: 'ines',
  type: 'besideFurniture',
  furniture: 'meetingTable',
};
const THEO = { subject: 'theo', type: 'besideFurniture', furniture: 'desk' };
const POT = { subject: 'pot', type: 'rowOrColumn', axis: 'column', index: 2 };
const EXAMPLE = [COACH, LENI, BO, INES, THEO, POT];

const SOLUTION = {
  coach: [5, 1],
  leni: [6, 5],
  bo: [1, 4],
  ines: [3, 6],
  theo: [2, 3],
  pot: [4, 2],
};

const example = (
  clues: readonly object[] = EXAMPLE,
  severity: Severity = 'SEV-3',
  solution: Record<string, readonly number[]> = SOLUTION,
): Incident => {
  const result = parseIncident({
    ...structuredClone(lastCoffee),
    // In the guide's order: which of two equal steps comes first follows the cast
    cast: Object.keys(SOLUTION).map(id =>
      lastCoffee.cast.find(m => m.id === id),
    ),
    severity,
    solution,
    clues: clues.map(clue => ({ text: '.', ...clue })),
  });
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

const faultsOf = (clues: readonly object[], severity?: Severity) =>
  playability(example(clues, severity)).faults;

const mentions = (lines: readonly string[], part: string) =>
  assert.ok(
    lines.some(line => line.includes(part)),
    `"${part}" not in ${JSON.stringify(lines)}`,
  );

describe('playability', () => {
  it("passes the guide's worked example as a SEV-3", () => {
    const result = playability(example());
    assert.deepEqual(result.faults, []);
    assert.equal(result.severity, 'SEV-3');
    assert.equal(result.hardest, 'lastCells');
    assert.equal(result.opening, 4);
    assert.ok(result.open.length > 0 && result.open.every(n => n >= 1));
  });

  it('fails when the techniques of the severity do not finish it', () => {
    mentions(faultsOf(EXAMPLE, 'SEV-4'), 'solve: stuck');
    mentions(faultsOf(EXAMPLE, 'SEV-2'), 'rates SEV-3, the file says SEV-2');
  });

  it('fails a statement no placement rests on, though it narrows its person', () => {
    const idle = { subject: 'bo', type: 'notInRoom', room: 'P' };
    const { faults } = playability(example([...EXAMPLE, idle]));
    assert.equal(faults.length, 1);
    mentions(faults, 'clues[6]');
    mentions(faults, 'never used');
  });

  it('revisits the clues only on the first read of notes', () => {
    const incident = example();
    let reads = 0;
    const play = playability({
      ...incident,
      get clues() {
        reads++;
        return incident.clues;
      },
    });
    assert.deepEqual(play.faults, []);
    reads = 0;
    const notes = play.notes;
    assert.ok(reads > 0);
    reads = 0;
    assert.equal(play.notes, notes);
    assert.equal(reads, 0);
  });

  it('notes a statement the solve could do without', () => {
    // It places Bo at once, so the last cells of the back row are not needed
    const extra = { subject: 'bo', type: 'rowOrColumn', axis: 'row', index: 1 };
    const { notes } = playability(example([...EXAMPLE, extra]));
    mentions(notes, 'finishes without it');
  });

  it('fails when most of the cast can be placed from their own statement', () => {
    const rows = Object.entries({ coach: 5, bo: 1, ines: 3, pot: 4 }).map(
      ([subject, index]) => ({
        subject,
        type: 'rowOrColumn',
        axis: 'row',
        index,
      }),
    );
    const faults = faultsOf([...EXAMPLE, ...rows]);
    mentions(faults, 'can be placed from their own statement');
    mentions(faults, 'the first placement rests on 0 marking steps');
  });

  it('wants a person to place from one statement, up to SEV-4', () => {
    const nobody = 'foothold: no person can be placed';
    mentions(faultsOf(EXAMPLE, 'SEV-4'), nobody);
    assert.ok(!faultsOf(EXAMPLE).some(fault => fault.startsWith('foothold')));
  });

  it('counts one statement about a person as a foothold, not two, not an object', () => {
    const onFloor = (...clues: readonly object[]) => {
      const result = parseIncident({
        ...structuredClone(inc001),
        clues: clues.map(clue => ({ text: '.', ...clue })),
      });
      assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
      return footholdsOf(result.incident);
    };
    const line = (subject: string, axis: string, index: number) => ({
      subject,
      type: 'rowOrColumn',
      axis,
      index,
    });
    // The server room has one free cell
    const inServerRoom = { subject: 'bo', type: 'inRoom', room: 'S' };
    assert.deepEqual(onFloor(inServerRoom), ['bo']);
    assert.deepEqual(
      onFloor(line('bo', 'row', 5), line('bo', 'column', 1)),
      [],
    );
    // One cell for the pot: the other one in the fifth column is a seat
    const pot = {
      subject: 'pot',
      type: 'rowOrColumn',
      axis: 'column',
      index: 5,
    };
    assert.deepEqual(footholdsOf(example([pot])), []);
  });

  it('wants marks behind a later placement of a SEV-4', () => {
    const lines = Object.entries(SOLUTION).map(([subject, [index]]) => ({
      subject,
      type: 'rowOrColumn',
      axis: 'row',
      index,
    }));
    mentions(
      faultsOf([...EXAMPLE, ...lines], 'SEV-4'),
      'chain: no placement rests on more than 0 marking steps',
    );
  });

  it('counts two statements about one person as one place to start', () => {
    const column = {
      subject: 'ines',
      type: 'rowOrColumn',
      axis: 'column',
      index: 6,
    };
    mentions(faultsOf([BO, INES, column]), 'opening: 1 places');
  });

  it('counts the longest stretch with a single way on', () => {
    assert.equal(narrowRunOf([3, 2, 4]), 0);
    assert.equal(narrowRunOf([2, 1, 1, 2, 1]), 2);
    assert.equal(narrowRunOf([1, 1, 1]), 3);
  });

  it('fails three steps in a row with one way on, up to SEV-3', () => {
    const clues = [
      { subject: 'coach', type: 'besideFurniture', furniture: 'fridge' },
      { subject: 'leni', type: 'rowOrColumn', axis: 'column', index: 4 },
      { subject: 'bo', type: 'besideFurniture', furniture: 'sofa' },
      INES,
      { subject: 'theo', type: 'rowOrColumn', axis: 'row', index: 2 },
      { subject: 'pot', type: 'inRoom', room: 'K' },
    ];
    const incident = example(clues, 'SEV-3', {
      pot: [4, 2],
      coach: [6, 1],
      leni: [1, 4],
      bo: [5, 5],
      ines: [3, 6],
      theo: [2, 3],
    });
    const { open, faults } = playability(incident);
    assert.equal(narrowRunOf(open), 3);
    mentions(faults, 'dead stretch: 3 steps');
  });

  it('fails when two statements put target and culprit in one room', () => {
    const pot = { subject: 'pot', type: 'inRoom', room: 'K' };
    mentions(faultsOf([...EXAMPLE, pot]), 'culprit: their own statement');
    assert.ok(!faultsOf(EXAMPLE).some(fault => fault.startsWith('culprit')));
  });

  it('fails an "alone" that a player may read without the coffee pot', () => {
    const alone = { subject: 'theo', type: 'alone', room: null };
    const loose = playability(example([BO, alone])).faults;
    mentions(loose, 'alone: a player');
  });

  it('fails when one statement alone opens the solve', () => {
    mentions(faultsOf([BO, INES]), 'opening: 1 places');
  });

  it('reads the shipped Day One: it needs more than its techniques', () => {
    const result = parseIncident(inc000);
    assert.ok(result.ok);
    mentions(playability(result.incident).faults, 'solve: stuck');
  });
});

describe('two people who narrow each other', () => {
  it('does not credit a statement about the narrowed person', () => {
    // Bo's cells are narrowed by where Ines can be; that he was not in the
    // lounge rules out other cells, which no mark or placement rests on
    const pair = {
      subject: 'bo',
      type: 'relativePosition',
      other: 'ines',
      direction: 'above',
    };
    const idle = { subject: 'bo', type: 'notInRoom', room: 'L' };
    const incident = example([pair, INES, idle]);
    const step = stepsFor(incident, markingStart(), 'pairRelation').find(
      ({ marks }) => marks.kind === 'narrow' && marks.member === 'bo',
    );
    assert.ok(step?.because.kind === 'pair');
    assert.deepEqual(step.because.partner.clues, [1]);
    assert.deepEqual(step.because.partner.cells, [
      [2, 6],
      [3, 6],
    ]);
    const [support] = supportsOf(incident, [step]);
    assert.deepEqual([...support!.clues].sort(), [0, 1]);
  });
});

describe('what a step rests on', () => {
  it('leaves out what a mark would allow anyway', () => {
    // Walter's third office chair, 4,3, shares a row with the crossed 4,6
    const chairs = [
      { subject: 'boss', type: 'onFurniture', furniture: 'officeChair' },
      { subject: 'yoghurt', type: 'byWindow' },
    ];
    const result = parseIncident({
      ...structuredClone(inc001),
      clues: chairs.map(clue => ({ text: '.', ...clue })),
    });
    assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
    const { incident } = result;
    const step = stepsFor(incident, markingStart(), 'seenByAll').find(
      ({ because }) => because.kind === 'person' && because.member === 'boss',
    );
    assert.ok(!step || supportsOf(incident, [step])[0]!.steps.size === 0);
  });

  it("traces Bo's placement back through the marks it needs", () => {
    const incident = example();
    const { steps } = solveByMarking(incident);
    const supports = supportsOf(incident, steps);
    const first = steps.findIndex(({ marks }) => marks.kind === 'place');
    const trace = traceBack(supports, [first]);
    const names = [...trace.clues].map(i => incident.clues[i]!.subject).sort();
    for (const needed of ['bo', 'ines', 'pot'])
      assert.ok(names.includes(needed as never), names.join());
  });

  it('never credits a fact forgotten since', () => {
    let facts = 0;
    for (const file of [...INCIDENT_FILES, ...DRAFT_FILES]) {
      const result = parseIncident(file);
      assert.ok(result.ok);
      const { steps } = solveByMarking(result.incident);
      supportsOf(result.incident, steps).forEach((support, i) =>
        support.steps.forEach(j => {
          if (steps[j]!.marks.kind !== 'narrow') return;
          facts++;
          for (const { marks } of steps.slice(j, i))
            assert.equal(marks.kind, 'narrow', result.incident.id);
        }),
      );
    }
    assert.ok(facts > 0);
  });

  it('only ever points back', () => {
    const incident = example();
    const { steps } = solveByMarking(incident);
    supportsOf(incident, steps).forEach((support, i) =>
      support.steps.forEach(step => assert.ok(step < i)),
    );
  });
});
