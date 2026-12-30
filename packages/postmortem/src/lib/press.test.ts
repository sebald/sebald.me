import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import {
  type CastId,
  CastIdSchema,
  type Clue,
  type Incident,
  parseIncident,
} from './incident';
import { type Action, act, emptyBoard } from './play';
import {
  cellLabel,
  clueCells,
  litText,
  crossCell,
  hasMaybes,
  nextUnplaced,
  pressCell,
  refusalText,
  statementsFor,
} from './press';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident: Incident = parsed.incident;

const id = (name: string): CastId => CastIdSchema.parse(name);
const it_ = id('it');
const intern = id('intern');
const jo = id('jo');
const laptop = id('laptop');

const at = (row: number, column: number): Position => [row, column];

const board = (...actions: Action[]) => actions.reduce(act, emptyBoard());

const place = (member: CastId, position: Position): Action => ({
  kind: 'place',
  member,
  position,
});

const press = (
  position: Position,
  selected: CastId | null,
  state = emptyBoard(),
  notes = false,
) => pressCell({ incident, board: state, selected, notes, position });

describe('hasMaybes', () => {
  const rated = (severity: Incident['severity']) => ({ ...incident, severity });

  it('is for SEV-2 and SEV-1 only', () => {
    const having = (['SEV-4', 'SEV-3', 'SEV-2', 'SEV-1'] as const).filter(
      severity => hasMaybes(rated(severity), emptyBoard()),
    );
    assert.deepEqual(having, ['SEV-2', 'SEV-1']);
  });

  it('stays where an easier board still has some, so they can go', () => {
    const mark: Action = { kind: 'mark', member: jo, position: at(2, 1) };
    assert.equal(hasMaybes(rated('SEV-4'), board(mark)), true);
    assert.equal(hasMaybes(rated('SEV-4'), board(mark, mark)), false);
  });
});

describe('pressCell', () => {
  it('places the selected person and selects the next one still to place', () => {
    assert.deepEqual(press(at(2, 3), it_), {
      kind: 'act',
      action: place(it_, at(2, 3)),
      select: laptop,
    });
  });

  it('skips people already placed and wraps round the cast', () => {
    const state = board(place(it_, at(2, 3)), place(jo, at(4, 1)));
    assert.deepEqual(press(at(1, 4), laptop, state), {
      kind: 'act',
      action: place(laptop, at(1, 4)),
      select: intern,
    });
  });

  it('selects nobody once the last person is placed', () => {
    const state = board(
      place(it_, at(2, 3)),
      place(jo, at(4, 1)),
      place(laptop, at(1, 4)),
    );
    const result = press(at(3, 2), intern, state);
    assert.equal(result.kind === 'act' && result.select, null);
  });

  it('moves a placed person and keeps them selected', () => {
    const state = board(place(it_, at(2, 3)));
    assert.deepEqual(press(at(2, 2), it_, state), {
      kind: 'act',
      action: place(it_, at(2, 2)),
      select: it_,
    });
  });

  it('picks up the selected person from their own cell', () => {
    const state = board(place(it_, at(2, 3)));
    assert.deepEqual(press(at(2, 3), it_, state), {
      kind: 'act',
      action: { kind: 'pickUp', member: it_ },
      select: it_,
    });
  });

  it('selects a figure when nobody, or someone placed, is selected', () => {
    const state = board(place(it_, at(2, 3)), place(jo, at(4, 1)));
    assert.deepEqual(press(at(2, 3), null, state), {
      kind: 'select',
      member: it_,
    });
    assert.deepEqual(press(at(2, 3), jo, state), {
      kind: 'select',
      member: it_,
    });
  });

  it('selects a figure even while someone unplaced is selected', () => {
    const state = board(place(it_, at(2, 3)));
    assert.deepEqual(press(at(2, 3), jo, state), {
      kind: 'select',
      member: it_,
    });
  });

  it('refuses blocking furniture, and a taken row or column', () => {
    assert.deepEqual(press(at(2, 4), jo), {
      kind: 'refuse',
      refusal: { reason: 'furniture', furniture: 'plant' },
    });
    const state = board(place(it_, at(2, 3)));
    assert.deepEqual(press(at(2, 1), jo, state), {
      kind: 'refuse',
      refusal: { reason: 'row', by: it_ },
    });
    assert.deepEqual(press(at(3, 3), jo, state), {
      kind: 'refuse',
      refusal: { reason: 'column', by: it_ },
    });
  });

  describe('with the X picked', () => {
    const cross = (position: Position, state = emptyBoard()) =>
      pressCell({
        incident,
        board: state,
        selected: jo,
        crossing: true,
        notes: false,
        position,
      });

    it('marks a cell, on a taken row too, and keeps who was selected', () => {
      const state = board(place(it_, at(2, 3)));
      assert.deepEqual(cross(at(2, 1), state), {
        kind: 'act',
        action: { kind: 'cross', position: at(2, 1) },
        select: jo,
      });
    });

    it('leaves a figure alone, the selected one too', () => {
      const state = board(place(it_, at(2, 3)), place(jo, at(4, 1)));
      for (const [who, position] of [
        [it_, at(2, 3)],
        [jo, at(4, 1)],
      ] as const)
        assert.deepEqual(cross(position, state), {
          kind: 'refuse',
          refusal: { reason: 'person', by: who },
        });
    });

    it('refuses a cell nobody can be on', () => {
      assert.deepEqual(cross(at(2, 4)), {
        kind: 'refuse',
        refusal: { reason: 'blocked', furniture: 'plant' },
      });
    });
  });

  it('refuses a target object on a seat', () => {
    assert.deepEqual(press(at(2, 2), laptop), {
      kind: 'refuse',
      refusal: { reason: 'furniture', furniture: 'chair' },
    });
  });

  it('asks for someone first on free floor with nobody selected', () => {
    assert.deepEqual(press(at(3, 3), null), {
      kind: 'refuse',
      refusal: { reason: 'nobody' },
    });
  });

  it('toggles the selected person’s mark for a maybe, even in a taken row', () => {
    const state = board(place(it_, at(2, 3)));
    assert.deepEqual(press(at(2, 1), jo, state, true), {
      kind: 'act',
      action: { kind: 'mark', member: jo, position: at(2, 1) },
      select: jo,
    });
  });

  it('writes no mark where nobody can be', () => {
    assert.deepEqual(press(at(2, 4), jo, emptyBoard(), true), {
      kind: 'refuse',
      refusal: { reason: 'furniture', furniture: 'plant' },
    });
  });

  it('writes no mark for a target object on a seat, as placing refuses it', () => {
    assert.deepEqual(
      press(at(2, 2), laptop, emptyBoard(), true),
      press(at(2, 2), laptop),
    );
    assert.equal(press(at(2, 2), jo, emptyBoard(), true).kind, 'act');
  });

  it('selects a figure for a maybe too instead of refusing', () => {
    const state = board(place(it_, at(2, 3)));
    assert.deepEqual(press(at(2, 3), jo, state, true), {
      kind: 'select',
      member: it_,
    });
  });
});

describe('nextUnplaced', () => {
  it('follows the cast order from the given person', () => {
    assert.equal(nextUnplaced(incident, emptyBoard(), null), jo);
    assert.equal(nextUnplaced(incident, emptyBoard(), it_), laptop);
    assert.equal(nextUnplaced(incident, emptyBoard(), laptop), jo);
  });
});

describe('crossCell', () => {
  it('toggles an X on free floor and on a seat', () => {
    assert.deepEqual(crossCell(incident, emptyBoard(), at(3, 3)), {
      kind: 'cross',
      position: at(3, 3),
    });
    assert.deepEqual(crossCell(incident, emptyBoard(), at(2, 2)), {
      kind: 'cross',
      position: at(2, 2),
    });
  });

  it('writes no X under a figure or on blocking furniture', () => {
    assert.equal(
      crossCell(incident, board(place(jo, at(4, 1))), at(4, 1)),
      null,
    );
    assert.equal(crossCell(incident, emptyBoard(), at(1, 1)), null);
  });
});

describe('refusalText', () => {
  it('says why in one sentence, names first', () => {
    assert.equal(
      refusalText(incident, { reason: 'furniture', furniture: 'plant' }),
      'Nobody sits on a plant.',
    );
    assert.equal(
      refusalText(incident, { reason: 'furniture', furniture: 'chair' }),
      'The chair is for people.',
    );
    assert.equal(
      refusalText(incident, { reason: 'row', by: intern }),
      'Finn is already in this row.',
    );
    assert.equal(
      refusalText(incident, { reason: 'row', by: laptop }),
      'The laptop is already in this row.',
    );
  });
});

describe('cellLabel', () => {
  it('reads the place as statements name it, then what is on it', () => {
    assert.equal(
      cellLabel(incident, emptyBoard(), at(1, 1)),
      'the window row, by the left wall, kitchen, fridge, window',
    );
    assert.equal(
      cellLabel(incident, board(place(jo, at(4, 1))), at(4, 1)),
      'the front row, by the left wall, reception, sofa, Jo',
    );
  });

  it('reads notes: an X and the maybes', () => {
    const state = board(
      { kind: 'cross', position: at(3, 3) },
      { kind: 'mark', member: jo, position: at(3, 4) },
      { kind: 'mark', member: intern, position: at(3, 4) },
    );
    assert.match(cellLabel(incident, state, at(3, 3)), /, X$/);
    assert.match(cellLabel(incident, state, at(3, 4)), /, maybe Jo, Finn$/);
    assert.match(
      cellLabel(incident, state, at(3, 4), jo),
      /, Jo can go here, maybe Jo, Finn$/,
    );
  });
});

describe('a taken row or column', () => {
  const state = board(place(jo, at(4, 1)));

  it('is said where someone could stand otherwise', () => {
    assert.match(cellLabel(incident, state, at(4, 3)), /, row taken$/);
    assert.match(cellLabel(incident, state, at(3, 1)), /, column taken$/);
    assert.match(
      cellLabel(
        incident,
        board(place(jo, at(4, 1)), place(laptop, at(3, 3))),
        at(4, 3),
      ),
      /, row and column taken$/,
    );
  });

  it('is not said of the one who takes it, nor of furniture nobody can be on', () => {
    assert.match(cellLabel(incident, state, at(4, 1)), /, Jo$/);
    assert.doesNotMatch(cellLabel(incident, state, at(1, 1)), /taken/);
  });
});

describe('clueCells', () => {
  it('lights the room, the furniture or the windows a statement names', () => {
    const [inRoom, byWindow, onSofa, besidePlant] = incident.clues;
    assert.equal(clueCells(incident, inRoom!).length, 4);
    assert.equal(clueCells(incident, byWindow!).length, 4);
    assert.deepEqual(clueCells(incident, onSofa!), [[4, 1]]);
    assert.equal(clueCells(incident, besidePlant!).length, 2);
  });
});

describe('statementsFor', () => {
  const lines = (clues: Incident['clues'], selected: CastId | null) =>
    statementsFor({ ...incident, clues }, selected).map(
      ({ index, about }) => [index, about] as const,
    );

  it('keeps the order of the incident, whoever is selected', () => {
    assert.deepEqual(
      statementsFor(incident, jo).map(({ index }) => index),
      [0, 1, 2, 3],
    );
    assert.deepEqual(
      statementsFor(incident, null).map(({ index }) => index),
      [0, 1, 2, 3],
    );
  });

  it('counts a statement about someone else that relates them to the selected person', () => {
    const [first, second] = incident.clues;
    const beside = {
      type: 'besidePerson',
      subject: it_,
      other: jo,
      text: 'Uwe was beside Jo.',
    } as Clue;
    assert.deepEqual(lines([first!, second!, beside], jo), [
      [0, false],
      [1, false],
      [2, true],
    ]);
  });

  it('counts a statement about how many were in a room for nobody', () => {
    const nobody = {
      type: 'roomCount',
      subject: jo,
      room: 'kitchen',
      count: 0,
      text: 'None of the cast was in the kitchen.',
    } as Clue;
    assert.deepEqual(lines([nobody], jo), [[0, false]]);
  });
});

describe('litText', () => {
  it('names a whole room by its name', () => {
    assert.equal(
      litText(incident, [at(1, 1), at(1, 2), at(2, 1), at(2, 2)]),
      'Lit: kitchen.',
    );
  });

  it('names loose cells by their row and column, after the rooms', () => {
    assert.equal(
      litText(incident, [at(2, 3), at(1, 1), at(1, 2), at(2, 1), at(2, 2)]),
      'Lit: kitchen; the second row, in the third column.',
    );
  });

  it('says nothing when nothing is lit', () => {
    assert.equal(litText(incident, []), '');
  });
});
