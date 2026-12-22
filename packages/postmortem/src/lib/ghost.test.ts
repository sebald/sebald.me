import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DRAFT_FILES } from '../incidents/drafts';
import type { Position } from './board';
import { hint } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { hintKey, viewHint } from './ghost';
import { type CastId, CastIdSchema, parseIncident } from './incident';
import { type Action, act, emptyBoard } from './play';
import { clueCells } from './press';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident = parsed.incident;

const id = (name: string): CastId => CastIdSchema.parse(name);
const at = (row: number, column: number): Position => [row, column];
const board = (...actions: Action[]) => actions.reduce(act, emptyBoard());
const place = (member: string, position: Position): Action => ({
  kind: 'place',
  member: id(member),
  position,
});

describe('viewHint', () => {
  it('gives a step from the empty board: a nudge, the reasoning, the move', () => {
    const view = viewHint(incident, hint({ incident, board: emptyBoard() }));
    assert.ok(view.nudge.length > 0);
    assert.ok(view.explanation.length > 0);
    assert.ok(view.lit.length > 0);
    assert.ok(view.action);
  });

  it('names the statement a wrong board breaks, and makes no move', () => {
    const wrong = board(place('jo', at(3, 1)));
    const view = viewHint(incident, hint({ incident, board: wrong }));
    assert.equal(
      view.nudge,
      'Something on the board does not fit Jo’s statement.',
    );
    assert.equal(view.explanation, 'It says: “Jo was sitting on the sofa.”');
    assert.deepEqual(view.lit, [[4, 1]]);
    assert.equal(view.action, null);
  });

  it('points to a wrong X without clearing it', () => {
    const crossed = board({ kind: 'cross', position: at(4, 1) });
    const view = viewHint(incident, hint({ incident, board: crossed }));
    assert.equal(view.nudge, 'One of your X marks is wrong.');
    assert.equal(view.action, null);
  });

  it('sends a full, correct board on to the culprit', () => {
    const solved = board(
      ...[...incident.solution].map(([member, position]) =>
        place(member, position),
      ),
    );
    const view = viewHint(incident, hint({ incident, board: solved }));
    assert.equal(view.nudge, 'Everything fits. Now name the culprit.');
    assert.match(view.explanation, /alone with the laptop\.$/);
  });
});

describe('the cells of a hint', () => {
  /** Every hint from an empty board to a solved one, doing what each says */
  const hintsOf = (file: unknown) => {
    const { incident } = parseIncident(file) as Extract<
      ReturnType<typeof parseIncident>,
      { ok: true }
    >;
    const seen = [];
    let state = emptyBoard();
    for (let i = 0; i < 200; i++) {
      const found = hint({ incident, board: state });
      if (found.kind !== 'step') break;
      const view = viewHint(incident, found);
      seen.push({ incident, step: found.step, view });
      state = act(state, view.action!);
    }
    return seen;
  };
  const all = [inc000, ...DRAFT_FILES].flatMap(hintsOf);

  it('light up what the reasoning is about once it is explained', () => {
    const steps = all.filter(({ step }) => step.because);
    assert.ok(steps.length > 0);
    for (const { step, view } of steps)
      assert.deepEqual(view.explained, step.cells);
  });

  it('light up what the statement is about with the nudge', () => {
    const moved = all.filter(({ step, view, incident }) => {
      if (step.clue === null) return false;
      const named = clueCells(incident, incident.clues[step.clue]!);
      if (named.length === 0) return false;
      assert.deepEqual(view.lit, named);
      return JSON.stringify(view.lit) !== JSON.stringify(view.explained);
    });
    assert.ok(moved.length > 0);
  });
});

describe('hintKey', () => {
  const keyOf = (...actions: Action[]) => {
    const state = board(...actions);
    return hintKey(state, viewHint(incident, hint({ incident, board: state })));
  };

  it('is the same after a tick, and in whatever order people were placed', () => {
    assert.equal(keyOf({ kind: 'tick', clue: 0 }), keyOf());
    const it_ = place('it', at(2, 3));
    const jo = place('jo', at(4, 1));
    assert.equal(keyOf(it_, jo), keyOf(jo, it_));
  });

  it('is the same after an X on a cell the hint would have crossed', () => {
    const other = parseIncident(DRAFT_FILES[0]);
    assert.ok(other.ok);
    const found = hint({ incident: other.incident, board: emptyBoard() });
    assert.ok(found.kind === 'step' && found.step.deduction.kind === 'exclude');
    const [position, ...rest] = found.step.deduction.cells;
    assert.ok(position && rest.length > 0);
    const crossed = board({ kind: 'cross', position });
    const again = hint({ incident: other.incident, board: crossed });
    assert.equal(
      hintKey(crossed, viewHint(other.incident, again)),
      hintKey(emptyBoard(), viewHint(other.incident, found)),
    );
  });

  it('is another one once someone moved, though it names the same statement', () => {
    const wrong = (position: Position) => place('jo', position);
    assert.notEqual(keyOf(wrong(at(3, 1))), keyOf(wrong(at(3, 2))));
  });
});
