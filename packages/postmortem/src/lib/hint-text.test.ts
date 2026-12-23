import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { hint, stepAction } from './engine';
import { emptiedIn, pictureText } from './hint-text';
import { type Incident, parseIncident } from './incident';
import { type BoardState, act, emptyBoard } from './play';
import { samePosition } from './rules';
import { type ShownHint, showHint } from './shown-hint';

const incidents = INCIDENT_FILES.map(file => {
  const result = parseIncident(file);
  assert.ok(result.ok);
  return result.incident;
});

const hintsOf = (incident: Incident): ShownHint[] => {
  const views: ShownHint[] = [];
  let board: BoardState = emptyBoard();
  for (;;) {
    const found = hint({ incident, board });
    views.push(showHint(incident, board, found));
    if (found.kind !== 'step') return views;
    board = act(board, stepAction(found.step));
  }
};

const all = incidents.flatMap(incident =>
  hintsOf(incident).map(view => ({ incident, view })),
);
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

  it('is never a cell somebody stands on', () => {
    for (const { view } of whatIfs) {
      const standing = view.could.flatMap(({ cells }) => cells);
      for (const cell of emptiedIn(view, view))
        assert.ok(!standing.some(other => samePosition(other, cell)));
    }
  });
});
