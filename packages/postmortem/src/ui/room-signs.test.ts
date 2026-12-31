import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { BASELINE, CELL, CELL_HEIGHT, WALLS } from '../assets/manifest';
import { contrast, luminance } from '../assets/read-picture';
import { INCIDENT_FILES } from '../incidents';
import {
  type Board,
  type Position,
  ROOM_KINDS,
  type RoomId,
  type RoomKind,
} from '../lib/board';
import { parseIncident } from '../lib/incident';
import {
  area,
  type Box,
  nameSpot,
  personBoxes,
  ROOM_SIGNS,
  roomSignsOf,
  roomsWithoutSign,
  SIGN_LETTERS,
  signLetters,
  signSize,
} from './room-signs';
import { CELLS_AT } from './walls';

const incidents = INCIDENT_FILES.map(file => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok);
  return parsed.incident;
});

const cellBox = ([row, column]: Position): Box => ({
  x: CELLS_AT.x + (column - 1) * CELL,
  y: CELLS_AT.y + (row - 1) * CELL_HEIGHT,
  width: CELL,
  height: CELL_HEIGHT,
});

const touch = (a: Box, b: Box) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

const crowds = (board: Board, solution: Iterable<Position>): Position[][] => [
  [],
  [...solution],
  ...board.cells.flat().map(({ position }) => [position]),
];

const lightOf = (hex: string, dim: number) => {
  const [r, g, b] = [1, 3, 5].map(
    at => parseInt(hex.slice(at, at + 2), 16) * dim,
  ) as [number, number, number];
  return luminance([r, g, b]);
};

const KINDS: Record<string, RoomKind> = {
  K: 'kitchen',
  O: 'openSpace',
  R: 'reception',
};

/** A board from its rooms, a letter per cell: Kitchen, Open space, Reception */
const boardOf = (
  rows: readonly string[],
  {
    entrance = 1,
    windows = [],
    desks = [],
  }: {
    entrance?: number;
    windows?: readonly number[];
    desks?: readonly Position[];
  } = {},
): Board => {
  const size = rows.length;
  const cells = rows.map((row, r) =>
    [...row].map((room, c) => ({
      position: [r + 1, c + 1] as Position,
      room: room as RoomId,
      window: r === size - 1 && windows.includes(c + 1),
    })),
  );
  return {
    size,
    cells,
    rooms: [...new Set(rows.join(''))].map(id => ({
      id: id as RoomId,
      kind: KINDS[id]!,
      name: id,
      cells: cells
        .flat()
        .filter(({ room }) => room === id)
        .map(({ position }) => position),
    })),
    furniture: desks.map((position, index) => ({
      id: `desk-${index + 1}`,
      type: 'desk',
      cells: [position],
    })),
    rowNames: [],
    columnNames: [],
    doors: [],
    entrance: [size, entrance],
  } as unknown as Board;
};

const signOf = (board: Board, room: string, people: readonly Position[] = []) =>
  roomSignsOf(board, people).find(sign => sign.room === room)!;

const { height: HEIGHT } = signSize('kitchen');
const middle = ({ x, width }: Box) => x + width / 2;
const lineUnder = (row: number) => CELLS_AT.y + row * CELL_HEIGHT;
const FRONT = WALLS.top + WALLS.front;

/** Their name's plate, and how far their head is over the lower edge of their cell */
const STANDING = { width: 23, height: 8.5, head: 30 };
const LYING = { width: 17, height: 8.5, head: 12.5 };
const THING = { width: 24, height: 7, head: 18 };

/** How much of each their name may hide, in stage pixels from below or above: shoes, and the rim of a thing right under a sign */
const HIDDEN = new Map([
  [STANDING, 4],
  [LYING, 0],
  [THING, 1.5],
]);

describe('where a sign hangs', () => {
  const two = boardOf(['KKKK', 'KKKK', 'OOOO', 'OOOO'], { entrance: 4 });

  it('is the last strip of floor over a wall, in the middle', () => {
    const sign = signOf(two, 'K');
    assert.equal(sign.y, lineUnder(2) - 1.5 - HEIGHT);
    assert.ok(Math.abs(middle(sign) - (CELLS_AT.x + 2 * CELL)) <= 0.5);
  });

  it('stands on the same foot when it is smaller', () => {
    const [full, small] = [4, 3].map(letters =>
      roomSignsOf(two, [], [letters]).find(({ room }) => room === 'K')!,
    );
    assert.ok(small!.width < full!.width);
    assert.equal(small!.y + small!.height, full!.y + full!.height);
  });

  it('is the foot of the front wall where the room reaches it, however large it is', () => {
    for (const letters of [3, SIGN_LETTERS]) {
      const [sign] = roomSignsOf(two, [], [letters]).filter(
        ({ room }) => room === 'O',
      );
      assert.equal(sign!.y + sign!.height, lineUnder(4) + FRONT);
    }
  });

  it('is the lower of two walls', () => {
    const steps = boardOf(['KKKK', 'KKOO', 'OOOO', 'OOOO']);
    assert.equal(signOf(steps, 'K').y, lineUnder(2) - 1.5 - HEIGHT);
  });

  it('is beside the furniture', () => {
    const desks: Position[] = [
      [2, 2],
      [2, 3],
    ];
    const board = boardOf(['KKKKK', 'KKKKK', 'OOOOO', 'OOOOO', 'OOOOO'], {
      desks,
    });
    assert.ok(signOf(board, 'K').x >= cellBox([2, 4]).x - 2);
  });

  it('is beside whoever stands there, or whose head reaches up there', () => {
    for (const people of [
      [
        [2, 2],
        [2, 3],
      ],
      [
        [3, 2],
        [3, 3],
      ],
    ] satisfies Position[][]) {
      const board = boardOf(['KKKKK', 'KKKKK', 'OOOOO', 'OOOOO', 'OOOOO']);
      const sign = signOf(board, 'K', people);
      assert.equal(sign.y, lineUnder(2) - 1.5 - HEIGHT);
      assert.ok(sign.x >= cellBox([2, 4]).x - 2, `${people} ${sign.x}`);
    }
  });

  it('is over feet, not over the head below, where nothing is free', () => {
    const board = boardOf(['KKKK', 'KKOO', 'OOOO', 'OOOO']);
    const people: Position[] = [
      [2, 1],
      [3, 2],
      [1, 3],
      [1, 4],
    ];
    const sign = signOf(board, 'K', people);
    assert.equal(sign.y, lineUnder(2) - 1.5 - HEIGHT);
    assert.ok(middle(sign) < CELLS_AT.x + CELL);
    assert.deepEqual(nameSpot([sign], [2, 1], STANDING), { top: 1.5 });
  });

  it('is nowhere when the entrance or a window leaves too little', () => {
    const rows = ['OOOO', 'OOOO', 'OOOO', 'RROO'];
    const reception = (board: Board) =>
      roomsWithoutSign(board).includes('R' as RoomId);
    assert.equal(reception(boardOf(rows, { entrance: 4 })), false);
    assert.equal(reception(boardOf(rows, { entrance: 1 })), true);
    assert.equal(reception(boardOf(rows, { entrance: 4, windows: [2] })), true);
  });
});

describe('roomSignsOf', () => {
  it('gives every room of every incident one sign, wherever people stand', () => {
    for (const { id, board, solution } of incidents) {
      assert.deepEqual(roomsWithoutSign(board), [], id);
      for (const people of crowds(board, solution.values()))
        assert.deepEqual(
          roomSignsOf(board, people).map(({ room }) => room),
          board.rooms.map(room => room.id),
          id,
        );
    }
  });

  it('has letters of at least 11 CSS pixels on the smallest board a phone gets', () => {
    const art = 2.36;
    const letters = signLetters({ tall: true, scale: 1.125, art });
    let grown = 0;
    for (const { id, board, solution } of incidents) {
      const signs = roomSignsOf(board, [...solution.values()], letters);
      assert.equal(signs.length, board.rooms.length, id);
      for (const { kind, letters } of signs) {
        assert.ok(letters * art >= 11, `${id} ${kind}`);
        if (letters > SIGN_LETTERS) grown++;
      }
    }
    assert.ok(grown > 0);
  });

  it('keeps the size of the text beside a wide board, however large that is', () => {
    const [small, large] = [2, 4].map(
      art => signLetters({ tall: false, scale: 2, art })[0]! * art,
    );
    assert.equal(small, 8);
    assert.equal(large, 8);
  });

  it('keeps a sign on its own floor or on the front wall below it', () => {
    for (const { id, board, solution } of incidents)
      for (const people of crowds(board, solution.values()))
        for (const sign of roomSignsOf(board, people)) {
          const front = CELLS_AT.y + board.size * CELL_HEIGHT;
          const onFront = sign.y >= front;
          const row = onFront
            ? board.size
            : Math.floor((sign.y - CELLS_AT.y) / CELL_HEIGHT) + 1;
          for (const { position, room } of board.cells[row - 1]!) {
            const cell = cellBox(position);
            const over = touch(sign, onFront ? { ...cell, y: sign.y } : cell);
            assert.ok(!over || room === sign.room, `${id} ${sign.kind}`);
          }
        }
  });

  it('leaves the yoghurt in sight with Nadia standing below it', () => {
    const { board } = incidents.find(({ id }) => id === 'INC-001')!;
    const yoghurt: Position = [2, 1];
    const kitchen = roomSignsOf(board, [yoghurt, [3, 2]]).find(
      ({ kind }) => kind === 'kitchen',
    )!;
    assert.ok(!touch(kitchen, cellBox(yoghurt)));
    assert.ok(kitchen.x >= cellBox([3, 2]).x + 21);
  });

  it('covers neither the entrance nor a window of the front wall', () => {
    for (const { id, board } of incidents) {
      const front = CELLS_AT.y + board.size * CELL_HEIGHT;
      const doorway = {
        x: cellBox(board.entrance).x + 4,
        y: front,
        width: 16,
        height: 11,
      };
      for (const sign of roomSignsOf(board, [])) {
        assert.ok(!touch(sign, doorway), `${id} ${sign.kind}`);
        for (const { position, window } of board.cells.at(-1)!)
          assert.ok(
            !window ||
              !touch(sign, {
                x: cellBox(position).x + 2.5,
                y: front,
                width: 19,
                height: 11,
              }),
            `${id} ${sign.kind}`,
          );
      }
    }
  });
});

describe('nameSpot', () => {
  const incident = incidents.find(({ id }) => id === 'INC-001')!;
  /** The server room, one cell wide, whose sign fills the front wall under it */
  const overASign: Position = [6, 5];
  const signs = roomSignsOf(incident.board, [overASign]);

  it('is under the feet of whoever stands there', () => {
    assert.deepEqual(nameSpot(signs, [2, 2], STANDING), { top: 1.5 });
    assert.deepEqual(nameSpot(signs, [2, 2], LYING), { top: 1.5 });
  });

  it('is on a sign in its way, or over the head of someone low', () => {
    const onIt = nameSpot(signs, overASign, STANDING);
    assert.ok('bottom' in onIt);
    assert.ok(Math.abs(onIt.bottom - (HEIGHT - FRONT)) < 0.01);
    assert.deepEqual(nameSpot(signs, overASign, LYING), {
      bottom: LYING.head,
    });
  });

  it('is under them where the name is too short to touch the sign', () => {
    const { x, width } = personBoxes([6, 1]).name;
    const beside = { ...signs[0]!, x: x + width - 4, y: lineUnder(6) };
    assert.deepEqual(nameSpot([beside], [6, 1], { ...STANDING, width: 14 }), {
      top: 1.5,
    });
  });

  it('is never on a sign, nor on more of a figure than its shoes, in any incident', () => {
    let moved = 0;
    for (const letters of [3, 5])
      for (const { id, board, solution } of incidents)
        for (const people of crowds(board, solution.values())) {
          const signs = roomSignsOf(board, people, [letters]);
          for (const position of people)
            for (const who of [STANDING, LYING, THING]) {
              const { width, height, head } = who;
              const spot = nameSpot(signs, position, who);
              const { name } = personBoxes(position);
              const line = lineUnder(position[0]);
              const plate = {
                x: name.x + (name.width - width) / 2,
                y:
                  'top' in spot ? line - spot.top : line - spot.bottom - height,
                width,
                height,
              };
              const at = `${id} ${position}`;
              assert.ok(
                signs.every(sign => area(sign, plate) === 0),
                at,
              );
              if ('bottom' in spot) moved++;
              const figure = {
                ...plate,
                y: line - head,
                height: head - BASELINE,
              };
              const hidden = area(plate, figure) / width;
              assert.ok(hidden <= HIDDEN.get(who)! + 0.01, at);
            }
        }
    assert.ok(moved > 0);
  });
});

describe('a sign', () => {
  it('reads at 7:1 in the light, and at 4.5:1 where a taken row dims it', () => {
    const tokens = readFileSync(
      new URL('../../../blip-ui/src/tokens.css', import.meta.url),
      'utf8',
    );
    const text = /--bui-nameplate-place-foreground: (#\w{6})/.exec(tokens)![1]!;
    const TAKEN = 0.68; // the brightness in TAKEN_FILTER
    for (const kind of ROOM_KINDS) {
      const ratio = (dim: number) =>
        contrast(lightOf(text, dim), lightOf(ROOM_SIGNS[kind].plate, dim));
      assert.ok(ratio(1) >= 7, `${kind} ${ratio(1)}`);
      assert.ok(ratio(TAKEN) >= 4.5, `${kind} ${ratio(TAKEN)}`);
    }
  });
});
