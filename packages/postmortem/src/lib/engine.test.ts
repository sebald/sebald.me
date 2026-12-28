import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import { brokenClues, checkPlacement, countSolutions } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type CastId, type Incident, parseIncident } from './incident';
import { type BoardState, emptyBoard } from './play';

type File = typeof inc000;
type ClueFile = File['clues'][number];

const incident = (change: (file: File) => void = () => {}): Incident => {
  const file = structuredClone(inc000);
  change(file);
  const result = parseIncident(file);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

const withClues = (...clues: object[]) =>
  incident(file => {
    file.clues = clues as ClueFile[];
  });

const board = (placements: Record<string, Position>): BoardState => ({
  ...emptyBoard(),
  placements: new Map(
    Object.entries(placements).map(([id, at]) => [id as CastId, at]),
  ),
});

const pin = (id: string, [row, column]: Position) => [
  { subject: id, type: 'rowOrColumn', axis: 'row', index: row, text: '.' },
  {
    subject: id,
    type: 'rowOrColumn',
    axis: 'column',
    index: column,
    text: '.',
  },
];

describe('checkPlacement', () => {
  const play = (placements: Record<string, Position>) => ({
    incident: incident(),
    board: board(placements),
  });
  const check = (
    placements: Record<string, Position>,
    member: string,
    position: Position,
  ) =>
    checkPlacement({
      ...play(placements),
      member: member as CastId,
      position,
    });

  it('lets anyone onto floor and seats', () => {
    assert.deepEqual(check({}, 'jo', [3, 1]), { ok: true });
    assert.deepEqual(check({}, 'jo', [2, 2]), { ok: true });
    assert.deepEqual(check({}, 'jo', [4, 1]), { ok: true });
  });

  it('refuses blocking furniture by its type', () => {
    assert.deepEqual(check({}, 'jo', [1, 3]), {
      ok: false,
      reason: 'furniture',
      furniture: 'desk',
    });
    assert.deepEqual(check({}, 'jo', [4, 2]), {
      ok: false,
      reason: 'furniture',
      furniture: 'plant',
    });
  });

  it('keeps a target object on plain floor, a token and no sitter', () => {
    assert.deepEqual(check({}, 'laptop', [2, 2]), {
      ok: false,
      reason: 'furniture',
      furniture: 'chair',
    });
    assert.deepEqual(check({}, 'laptop', [3, 3]), { ok: true });
  });

  it('names who holds the cell, the row or the column', () => {
    assert.deepEqual(check({ it: [3, 3] }, 'jo', [3, 3]), {
      ok: false,
      reason: 'occupied',
      by: 'it',
    });
    assert.deepEqual(check({ it: [3, 3] }, 'jo', [3, 1]), {
      ok: false,
      reason: 'row',
      by: 'it',
    });
    assert.deepEqual(check({ it: [3, 3] }, 'jo', [1, 3]), {
      ok: false,
      reason: 'furniture',
      furniture: 'desk',
    });
    assert.deepEqual(check({ it: [3, 3] }, 'jo', [4, 3]), {
      ok: false,
      reason: 'column',
      by: 'it',
    });
  });

  it('never counts the moving person’s own cell against them', () => {
    assert.deepEqual(check({ jo: [3, 3] }, 'jo', [3, 1]), { ok: true });
    assert.deepEqual(check({ jo: [3, 3] }, 'jo', [4, 3]), { ok: true });
    assert.deepEqual(check({ jo: [3, 3] }, 'jo', [3, 3]), { ok: true });
  });
});

describe('brokenClues', () => {
  const broken = (
    clue: object,
    placements: Record<string, Position>,
  ): boolean =>
    brokenClues({
      incident: withClues({ text: '.', ...clue }),
      board: board(placements),
    }).length > 0;

  it('finds nothing on an empty board or the solution', () => {
    assert.deepEqual(
      brokenClues({ incident: incident(), board: emptyBoard() }),
      [],
    );
    assert.deepEqual(
      brokenClues({
        incident: incident(),
        board: board(inc000.solution as never),
      }),
      [],
    );
  });

  it('names the statements the placements break, by index', () => {
    assert.deepEqual(
      brokenClues({
        incident: incident(),
        board: board({ it: [3, 3], laptop: [3, 4], jo: [4, 1] }),
      }),
      [0, 1],
    );
  });

  it('reads beside within the room only: walls separate', () => {
    const plant = {
      subject: 'intern',
      type: 'besideFurniture',
      furniture: 'plant',
    };
    assert.equal(broken(plant, { intern: [3, 2] }), false);
    assert.equal(broken(plant, { intern: [3, 4] }), true);
    const notPlant = { ...plant, type: 'notBesideFurniture' };
    assert.equal(broken(notPlant, { intern: [3, 2] }), true);
    assert.equal(broken(notPlant, { intern: [3, 4] }), false);
  });

  it('counts beside a two-cell piece from either cell', () => {
    const table = incident(file => {
      file.board.furniture = ['F.d.', '.ccp', '....', 'smm.'];
      file.clues = [
        {
          subject: 'jo',
          type: 'besideFurniture',
          furniture: 'meetingTable',
          text: '.',
        } as ClueFile,
      ];
    });
    const at = (position: Position) =>
      brokenClues({ incident: table, board: board({ jo: position }) }).length;
    assert.equal(at([3, 2]), 0);
    assert.equal(at([3, 3]), 0);
    assert.equal(at([4, 4]), 0);
    assert.equal(at([3, 4]), 1);
  });

  it('checks the one-look clues', () => {
    const cases: [object, Record<string, Position>, boolean][] = [
      [{ subject: 'jo', type: 'inRoom', room: 'R' }, { jo: [4, 1] }, false],
      [{ subject: 'jo', type: 'inRoom', room: 'R' }, { jo: [2, 1] }, true],
      [{ subject: 'jo', type: 'notInRoom', room: 'K' }, { jo: [2, 1] }, true],
      [
        { subject: 'jo', type: 'onFurniture', furniture: 'sofa' },
        { jo: [4, 1] },
        false,
      ],
      [
        { subject: 'jo', type: 'onFurniture', furniture: 'chair' },
        { jo: [4, 1] },
        true,
      ],
      [
        { subject: 'jo', type: 'rowOrColumn', axis: 'row', index: 4 },
        { jo: [4, 1] },
        false,
      ],
      [
        { subject: 'jo', type: 'rowOrColumn', axis: 'column', index: 2 },
        { jo: [4, 1] },
        true,
      ],
      [{ subject: 'jo', type: 'byWindow' }, { jo: [1, 2] }, false],
      [{ subject: 'jo', type: 'byWindow' }, { jo: [2, 1] }, true],
    ];
    for (const [clue, placements, expected] of cases)
      assert.equal(broken(clue, placements), expected, JSON.stringify(clue));
  });

  it('breaks a room count only once no completion can meet it', () => {
    const one = { subject: 'jo', type: 'roomCount', room: 'R', count: 1 };
    assert.equal(broken(one, { intern: [3, 2] }), false);
    assert.equal(broken(one, { intern: [3, 2], jo: [4, 1] }), true);
    const three = { ...one, count: 3 };
    assert.equal(broken(three, { intern: [3, 2] }), false);
    assert.equal(broken(three, { intern: [1, 2], it: [2, 3] }), true);
    const none = { ...one, count: 0 };
    assert.equal(broken(none, { it: [2, 3] }), false);
    assert.equal(broken(none, { it: [3, 3] }), true);
  });

  it('checks a room to oneself, named or not', () => {
    const named = { subject: 'jo', type: 'alone', room: 'R' };
    assert.equal(broken(named, { jo: [4, 1] }), false);
    assert.equal(broken(named, { jo: [2, 1] }), true);
    assert.equal(broken(named, { jo: [4, 1], intern: [3, 2] }), true);
    assert.equal(broken(named, { intern: [3, 2] }), true);
    const any = { subject: 'jo', type: 'alone', room: null };
    assert.equal(broken(any, { jo: [4, 1], it: [2, 3] }), false);
    assert.equal(broken(any, { jo: [4, 1], intern: [3, 2] }), true);
  });

  it('relates two people once both are placed', () => {
    const cases: [object, Record<string, Position>, boolean][] = [
      [{ type: 'sameRoomAs' }, { jo: [4, 1] }, false],
      [{ type: 'sameRoomAs' }, { jo: [4, 1], intern: [3, 2] }, false],
      [{ type: 'sameRoomAs' }, { jo: [4, 1], intern: [1, 2] }, true],
      [{ type: 'differentRoomFrom' }, { jo: [4, 1], intern: [3, 2] }, true],
      [{ type: 'differentRoomFrom' }, { jo: [4, 1], intern: [1, 2] }, false],
      [{ type: 'besidePerson' }, { jo: [4, 1], intern: [3, 1] }, false],
      [{ type: 'besidePerson' }, { jo: [4, 1], intern: [3, 2] }, true],
      [{ type: 'besidePerson' }, { jo: [2, 3], intern: [3, 3] }, true],
      [
        { type: 'relativePosition', direction: 'above' },
        { jo: [2, 1], intern: [3, 2] },
        false,
      ],
      [
        { type: 'relativePosition', direction: 'above' },
        { jo: [4, 1], intern: [3, 2] },
        true,
      ],
      [
        { type: 'relativePosition', direction: 'below' },
        { jo: [4, 1], intern: [3, 2] },
        false,
      ],
      [
        { type: 'relativePosition', direction: 'left' },
        { jo: [4, 1], intern: [3, 2] },
        false,
      ],
      [
        { type: 'relativePosition', direction: 'right' },
        { jo: [4, 1], intern: [3, 2] },
        true,
      ],
      [
        { type: 'relativePosition', direction: 'left' },
        { jo: [4, 1], intern: [3, 3] },
        true,
      ],
      [
        { type: 'aloneWith' },
        { jo: [4, 1], intern: [3, 2], it: [2, 3] },
        false,
      ],
      [{ type: 'aloneWith' }, { jo: [4, 1], intern: [3, 2], it: [3, 3] }, true],
      [{ type: 'aloneWith' }, { jo: [4, 1], it: [3, 3] }, true],
      [{ type: 'aloneWith' }, { jo: [4, 1], intern: [1, 2] }, true],
    ];
    for (const [clue, placements, expected] of cases)
      assert.equal(
        broken({ subject: 'jo', other: 'intern', ...clue }, placements),
        expected,
        `${JSON.stringify(clue)} ${JSON.stringify(placements)}`,
      );
  });
});

describe('countSolutions', () => {
  it('finds the one solution of INC-000', () => {
    assert.equal(countSolutions(incident()), 1);
  });

  it('stops counting at the limit', () => {
    const loose = withClues(inc000.clues[0]);
    assert.equal(countSolutions(loose), 2);
    assert.equal(countSolutions(loose, 1), 1);
    assert.ok(countSolutions(loose, 100) > 2);
  });

  it('never seats a target object', () => {
    const seated = withClues(
      ...pin('laptop', [2, 3]),
      ...pin('it', [1, 4]),
      ...pin('jo', [4, 1]),
    );
    assert.equal(countSolutions(seated), 0);
  });

  it('finds none when the clues contradict each other', () => {
    assert.equal(
      countSolutions(
        withClues(
          { subject: 'jo', type: 'inRoom', room: 'K', text: '.' },
          { subject: 'jo', type: 'onFurniture', furniture: 'sofa', text: '.' },
        ),
      ),
      0,
    );
  });

  it('counts only boards where the target shares its room with exactly one suspect', () => {
    const fourRooms = (placements: Record<string, Position>) =>
      incident(file => {
        file.board.rooms = ['KKII', 'KKII', 'RRSS', 'RRSS'];
        file.board.doors.push([
          [4, 2],
          [4, 3],
        ]);
        (file.board.roomLegend as Record<string, object>).S = {
          kind: 'hallway',
          name: 'hallway',
        };
        file.clues = Object.entries(placements).flatMap(([id, at]) =>
          pin(id, at),
        ) as ClueFile[];
      });
    assert.equal(
      countSolutions(
        fourRooms({ laptop: [3, 3], it: [4, 4], intern: [2, 1], jo: [1, 2] }),
      ),
      1,
    );
    assert.equal(
      countSolutions(
        fourRooms({ laptop: [3, 3], jo: [4, 1], intern: [2, 2], it: [1, 4] }),
      ),
      0,
    );
  });
});
