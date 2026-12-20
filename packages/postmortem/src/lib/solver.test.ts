import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import type { Position } from './board';
import type { Step } from './engine';
import { type CastId, type Incident, parseIncident } from './incident';
import { samePosition } from './rules';
import { type State, nextStep, solveFrom } from './solver';

type File = typeof inc000;

const incident = (change: (file: File) => void = () => {}): Incident => {
  const file = structuredClone(inc000);
  change(file);
  const result = parseIncident(file);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

const id = (name: string) => name as CastId;

const placements = (record: Record<string, Position>) =>
  new Map(Object.entries(record).map(([name, at]) => [id(name), at]));

/** A step is sound when it agrees with the stored solution */
const assertSound = (incident: Incident, steps: readonly Step[]) => {
  for (const step of steps) {
    const { deduction } = step;
    if (deduction.kind === 'place')
      assert.deepEqual(
        deduction.position,
        incident.solution.get(deduction.member),
        JSON.stringify(step),
      );
    else
      for (const [member, at] of incident.solution)
        if (deduction.member === null || deduction.member === member)
          assert.ok(
            !deduction.cells.some(cell => samePosition(cell, at)),
            `${JSON.stringify(step)} rules out ${member}'s own cell`,
          );
  }
};

const state = (
  candidates: Record<string, Position[]>,
  placed: Record<string, Position> = {},
): State => ({
  candidates: new Map(
    Object.entries(candidates).map(([name, cells]) => [id(name), cells]),
  ),
  placed: placements(placed),
});

describe('the step solver', () => {
  it('solves INC-000 with sound steps and the onboarding techniques', () => {
    const inc = incident();
    const { steps, solved } = solveFrom(inc, new Map());
    assert.equal(solved, true);
    assertSound(inc, steps);
    assert.deepEqual([...new Set(steps.map(step => step.technique))].sort(), [
      'blockedCells',
      'directClue',
      'lastCell',
    ]);
  });

  it('starts from the board and leaves its taken rows and columns to the board', () => {
    const inc = incident();
    const { steps, solved } = solveFrom(inc, placements({ jo: [4, 1] }));
    assert.equal(solved, true);
    assertSound(inc, steps);
    assert.ok(
      !steps.some(
        step =>
          step.technique === 'blockedCells' &&
          step.cells.some(([row, column]) => row === 4 || column === 1),
      ),
    );
  });

  it('never X-es the cell a person stands on', () => {
    const inc = incident();
    const { steps } = solveFrom(inc, new Map());
    for (const step of steps)
      if (step.deduction.kind === 'exclude' && step.deduction.member === null)
        for (const at of inc.solution.values())
          assert.ok(!step.deduction.cells.some(c => samePosition(c, at)));
  });

  it('gives up when the techniques run out', () => {
    const loose = incident(file => {
      file.clues = [file.clues[0]!];
    });
    assert.equal(solveFrom(loose, new Map()).solved, false);
  });

  it('finds a locked pair of rows', () => {
    const step = nextStep(
      incident(),
      state({
        it: [
          [1, 4],
          [2, 3],
        ],
        laptop: [
          [1, 2],
          [2, 1],
        ],
        jo: [
          [2, 2],
          [3, 3],
          [4, 1],
        ],
        intern: [
          [3, 2],
          [4, 3],
        ],
      }),
      ['lockedPair'],
    );
    assert.deepEqual(step?.deduction, {
      kind: 'exclude',
      member: 'jo',
      cells: [[2, 2]],
    });
  });

  it('rules out a cell whose assumption runs into a contradiction', () => {
    const step = nextStep(
      incident(file => {
        file.clues = [file.clues[1]!];
      }),
      state({
        it: [[2, 3]],
        intern: [
          [3, 2],
          [4, 1],
        ],
        jo: [[3, 2]],
        laptop: [[1, 4]],
      }),
      ['whatIf'],
    );
    assert.deepEqual(step?.deduction, {
      kind: 'exclude',
      member: 'intern',
      cells: [[3, 2]],
    });
  });
});
