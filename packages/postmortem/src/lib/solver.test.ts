import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import type { Step } from './engine';
import { countSolutions, hint, stepAction } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type CastId, type Incident, parseIncident } from './incident';
import { act, emptyBoard } from './play';
import { clueStatus, samePosition } from './rules';
import { type State, solveFrom, stepsOf } from './solver';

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
  limits: { hardest: 'whatIf', tier: 3 },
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
    const [step] = stepsOf(
      'lockedPair',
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
    );
    assert.deepEqual(step?.deduction, {
      kind: 'exclude',
      member: 'jo',
      cells: [[2, 2]],
    });
  });

  it('rules out a cell whose assumption runs into a contradiction', () => {
    const [step] = stepsOf(
      'whatIf',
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
    );
    assert.deepEqual(step?.deduction, {
      kind: 'exclude',
      member: 'intern',
      cells: [[3, 2]],
    });
  });

  it('stays sound on random unique puzzles, and its hints reach the solution', () => {
    const base = incident();
    const ids = ['it', 'intern', 'jo', 'laptop'];
    const rooms = ['K', 'I', 'R'];
    const all: object[] = ids.flatMap(subject => [
      ...rooms.flatMap(room => [
        { subject, type: 'inRoom', room },
        { subject, type: 'notInRoom', room },
        { subject, type: 'alone', room },
        ...[0, 1, 2, 3].map(count => ({
          subject,
          type: 'roomCount',
          room,
          count,
        })),
      ]),
      { subject, type: 'byWindow' },
      { subject, type: 'alone', room: null },
      ...[1, 2, 3, 4].flatMap(index => [
        { subject, type: 'rowOrColumn', axis: 'row', index },
        { subject, type: 'rowOrColumn', axis: 'column', index },
      ]),
      ...['chair', 'sofa', 'desk', 'plant', 'fridge'].flatMap(furniture => [
        { subject, type: 'besideFurniture', furniture },
        { subject, type: 'notBesideFurniture', furniture },
      ]),
      ...ids
        .filter(other => other !== subject)
        .flatMap(other => [
          ...[
            'sameRoomAs',
            'differentRoomFrom',
            'besidePerson',
            'aloneWith',
          ].map(type => ({ subject, type, other })),
          ...['above', 'below', 'left', 'right'].map(direction => ({
            subject,
            type: 'relativePosition',
            other,
            direction,
          })),
        ]),
    ]);
    const truths = all
      .map(clue => ({ ...clue, text: '.' }))
      .filter(clue => {
        const result = parseIncident({
          ...structuredClone(inc000),
          clues: [clue],
        });
        return (
          result.ok &&
          clueStatus(base, result.incident.clues[0]!, base.solution) === 'holds'
        );
      });
    let seed = 7;
    const random = () =>
      (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    let checked = 0;
    for (let n = 0; n < 300; n++) {
      const clues = Array.from(
        { length: 1 + Math.floor(random() * 5) },
        () => truths[Math.floor(random() * truths.length)],
      );
      const inc = incident(file => {
        file.clues = clues as File['clues'];
      });
      if (countSolutions(inc) !== 1) continue;
      checked++;
      const record = solveFrom(inc, new Map());
      assert.equal(record.solved, true, JSON.stringify(clues));
      assertSound(inc, record.steps);
      let board = emptyBoard();
      for (let i = 0; i < 40; i++) {
        const next = hint({ incident: inc, board });
        if (next.kind === 'file') break;
        assert.equal(next.kind, 'step', JSON.stringify(clues));
        if (next.kind === 'step') board = act(board, stepAction(next.step));
      }
      assert.equal(
        board.placements.size,
        inc.cast.length,
        JSON.stringify(clues),
      );
    }
    assert.ok(checked > 20, `only ${checked} unique puzzles`);
  });
});
