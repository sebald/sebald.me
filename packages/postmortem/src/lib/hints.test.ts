import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import type { Position } from './board';
import { type Step, accuse, explain, hint, stepAction } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type CastId, parseIncident } from './incident';
import { type BoardState, act, emptyBoard } from './play';
import { allCells } from './rules';

const incident = (() => {
  const result = parseIncident(inc000);
  assert.ok(result.ok);
  return result.incident;
})();

const id = (name: string) => name as CastId;

const board = (
  placements: Record<string, Position>,
  crossed: Position[] = [],
): BoardState => ({
  ...emptyBoard(),
  crossed,
  placements: new Map(
    Object.entries(placements).map(([name, at]) => [id(name), at]),
  ),
});

const solution = Object.fromEntries(incident.solution);

describe('accuse', () => {
  const verdict = (placements: Record<string, Position>, suspect: string) =>
    accuse({ incident, board: board(placements), suspect: id(suspect) });

  it('waits until everyone is placed', () => {
    assert.deepEqual(verdict({ jo: [4, 1] }, 'it'), { kind: 'incomplete' });
  });

  it('resolves the right board and culprit', () => {
    assert.deepEqual(verdict(solution, 'it'), { kind: 'resolved' });
  });

  it('sends back a board that breaks a statement, quoting it', () => {
    assert.deepEqual(
      verdict({ laptop: [1, 2], it: [2, 3], intern: [3, 4], jo: [4, 1] }, 'it'),
      { kind: 'rejected', because: { kind: 'clue', clue: 3 } },
    );
  });

  it('sends back a suspect who was not alone with the target', () => {
    assert.deepEqual(verdict(solution, 'jo'), {
      kind: 'rejected',
      because: { kind: 'culprit', suspect: 'jo' },
    });
  });
});

describe('hint', () => {
  it('says first which statement the board breaks', () => {
    assert.deepEqual(hint({ incident, board: board({ it: [3, 3] }) }), {
      kind: 'wrong',
      clue: 0,
    });
  });

  it('points at the room of a wrong placement that breaks no statement', () => {
    const result = hint({ incident, board: board({ intern: [4, 3] }) });
    assert.equal(result.kind, 'misplaced');
    assert.ok(
      result.kind === 'misplaced' &&
        result.cells.some(([row, column]) => row === 4 && column === 3),
    );
  });

  it('points to the postmortem on a full, correct board', () => {
    assert.deepEqual(hint({ incident, board: board(solution) }), {
      kind: 'file',
    });
  });

  it('leads from an empty board to the solution, one changing step at a time', () => {
    let state = emptyBoard();
    for (let n = 0; n < 20; n++) {
      const next = hint({ incident, board: state });
      if (next.kind === 'file') break;
      assert.equal(next.kind, 'step');
      if (next.kind !== 'step') return;
      const after = act(state, stepAction(next.step));
      assert.notDeepEqual(after, state, 'a hint always changes the board');
      assert.ok(explain(incident, next.step).length > 0);
      state = after;
    }
    assert.deepEqual(
      Object.fromEntries(state.placements),
      Object.fromEntries(Object.entries(solution)),
    );
  });

  it('names the statement that led to a placement', () => {
    const next = hint({ incident, board: emptyBoard() });
    assert.equal(next.kind, 'step');
    assert.ok(next.kind === 'step' && next.step.clue !== null);
  });

  it('points at the room of an X on someone’s cell before any step', () => {
    const result = hint({ incident, board: board({}, [[4, 1]]) });
    assert.equal(result.kind, 'wrongNote');
    assert.ok(
      result.kind === 'wrongNote' &&
        result.cells.some(([row, column]) => row === 4 && column === 1),
    );
  });

  it('never places someone on a crossed cell', () => {
    const crossed: Position[] = [[4, 2]];
    let state = board({}, crossed);
    for (let n = 0; n < 20; n++) {
      const next = hint({ incident, board: state });
      if (next.kind !== 'step') break;
      const { deduction } = next.step;
      assert.ok(
        !(
          deduction.kind === 'place' &&
          crossed.some(
            ([row, column]) =>
              row === deduction.position[0] && column === deduction.position[1],
          )
        ),
      );
      state = act(state, stepAction(next.step));
    }
  });
});

const steps = (start: BoardState) => {
  const found: Step[] = [];
  let state = start;
  for (let n = 0; n < 30; n++) {
    const next = hint({ incident, board: state });
    if (next.kind !== 'step') break;
    found.push(next.step);
    state = act(state, stepAction(next.step));
  }
  return found;
};

const holds = (cells: readonly Position[], [row, column]: Position) =>
  cells.some(cell => cell[0] === row && cell[1] === column);

describe('hint, ruling out cells for one person', () => {
  it('writes that person’s maybes on the cells still open to them', () => {
    const narrows = steps(emptyBoard()).filter(
      step => step.deduction.kind === 'narrow',
    );
    assert.ok(narrows.length > 0);
    for (const step of narrows) {
      assert.ok(step.deduction.kind === 'narrow');
      const { member, cells } = step.deduction;
      assert.ok(holds(cells, incident.solution.get(member)!));
      assert.ok(step.cells.every(cell => !holds(cells, cell)));
    }
  });

  it('never marks a crossed cell', () => {
    const crossed: Position[] = [
      [1, 1],
      [2, 2],
    ];
    for (const { deduction } of steps(board({}, crossed)))
      if (deduction.kind === 'narrow')
        assert.ok(crossed.every(cell => !holds(deduction.cells, cell)));
  });

  it('only drops marks a player already made', () => {
    const first = steps(emptyBoard()).find(
      step => step.deduction.kind === 'narrow',
    );
    assert.ok(first && first.deduction.kind === 'narrow');
    const { member } = first.deduction;
    let state: BoardState = {
      ...emptyBoard(),
      marks: new Map([[member, allCells(incident.board)]]),
    };
    let narrowed = 0;
    for (let n = 0; n < 30; n++) {
      const next = hint({ incident, board: state });
      if (next.kind !== 'step') break;
      const { deduction } = next.step;
      if (deduction.kind === 'narrow' && deduction.member === member) {
        const before = state.marks.get(member)!;
        assert.ok(deduction.cells.every(cell => holds(before, cell)));
        assert.ok(deduction.cells.length < before.length);
        narrowed++;
      }
      state = act(state, stepAction(next.step));
    }
    assert.ok(narrowed > 0);
  });
});

describe('explain', () => {
  it('quotes every statement a step used but the one the nudge shows', () => {
    for (const draft of drafts)
      for (const { step } of played(draft, emptyBoard()).made) {
        if (step.because?.kind !== 'person') continue;
        const sentence = explain(draft, step);
        for (const clue of step.because.clues)
          assert.equal(
            sentence.includes(draft.clues[clue]!.text),
            clue !== step.clue,
          );
      }
  });

  it('names cells by the floor plan’s row and column names', () => {
    const sentence = explain(incident, {
      technique: 'whatIf',
      clue: null,
      cells: [[1, 2]],
      deduction: { kind: 'exclude', member: id('laptop'), cells: [[1, 2]] },
    });
    assert.match(sentence, /were in the window row, in the second column,/);
    assert.match(sentence, /the laptop/i);
  });
});

const drafts = DRAFT_FILES.map(file => {
  const result = parseIncident(file);
  assert.ok(result.ok);
  return result.incident;
});

/** Plays the ghost's steps to the end */
const played = (of: typeof incident, from: BoardState) => {
  const made: { step: Step; before: BoardState }[] = [];
  let state = from;
  for (let n = 0; n < 60; n++) {
    const next = hint({ incident: of, board: state });
    if (next.kind !== 'step') return { made, end: next.kind };
    made.push({ step: next.step, before: state });
    const after = act(state, stepAction(next.step));
    assert.notDeepEqual(after, state, 'a hint always changes the board');
    state = after;
  }
  return { made, end: 'endless' };
};

describe('hint, on an incident solved by marking', () => {
  for (const draft of drafts)
    it(`${draft.id}: every step to the end can be seen on the board`, () => {
      const { made, end } = played(draft, emptyBoard());
      assert.equal(end, 'file');
      for (const { step } of made) {
        assert.ok(step.because, 'comes from the marking solver');
        assert.ok(step.cells.length > 0);
        const sentence = explain(draft, step);
        assert.doesNotMatch(sentence, /undefined|\s\s| \./);
        assert.match(sentence, /\.$/);
      }
    });

  it('goes on from the player’s own X marks instead of repeating them', () => {
    const draft = drafts[0]!;
    const first = hint({ incident: draft, board: emptyBoard() });
    assert.ok(first.kind === 'step' && first.step.deduction.kind === 'exclude');
    const { cells } = first.step.deduction;
    const next = hint({
      incident: draft,
      board: { ...emptyBoard(), crossed: cells },
    });
    assert.ok(next.kind === 'step');
    assert.notDeepEqual(next.step, first.step);
  });

  it('is not led astray by marks that leave out the right cell', () => {
    for (const draft of drafts) {
      const wrong = new Map(
        draft.cast.map(({ id: member }) => [
          member,
          [[...draft.solution].find(([other]) => other !== member)![1]],
        ]),
      );
      const { made, end } = played(draft, { ...emptyBoard(), marks: wrong });
      assert.equal(end, 'file', draft.id);
      for (const { step } of made)
        if (step.deduction.kind === 'place')
          assert.deepEqual(
            step.deduction.position,
            draft.solution.get(step.deduction.member),
          );
    }
  });
});

const shipped = INCIDENT_FILES.map(file => {
  const result = parseIncident(file);
  assert.ok(result.ok);
  return result.incident;
});

describe('hint, whatever the player noted', () => {
  // Guesses on and off an X, for everyone still to be placed
  const guesses = (of: typeof incident, state: BoardState, turn: number) => {
    const cells = allCells(of.board);
    return new Map(
      of.cast
        .filter(({ id: member }) => !state.placements.has(member))
        .map(({ id: member }, i) => [
          member,
          cells.filter((_, n) => (n * 7 + i * 5 + turn * 3) % 4 === 0),
        ]),
    );
  };

  for (const of of [...drafts, ...shipped])
    it(`${of.id}: only ever writes marks that hold, off the X marks`, () => {
      played(of, emptyBoard()).made.forEach(({ before }, turn) => {
        const marks = guesses(of, before, turn);
        const next = hint({ incident: of, board: { ...before, marks } });
        assert.ok(next.kind === 'step');
        const { deduction } = next.step;
        if (deduction.kind !== 'narrow') return;
        assert.ok(
          holds(deduction.cells, of.solution.get(deduction.member)!),
          'keeps the right cell',
        );
        assert.ok(deduction.cells.every(cell => !holds(before.crossed, cell)));
      });
    });

  it('explains every step in whole sentences on the shipped floor plans too', () => {
    for (const of of shipped)
      for (const { step } of played(of, emptyBoard()).made)
        assert.doesNotMatch(
          explain(of, step),
          /undefined|needs? (in|by) |(in|by) (in|by) |,\s*\.|\s\s/,
        );
  });
});
