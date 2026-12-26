import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import lastCoffee from '../incidents/inc-006.json' with { type: 'json' };
import type { Position } from './board';
import { countSolutions } from './engine';
import oneFits from './fixtures/one-fits.json' with { type: 'json' };
import { type CastId, type Incident, parseIncident } from './incident';
import {
  type MarkingState,
  type MarkingStep,
  applyMarks,
  cellsFor,
  markingStart,
  openSteps,
  solveByMarking,
  stepsFor,
} from './marking';
import { heldAtOnce } from './playable';
import { samePosition } from './rules';

const id = (name: string) => name as CastId;

const parse = (file: unknown): Incident => {
  const result = parseIncident(file);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

/** The Last Coffee's floor plan and cast with other statements */
const on005 = (
  clues: readonly object[],
  solution: Record<string, Position> = lastCoffee.solution as never,
): Incident =>
  parse({
    ...structuredClone(lastCoffee),
    solution,
    clues: clues.map(clue => ({ text: '.', ...clue })),
  });

/** The worked example of docs/postmortem/puzzle-design.md */
const EXAMPLE_SOLUTION: Record<string, Position> = {
  coach: [5, 1],
  leni: [6, 5],
  bo: [1, 4],
  ines: [3, 6],
  theo: [2, 3],
  pot: [4, 2],
};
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
const example = on005([COACH, LENI, BO, INES, THEO, POT], EXAMPLE_SOLUTION);

const sorted = (cells: readonly Position[]) =>
  cells.map(cell => cell.join()).sort();

const crossed = (step: MarkingStep | undefined) => {
  assert.ok(step?.marks.kind === 'cross', JSON.stringify(step));
  return sorted(step.marks.cells);
};

const about = (steps: readonly MarkingStep[], member: string) =>
  steps.find(
    ({ because }) => because.kind === 'person' && because.member === id(member),
  );

const withPlaced = (
  incident: Incident,
  placed: Record<string, Position>,
): MarkingState => {
  let state = markingStart();
  for (const [member, position] of Object.entries(placed))
    state = applyMarks(state, { kind: 'place', member: id(member), position });
  return state;
};

const assertSound = (incident: Incident, steps: readonly MarkingStep[]) => {
  for (const step of steps) {
    const { marks } = step;
    const message = `${incident.id}: ${JSON.stringify(step)}`;
    if (marks.kind === 'place')
      assert.deepEqual(
        marks.position,
        incident.solution.get(marks.member),
        message,
      );
    else if (marks.kind === 'cross')
      for (const at of incident.solution.values())
        assert.ok(!marks.cells.some(cell => samePosition(cell, at)), message);
    else
      assert.ok(
        marks.cells.some(cell =>
          samePosition(cell, incident.solution.get(marks.member)!),
        ),
        message,
      );
  }
};

describe('the marking solver', () => {
  it('solves the worked example with the first five techniques alone', () => {
    assert.equal(countSolutions(example), 1);
    const { steps, solved } = solveByMarking(example, 'lastCells');
    assert.ok(solved);
    assertSound(example, steps);
    const first = steps.findIndex(step => step.marks.kind === 'place');
    assert.ok(first >= 2);
    assert.deepEqual(steps[first]!.marks, {
      kind: 'place',
      member: 'bo',
      position: [1, 4],
    });
    assert.ok(!solveByMarking(example, 'seenByAll').solved);
  });

  it('stops, unsolved, when nothing more can be seen', () => {
    const { solved, steps } = solveByMarking(on005([BO], EXAMPLE_SOLUTION));
    assert.ok(!solved);
    assert.ok(!steps.some(step => step.marks.kind === 'place'));
  });

  it('gives up on a step that takes more facts than it may hold', () => {
    const file = new URL('../incidents/inc-007.json', import.meta.url);
    const oneFact = parse(JSON.parse(readFileSync(file, 'utf8')));
    const holding = (facts: number) =>
      solveByMarking(oneFact, 'groupLock', Infinity, facts);
    assert.ok(holding(1).solved);
    assert.ok(!holding(0).solved);
    assert.equal(heldAtOnce(holding(0).steps), 0);
  });

  it('only takes steps that agree with the solution, on every shipped incident', () => {
    const folder = new URL('../incidents/', import.meta.url);
    const files = readdirSync(folder).filter(name =>
      /^inc-\d+\.json$/.test(name),
    );
    assert.ok(files.length >= 11);
    for (const name of files) {
      const incident = parse(
        JSON.parse(readFileSync(new URL(name, folder), 'utf8')),
      );
      assertSound(incident, solveByMarking(incident).steps);
    }
  });
});

describe('the marking techniques', () => {
  it('line lock: a person who can only be in one line takes it', () => {
    const steps = stepsFor(example, markingStart(), 'lineLock');
    const step = about(steps, 'ines');
    assert.deepEqual(crossed(step), ['1,6', '4,6', '5,6']);
    assert.equal(step!.move, 'lineLock');
    assert.deepEqual(step!.because, {
      kind: 'person',
      member: 'ines',
      clues: [3],
      culpritRule: false,
      cells: [
        [2, 6],
        [3, 6],
      ],
    });
  });

  it('seen by all: a cell in line with every place a person can be', () => {
    const steps = stepsFor(example, markingStart(), 'seenByAll');
    assert.deepEqual(crossed(about(steps, 'coach')), ['5,2']);
    assert.deepEqual(crossed(about(steps, 'leni')), ['4,5', '6,3']);
  });

  it("line's last cells: someone is there, so the crossing line is taken", () => {
    const state = applyMarks(markingStart(), {
      kind: 'cross',
      cells: [
        [1, 2],
        [1, 6],
      ],
    });
    const step = stepsFor(example, state, 'lastCells').find(
      ({ because }) =>
        because.kind === 'line' &&
        because.axis === 'row' &&
        because.index === 1,
    );
    assert.deepEqual(crossed(step), ['2,4', '3,4', '4,4', '6,4']);
  });

  it('an empty room is crossed for everyone', () => {
    const incident = on005(
      [{ subject: 'bo', type: 'roomCount', room: 'P', count: 0 }],
      EXAMPLE_SOLUTION,
    );
    const [step] = stepsFor(incident, markingStart(), 'read');
    assert.deepEqual(crossed(step), ['4,6', '5,6']);
  });

  it('a relation counts once the other person is placed, not before', () => {
    const incident = on005(
      [
        {
          subject: 'theo',
          type: 'relativePosition',
          other: 'ines',
          direction: 'left',
        },
      ],
      EXAMPLE_SOLUTION,
    );
    const before = cellsFor(incident, markingStart(), id('theo'), 'relation');
    assert.deepEqual(before.clues, []);
    const state = withPlaced(incident, { ines: [3, 5] });
    const read = cellsFor(incident, state, id('theo'), 'relation');
    assert.deepEqual(read.clues, [0]);
    assert.ok(read.cells.every(([, column]) => column === 4));
    assert.ok(
      cellsFor(incident, state, id('theo'), 'lastCells').cells.some(
        ([, column]) => column !== 4,
      ),
    );
  });

  it('a room with everyone it may hold is crossed for the rest', () => {
    const scene = withPlaced(example, { pot: [1, 2], coach: [2, 1] });
    const closed = stepsFor(example, scene, 'relation').find(
      ({ because }) => because.kind === 'room',
    );
    assert.deepEqual(crossed(closed), ['3,4']);
    assert.deepEqual(closed!.because, { kind: 'room', room: 'O', clue: null });

    const alone = on005(
      [{ subject: 'bo', type: 'alone', room: null }],
      EXAMPLE_SOLUTION,
    );
    const step = stepsFor(
      alone,
      withPlaced(alone, { bo: [1, 4] }),
      'relation',
    ).find(({ because }) => because.kind === 'room');
    assert.deepEqual(step!.because, { kind: 'room', room: 'O', clue: 0 });
    assert.ok(crossed(step).includes('2,1'));
  });

  it('someone was with the target: the only one who still fits in that room', () => {
    const incident = parse(oneFits);
    const { steps, solved } = solveByMarking(incident, 'company');
    assert.ok(!solveByMarking(incident, 'relation').solved);
    assert.ok(solved);
    assertSound(incident, steps);
    const step = steps.find(({ technique }) => technique === 'company');
    assert.ok(step?.because.kind === 'company');
    assert.equal(step.because.member, 'jo');
    assert.equal(step.because.room, 'L');
  });

  it('nobody is named while another suspect fits, the room is open or someone is there', () => {
    const named = (clues: readonly object[], placed = {}) => {
      const incident = parse({ ...oneFits, clues });
      return stepsFor(incident, withPlaced(incident, placed), 'company');
    };
    const [jo, sam, walter, laptop] = oneFits.clues;
    const all = [jo!, sam!, walter!, laptop!];
    assert.ok(named(all).length > 0);
    assert.deepEqual(named([jo!, sam!, laptop!]), []);
    assert.deepEqual(named([jo!, sam!, walter!]), []);
    assert.deepEqual(named(all, { jo: [2, 2] }), []);
  });

  it('who was with the target is no fact to hold where a severity holds none', () => {
    const incident = parse(oneFits);
    const { steps } = solveByMarking(incident, 'company');
    assert.ok(steps.every(({ marks }) => marks.kind !== 'narrow'));
  });

  it('two unplaced people narrow each other, on person marks only', () => {
    const incident = on005(
      [
        {
          subject: 'theo',
          type: 'relativePosition',
          other: 'ines',
          direction: 'right',
        },
      ],
      EXAMPLE_SOLUTION,
    );
    const start = markingStart();
    assert.deepEqual(stepsFor(incident, start, 'relation'), []);
    const step = stepsFor(incident, start, 'pairRelation').find(
      ({ marks }) => marks.kind === 'narrow' && marks.member === id('ines'),
    );
    assert.ok(step?.marks.kind === 'narrow');
    assert.ok(step.marks.cells.every(([, column]) => column < 6));
  });

  it('group lock: two people who share two lines keep everyone else out', () => {
    const incident = on005([BO], EXAMPLE_SOLUTION);
    let state = markingStart();
    for (const member of ['leni', 'theo'])
      state = applyMarks(state, {
        kind: 'narrow',
        member: id(member),
        cells: [
          [1, 2],
          [1, 4],
          [2, 1],
          [2, 3],
        ],
      });
    const step = stepsFor(incident, state, 'groupLock').find(
      ({ because, marks }) =>
        because.kind === 'group' && marks.kind === 'cross',
    );
    assert.deepEqual(crossed(step), ['1,6', '2,2', '2,4', '2,6']);
  });

  it('what if: a cell that leaves someone no place is ruled out for that person', () => {
    const incident = on005([COACH, INES], EXAMPLE_SOLUTION);
    let state = markingStart();
    state = applyMarks(state, {
      kind: 'narrow',
      member: id('bo'),
      cells: [
        [2, 4],
        [2, 6],
      ],
    });
    state = applyMarks(state, {
      kind: 'narrow',
      member: id('theo'),
      cells: [
        [2, 1],
        [4, 4],
      ],
    });
    const step = stepsFor(incident, state, 'whatIf').find(
      ({ because }) =>
        because.kind === 'whatIf' &&
        because.member === id('theo') &&
        samePosition(because.cell, [2, 1]),
    );
    assert.deepEqual(step?.marks, {
      kind: 'narrow',
      member: 'theo',
      cells: [[4, 4]],
    });
  });
});

describe('open next steps', () => {
  it('counts what a player could do next, each mark once', () => {
    const start = markingStart();
    assert.equal(openSteps(example, start, 'lineLock'), 2);
    // Ines, the pot, the Coach and Leni; Theo's cells share a line only later
    assert.equal(openSteps(example, start, 'lastCells'), 4);
  });
});
