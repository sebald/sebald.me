import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import { type Step, hint, stepAction } from './engine';
import { emptiedIn, pictureText } from './hint-text';
import { type Incident, parseIncident } from './incident';
import { sheetOf } from './marking';
import { type BoardState, act, emptyBoard } from './play';
import { samePosition } from './rules';
import { type ShownHint, showHint } from './shown-hint';

const incidents = [...INCIDENT_FILES, ...DRAFT_FILES].map(file => {
  const result = parseIncident(file);
  assert.ok(result.ok);
  return result.incident;
});

const all = incidents.flatMap(incident => {
  const turns: { incident: Incident; view: ShownHint; step: Step }[] = [];
  let board: BoardState = emptyBoard();
  for (;;) {
    const found = hint({ incident, board });
    if (found.kind !== 'step') return turns;
    const { step } = found;
    turns.push({ incident, view: showHint(incident, board, found), step });
    board = act(board, stepAction(step));
  }
});
const whatIfs = all.filter(({ view }) =>
  view.could.some(({ assumed }) => assumed),
);

describe('a hint for a screen reader', () => {
  it('says the names of the cells that “here” and “these cells” point at', () => {
    for (const { incident, view } of all) {
      const said = pictureText(incident, view, view);
      const { rowNames, columnNames } = incident.board;
      assert.ok(said.startsWith(view.text));
      for (const { cells } of view.could)
        for (const [row, column] of cells)
          assert.ok(
            said.includes(`${rowNames[row - 1]}, ${columnNames[column - 1]}`),
            said,
          );
    }
  });

  it('says where the X goes, except in a “what if”, where someone stands on it', () => {
    const crossing = all.filter(({ view }) => view.out?.member === null);
    assert.ok(crossing.length > 0);
    for (const { incident, view } of crossing)
      assert.match(pictureText(incident, view, view), / X: /);
    for (const { incident, view } of whatIfs)
      assert.doesNotMatch(pictureText(incident, view, view), / Not /);
  });
});

describe('what a “what if” would leave empty', () => {
  it('is nothing in any other picture', () => {
    assert.ok(whatIfs.length > 0);
    for (const { view } of whatIfs)
      assert.deepEqual(emptiedIn(view, view.next!), []);
  });

  it('is only what the “what if” is about, also beside another fact', () => {
    const shared = whatIfs.filter(({ step }) => step.facts.length > 1);
    assert.ok(shared.length > 0);
    for (const { incident, view, step } of shared) {
      const guess = step.facts.at(-1)!.because;
      assert.ok(guess.kind === 'whatIf');
      const { stuck } = guess;
      if (stuck.kind !== 'person') continue;
      const own = sheetOf(incident).direct.get(stuck.member)!.cells;
      for (const cell of emptiedIn(view, view))
        assert.ok(own.some(other => samePosition(other, cell)));
    }
  });

  it('is never a cell somebody stands on', () => {
    for (const { view } of whatIfs) {
      const standing = view.could.flatMap(({ cells }) => cells);
      for (const cell of emptiedIn(view, view))
        assert.ok(!standing.some(other => samePosition(other, cell)));
    }
  });
});
