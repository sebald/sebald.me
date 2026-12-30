import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc001 from '../incidents/inc-001.json' with { type: 'json' };
import inc032 from '../incidents/inc-032.json' with { type: 'json' };
import type { Position } from './board';
import { canGoTo } from './can-go';
import { type Clue, type Incident, parseIncident } from './incident';
import { namedIn } from './named';
import { type Action, act, emptyBoard } from './play';
import { hasCell, sameLine } from './position';
import { clueStatus, refusingAt, roomAt } from './rules';

const read = (file: unknown): Incident => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok);
  return parsed.incident;
};
const incident = read(inc001);
const pairs = read(inc032);

const who = (of: Incident, name: string) =>
  of.cast.find(member => member.name.endsWith(name))!.id;
const jo = who(incident, 'Jo');
const nadia = who(pairs, 'Nadia');
const lena = who(pairs, 'Lena');
const ines = who(pairs, 'Ines');

const place = (member: typeof jo, position: Position): Action => ({
  kind: 'place',
  member,
  position,
});
const after = (...actions: Action[]) => actions.reduce(act, emptyBoard());
const cellsOf = (...input: Parameters<typeof canGoTo>) => {
  const cells = canGoTo(...input);
  assert.ok(cells);
  return cells;
};

describe('canGoTo', () => {
  it('is where the rules and their own statements let them be', () => {
    for (const { id } of incident.cast) {
      const cells = cellsOf(incident, emptyBoard(), id);
      const own = incident.clues.filter(clue => namedIn(clue).includes(id));
      for (const { position } of incident.board.cells.flat())
        assert.equal(
          hasCell(cells, position),
          refusingAt(incident, id, position) === null &&
            own.every(
              clue =>
                clueStatus(incident, clue, new Map([[id, position]])) !==
                'broken',
            ),
          `${id} ${position}`,
        );
    }
  });

  it('leaves out the rows and columns that are taken', () => {
    const theo = who(pairs, 'Theo');
    const free = cellsOf(pairs, emptyBoard(), theo);
    const [first, ...others] = free;
    assert.ok(others.some(cell => sameLine(cell, first!)));
    const cells = cellsOf(pairs, after(place(ines, first!)), theo);
    assert.ok(cells.every(cell => !sameLine(cell, first!)));
  });

  it('leaves out the player’s X, right or wrong', () => {
    const position = incident.solution.get(jo)!;
    assert.ok(hasCell(cellsOf(incident, emptyBoard(), jo), position));
    const crossed = after({ kind: 'cross', position });
    assert.ok(!hasCell(canGoTo(incident, crossed, jo) ?? [], position));
  });

  it('counts a statement about two once the other has a place, from either side', () => {
    const relation = pairs.clues.find(
      clue => clue.type === 'relativePosition' && clue.subject === lena,
    )!;
    for (const [one, other] of [
      [lena, nadia],
      [nadia, lena],
    ] as const) {
      const at = pairs.solution.get(other)!;
      const cells = cellsOf(pairs, after(place(other, at)), one);
      assert.ok(hasCell(cells, pairs.solution.get(one)!));
      for (const cell of cells)
        assert.equal(
          clueStatus(
            pairs,
            relation,
            new Map([
              [other, at],
              [one, cell],
            ]),
          ),
          'holds',
        );
    }
  });

  it('says nothing of what only someone else’s statement rules out', () => {
    // Ines had a room to herself, which Nadia's own statements don't say
    const alone = pairs.clues.find(
      clue => clue.type === 'alone' && clue.subject === ines,
    )!;
    const at = pairs.solution.get(ines)!;
    const room = roomAt(pairs.board, at);
    const only = {
      ...pairs,
      clues: [
        alone,
        { type: 'roomCount', subject: nadia, room, count: 0 } as Clue,
      ],
    };
    const isWithInes = (from: Position) =>
      canGoTo(only, after(place(ines, from)), nadia)?.some(
        cell => roomAt(pairs.board, cell) === room,
      );
    assert.ok(
      pairs.board.rooms
        .find(({ id }) => id === room)!
        .cells.some(cell => isWithInes(cell)),
    );
  });

  it('never looks at the solution', () => {
    const sealed = { ...incident, clues: incident.clues };
    Object.defineProperty(sealed, 'solution', {
      get: () => assert.fail('read the solution'),
    });
    Object.defineProperty(sealed, 'culprit', {
      get: () => assert.fail('read the culprit'),
    });
    for (const { id } of incident.cast) canGoTo(sealed, emptyBoard(), id);
  });

  it('is null for someone placed, and where no cell is left', () => {
    const position = incident.solution.get(jo)!;
    assert.equal(canGoTo(incident, after(place(jo, position)), jo), null);
    const all = cellsOf(incident, emptyBoard(), jo).map((cell): Action => ({
      kind: 'cross',
      position: cell,
    }));
    assert.equal(canGoTo(incident, after(...all), jo), null);
  });
});
