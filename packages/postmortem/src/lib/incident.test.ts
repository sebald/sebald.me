import './readable-errors';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents/index';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Incident, parseIncident } from './incident';

const parsed = (json: unknown): Incident => {
  const result = parseIncident(json);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.incident;
};

const errorsOf = (json: unknown): string => {
  const result = parseIncident(json);
  assert.equal(result.ok, false);
  return result.ok ? '' : result.errors.join('\n');
};

const edit = (change: (file: typeof inc000) => void) => {
  const file = structuredClone(inc000);
  change(file);
  return file;
};

describe('parseIncident', () => {
  it('reads every incident file', () => {
    for (const file of INCIDENT_FILES) parsed(file);
  });

  it('builds the board of INC-000', () => {
    const { board, cast, solution } = parsed(inc000);
    assert.equal(board.size, 4);
    assert.deepEqual(
      board.rooms.map(room => [room.id, room.kind, room.cells.length]),
      [
        ['K', 'kitchen', 4],
        ['I', 'itCorner', 4],
        ['R', 'reception', 8],
      ],
    );
    assert.deepEqual(
      board.furniture.map(piece => [piece.id, piece.room, piece.cells]),
      [
        ['fridge-1', 'K', [[1, 1]]],
        ['desk-1', 'I', [[1, 3]]],
        ['chair-1', 'K', [[2, 2]]],
        ['chair-2', 'I', [[2, 3]]],
        ['plant-1', 'I', [[2, 4]]],
        ['sofa-1', 'R', [[4, 1]]],
        ['plant-2', 'R', [[4, 2]]],
      ],
    );
    const cell = board.cells[1]![3]!;
    assert.deepEqual(cell, {
      position: [2, 4],
      room: 'I',
      furniture: 'plant-1',
      window: false,
    });
    assert.equal(board.cells[0]![0]!.window, true);
    assert.deepEqual(board.doors, [
      [
        [2, 1],
        [3, 1],
      ],
      [
        [2, 3],
        [3, 3],
      ],
    ]);
    assert.deepEqual(board.entrance, [4, 3]);
    assert.deepEqual(
      cast.map(member => member.name),
      ['Jo', 'Finn', 'Uwe', 'the laptop'],
    );
    assert.deepEqual(solution.get(cast[3]!.id), [1, 4]);
  });

  it('takes a name for this incident over the character’s', () => {
    const { cast } = parsed(
      edit(file => {
        file.cast[3] = {
          ...file.cast[3]!,
          name: 'the welcome laptop',
        } as never;
      }),
    );
    assert.equal(cast[3]!.name, 'the welcome laptop');
  });

  it('joins a meeting table over two cells into one piece', () => {
    const { board } = parsed(
      edit(file => {
        file.board.furniture = ['F.d.', '.ccp', 'mm..', 'sp..'];
      }),
    );
    assert.deepEqual(
      board.furniture.find(piece => piece.type === 'meetingTable')?.cells,
      [
        [3, 1],
        [3, 2],
      ],
    );
  });

  it('refuses what the schema does not allow', () => {
    assert.match(errorsOf({ ...inc000, severity: 'SEV-5' }), /severity/);
    assert.match(errorsOf({ ...inc000, extra: true }), /extra/);
    assert.match(
      errorsOf(
        edit(file => {
          file.clues[0] = { ...file.clues[0]!, type: 'nearby' } as never;
        }),
      ),
      /clues/,
    );
  });

  it('names each fault of the board', () => {
    const faults = [
      [
        edit(file => {
          file.board.rooms = ['KKII', 'KKII', 'RRRR'];
        }),
        /3 rows, expected 4, 6 or 9/,
      ],
      [
        edit(file => {
          file.board.furniture[0] = 'F.dX';
        }),
        /\[1, 4\] is "X", not a furniture letter/,
      ],
      [
        edit(file => {
          file.board.rooms = ['KKII', 'IIKK', 'RRRR', 'RRRR'];
        }),
        /room "K" is split in parts/,
      ],
      [
        edit(file => {
          file.board.furniture = ['F.d.', '.ccp', 'm...', 'sp..'];
        }),
        /meeting table at \[3, 1\] covers 1 cells, expected 2/,
      ],
      [
        edit(file => {
          file.board.windows = [[2, 2]];
        }),
        /\[2, 2\] is not on an outer wall/,
      ],
      [
        edit(file => {
          file.board.doors[0] = [
            [2, 1],
            [3, 2],
          ];
        }),
        /board.doors: \[2, 1\] and \[3, 2\] are not neighbours/,
      ],
      [
        edit(file => {
          file.board.doors[0] = [
            [1, 1],
            [1, 2],
          ];
        }),
        /board.doors: \[1, 1\] and \[1, 2\] are both in room "K"/,
      ],
      [
        edit(file => {
          file.board.doors[0] = [
            [4, 1],
            [5, 1],
          ];
        }),
        /board.doors: \[5, 1\] is off the board/,
      ],
      [
        edit(file => {
          file.board.doors.push([
            [3, 1],
            [2, 1],
          ]);
        }),
        /board.doors: the door at \[3, 1\] and \[2, 1\] is listed twice/,
      ],
      [
        edit(file => {
          file.board.entrance = [3, 2];
        }),
        /board.entrance: \[3, 2\] is not in the front row/,
      ],
      [
        edit(file => {
          file.board.entrance = [4, 5];
        }),
        /board.entrance: \[4, 5\] is off the board/,
      ],
      [
        edit(file => {
          file.board.doors.pop();
        }),
        /board.doors: room "I" cannot be reached from the entrance/,
      ],
    ] as const;
    for (const [file, error] of faults) assert.match(errorsOf(file), error);
  });

  it('keeps objects to the target and Leni out of it', () => {
    const swap = (character: string) =>
      edit(file => {
        file.cast[3] = { ...file.cast[3]!, character } as never;
      });
    assert.match(
      errorsOf(
        edit(file => {
          file.cast[1] = { ...file.cast[1]!, character: 'yoghurt' } as never;
        }),
      ),
      /intern is an object, only the target can be one/,
    );
    assert.match(errorsOf(swap('leni')), /Leni is never the target/);
    assert.match(errorsOf(swap('it')), /a character is in it twice/);
    assert.deepEqual(
      parsed(inc000).suspects.map(member => member.id),
      ['jo', 'intern', 'it'],
    );
  });

  it('refuses clues that relate someone to themselves or say too much about the target', () => {
    assert.match(
      errorsOf(
        edit(file => {
          file.clues.push({
            subject: 'jo',
            type: 'besidePerson',
            other: 'jo',
            text: 'Jo was beside Jo.',
          } as never);
        }),
      ),
      /relates jo to themselves/,
    );
    assert.match(
      errorsOf(
        edit(file => {
          file.clues[1] = {
            subject: 'laptop',
            type: 'besideFurniture',
            furniture: 'desk',
            text: 'The laptop was beside a desk.',
          } as never;
        }),
      ),
      /the target only gets/,
    );
  });

  it('tells neighbouring rooms apart by kind', () => {
    assert.match(
      errorsOf(
        edit(file => {
          file.board.roomLegend.K.kind = 'itCorner';
        }),
      ),
      /rooms "K" and "I" are neighbours of the same kind/,
    );
  });

  it('checks the cast, the solution and the clues against each other', () => {
    assert.match(
      errorsOf(edit(file => void file.cast.pop())),
      /3 members, expected 4/,
    );
    assert.match(
      errorsOf({ ...inc000, culprit: 'laptop' }),
      /the target cannot be the culprit/,
    );
    assert.match(
      errorsOf({ ...inc000, solution: { ...inc000.solution, jo: [5, 1] } }),
      /jo at \[5, 1\] is off the board/,
    );
    assert.match(
      errorsOf(
        edit(file => {
          file.clues[0] = { ...file.clues[0]!, room: 'X' } as never;
        }),
      ),
      /room "X" is not on the board/,
    );
  });
});
