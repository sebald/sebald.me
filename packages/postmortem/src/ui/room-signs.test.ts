import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { ATLAS_BOXES } from '../assets/atlas';
import { BASELINE, CELL, CELL_HEIGHT, WALLS } from '../assets/manifest';
import { contrast, luminance, readPicture } from '../assets/read-picture';
import { INCIDENT_FILES } from '../incidents';
import {
  type Board,
  type Position,
  ROOM_KINDS,
  type RoomId,
  type RoomKind,
} from '../lib/board';
import { isPerson } from '../lib/cast';
import { parseIncident } from '../lib/incident';
import { figureName } from './figure-name';
import {
  area,
  type Box,
  nameSpot,
  personBoxes,
  ROOM_SIGNS,
  type RoomSign,
  roomSignsOf,
  roomsWithoutSign,
  SIGN_LETTERS,
  signLetters,
  signSize,
} from './room-signs';
import { isSeat, standOf } from './stand';
import { CELLS_AT, wallsOf } from './walls';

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
    doors = [],
  }: {
    entrance?: number;
    windows?: readonly number[];
    desks?: readonly Position[];
    /** Columns with a door from row 2 to row 3 */
    doors?: readonly number[];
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
    doors: doors.map(column => [
      [2, column],
      [3, column],
    ]),
    entrance: [size, entrance],
  } as unknown as Board;
};

const signOf = (board: Board, room: string, people: readonly Position[] = []) =>
  roomSignsOf(board, people).find(sign => sign.room === room)!;

const { height: HEIGHT } = signSize('kitchen');
const middle = ({ x, width }: Box) => x + width / 2;
const lineUnder = (row: number) => CELLS_AT.y + row * CELL_HEIGHT;
const centre = ({ y, height }: Box) => y + height / 2;
const onInnerWall = (sign: Box, row: number) =>
  Math.abs(centre(sign) - lineUnder(row) + WALLS.inside.rise - WALLS.top / 2) <
  0.01;

/** The plates of their names, as high as the board ever has them */
const STANDING = { width: 23, height: 7.5 };
const LYING = { width: 17, height: 7.5 };
const THING = { width: 24, height: 7 };

/** Where a sign's letters end: Fira Code's baseline in a plate, of their size */
const lettersEnd = ({ y, letters }: Pick<RoomSign, 'y' | 'letters'>) =>
  y + 1.185 * letters;

describe('where a sign hangs', () => {
  const two = boardOf(['KKKK', 'KKKK', 'OOOO', 'OOOO'], { entrance: 4 });

  it('is centred on the white edge of the wall under its room, in every incident', () => {
    for (const letters of [3, SIGN_LETTERS, 5.1])
      for (const { id, board, solution } of incidents)
        for (const people of crowds(board, solution.values()))
          for (const sign of roomSignsOf(board, people, [letters])) {
            const edge = wallsOf(board).find(
              ({ sprite, x, y, width, height }) =>
                (sprite === 'wall/top' || sprite.startsWith('wall/front')) &&
                middle(sign) >= x &&
                middle(sign) <= x + width &&
                Math.abs(y + WALLS.top / 2 - centre(sign)) < 0.01 &&
                height >= WALLS.top,
            );
            assert.ok(edge, `${id} ${sign.kind} is on no wall`);
            const row = Math.round((edge.y - CELLS_AT.y) / CELL_HEIGHT);
            for (const { position, room } of board.cells[row - 1]!) {
              const { x, width } = cellBox(position);
              const isOver = sign.x < x + width && x < sign.x + sign.width;
              assert.ok(!isOver || room === sign.room, `${id} ${sign.kind}`);
            }
          }
  });

  it('is the wall under the last strip of floor, in the middle', () => {
    const sign = signOf(two, 'K');
    assert.ok(onInnerWall(sign, 2));
    assert.ok(Math.abs(middle(sign) - (CELLS_AT.x + 2 * CELL)) <= 0.5);
  });

  it('has the same middle when it is smaller', () => {
    const [full, small] = [4, 3].map(letters =>
      roomSignsOf(two, [], [letters]).find(({ room }) => room === 'K')!,
    );
    assert.ok(small!.width < full!.width);
    assert.ok(Math.abs(centre(small!) - centre(full!)) < 0.01);
  });

  it('is the white edge of the front wall where the room reaches it, however large it is', () => {
    for (const letters of [3, SIGN_LETTERS]) {
      const [sign] = roomSignsOf(two, [], [letters]).filter(
        ({ room }) => room === 'O',
      );
      assert.ok(Math.abs(centre(sign!) - lineUnder(4) - WALLS.top / 2) < 0.01);
    }
  });

  it('is the lower of two walls', () => {
    const steps = boardOf(['KKKK', 'KKOO', 'OOOO', 'OOOO']);
    assert.ok(onInnerWall(signOf(steps, 'K'), 2));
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
      assert.ok(onInnerWall(sign, 2));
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
    assert.ok(onInnerWall(sign, 2));
    assert.ok(middle(sign) < CELLS_AT.x + CELL);
    const spot = nameSpot([sign], [2, 1], STANDING);
    const foot = lineUnder(2) - spot.top;
    assert.ok(Math.abs(foot - sign.y - sign.height) < 0.01, 'under the sign');
  });

  it('is beside a door', () => {
    const rows = ['KKKK', 'KKKK', 'OOOO', 'OOOO'];
    const sign = signOf(boardOf(rows, { doors: [2, 3] }), 'K');
    const doorway = (column: number): Box => ({
      x: cellBox([3, column]).x + 7,
      y: lineUnder(2) - WALLS.inside.rise,
      width: 10,
      height: 11,
    });
    for (const column of [2, 3]) assert.equal(area(sign, doorway(column)), 0);
  });

  it('is nowhere when the entrance or a window leaves too little', () => {
    const rows = ['OOOO', 'OOOO', 'OOOO', 'ROOO'];
    const wider = ['OOOO', 'OOOO', 'OOOO', 'RROO'];
    const reception = (board: Board) =>
      roomsWithoutSign(board).includes('R' as RoomId);
    assert.equal(reception(boardOf(wider, { entrance: 4 })), false);
    assert.equal(reception(boardOf(rows, { entrance: 1 })), true);
    assert.equal(
      reception(boardOf(wider, { entrance: 4, windows: [2] })),
      true,
    );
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

describe('what the signs hide with a case solved', async () => {
  const atlases = [
    { boxes: ATLAS_BOXES['pixel-figures'], file: 'atlas/pixel-figures.webp' },
    { boxes: ATLAS_BOXES['pixel-objects'], file: 'atlas/pixel-objects.webp' },
  ];
  const pictures = await Promise.all(
    atlases.map(async ({ boxes, file }) => ({
      boxes,
      picture: await readPicture(file),
    })),
  );

  /** A face in a figure, in stage pixels from the top of their hair and to each side of their middle: not hair that hangs out beside it */
  const FACE = { from: 4, to: 13, half: 5 };
  /** Leni and the objects are lower */
  const UPRIGHT = 20;

  type Point = readonly [x: number, y: number];

  /** Everyone at their place in the solution, by the pixels they are drawn with */
  const drawn = incidents.flatMap(({ id, board, solution, cast, target }) => {
    const figures = cast.map(({ id: who, character }) => {
      const position = solution.get(who)!;
      const seat =
        board.furniture
          .filter(({ cells }) =>
            cells.some(cell => `${cell}` === `${position}`),
          )
          .map(({ type }) => type)
          .find(isSeat) ?? null;
      const name = figureName(character, who === target, seat);
      const { boxes, picture } = pictures.find(({ boxes }) => name in boxes)!;
      const box = boxes[name]!;
      const { width, height, bottom } = standOf(name, box, seat);
      const left = middle(cellBox(position)) - width / 2;
      const top = lineUnder(position[0]) - bottom - height;
      const points: Point[] = [];
      for (let y = 0; y < box.height; y++)
        for (let x = 0; x < box.width; x++) {
          const at = (box.y + y) * picture.width + box.x + x;
          if (picture.data[at * 4 + 3]! > 60)
            points.push([
              left + ((x + 0.5) / box.width) * width,
              top + ((y + 0.5) / box.height) * height,
            ]);
        }
      return {
        who,
        points,
        person: isPerson(character),
        at: middle(cellBox(position)),
      };
    });
    return [{ id, board, people: [...solution.values()], figures }];
  });

  // The board's and the kit's pixels in CSS pixels, as measured
  for (const [screen, stage] of [
    ['360 by 640', { tall: true, scale: 1.125, art: 2.37 }],
    ['390 by 844', { tall: true, scale: 1.219, art: 2.6 }],
    ['776 by 500', { tall: false, scale: 2.275, art: 2 }],
    ['1280 by 800', { tall: false, scale: 3.5, art: 4 }],
  ] as const)
    it(`is an eighth of a person at most and no face, at ${screen}`, () => {
      for (const { id, board, people, figures } of drawn) {
        const signs = roomSignsOf(board, people, signLetters(stage));
        for (const { who, points, person, at } of figures) {
          const hidden = points.filter(([x, y]) =>
            signs.some(sign => area(sign, { x, y, width: 0.01, height: 0.01 })),
          );
          const share = hidden.length / points.length;
          const ys = points.map(([, y]) => y);
          const head = Math.min(...ys);
          const onFace = ([x, y]: Point) =>
            y > head + FACE.from &&
            y < head + FACE.to &&
            Math.abs(x - at) < FACE.half;
          assert.ok(
            !person || Math.max(...ys) - head < UPRIGHT || !hidden.some(onFace),
            `${id} ${who}’s face`,
          );
          // INC-034's inbox is on the only wall its room has for “Reception”
          assert.ok(
            share <= (person ? 1 / 8 : 0.6),
            `${id} ${who}: ${Math.round(share * 100)} %`,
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
    const away: Position = [1, 2];
    assert.deepEqual(nameSpot(signs, away, STANDING), { top: 1.5 });
    assert.deepEqual(nameSpot(signs, away, LYING), { top: 1.5 });
  });

  it('is right under a sign in its way, as far as the bricks reach', () => {
    const sign = signs.find(({ kind }) => kind === 'serverRoom');
    for (const who of [STANDING, LYING]) {
      const { top } = nameSpot(signs, overASign, who);
      const foot = Math.min(
        sign!.y + sign!.height - lineUnder(6),
        WALLS.top + WALLS.front - who.height,
      );
      assert.ok(Math.abs(top + foot) < 0.01);
    }
  });

  it('is under them where the name is too short to touch the sign', () => {
    const { x, width } = personBoxes([6, 1]).name;
    const beside = { ...signs[0]!, x: x + width - 4, y: lineUnder(6) };
    assert.deepEqual(nameSpot([beside], [6, 1], { ...STANDING, width: 14 }), {
      top: 1.5,
    });
  });

  it('is never on a sign’s letters nor over the feet above it, in any incident', () => {
    let moved = 0;
    for (const letters of [3, 5])
      for (const { id, board, solution } of incidents)
        for (const people of crowds(board, solution.values())) {
          const signs = roomSignsOf(board, people, [letters]);
          for (const position of people)
            for (const who of [STANDING, LYING, THING]) {
              const { width, height } = who;
              const { top } = nameSpot(signs, position, who);
              const { name } = personBoxes(position);
              const plate = {
                x: name.x + (name.width - width) / 2,
                y: lineUnder(position[0]) - top,
                width,
                height,
              };
              const at = `${id} ${position}`;
              assert.ok(
                signs.every(
                  sign =>
                    area(sign, plate) < 0.01 || plate.y >= lettersEnd(sign),
                ),
                at,
              );
              assert.ok(top <= BASELINE, at);
              if (top < 0) moved++;
            }
        }
    assert.ok(moved > 0);
  });
});

describe('a name over the front wall', () => {
  // As on the screens above, the kit's letters for a name: 9 on a phone, 5 else
  for (const [screen, stage] of Object.entries({
    '360 by 640': { tall: true, scale: 1.125, art: 2.37 },
    '390 by 844': { tall: true, scale: 1.219, art: 2.6 },
    '360 by 640, a large cast': { tall: true, scale: 1.125, art: 2 },
    '1280 by 800': { tall: false, scale: 3.5, art: 4 },
  }))
    it(`stays on the building and off the sign's letters, at ${screen}`, () => {
      const letters = ((stage.tall ? 9 : 5) * stage.scale) / stage.art;
      const plate = { width: 23, height: letters * 1.7 };
      let under = 0;
      for (const { id, board } of incidents)
        for (let column = 1; column <= board.size; column++) {
          const position: Position = [board.size, column];
          const signs = roomSignsOf(board, [position], signLetters(stage));
          const y =
            lineUnder(board.size) - nameSpot(signs, position, plate).top;
          const foot = lineUnder(board.size) + WALLS.top + WALLS.front;
          // At most its rim is under the faces below, never its letters
          assert.ok(lettersEnd({ y, letters }) <= foot, `${id} ${position}`);
          assert.ok(y + plate.height <= foot + 1.5, `${id} ${position}`);
          const x = cellBox(position).x + (CELL - plate.width) / 2;
          const box = { ...plate, x, y };
          for (const sign of signs) {
            if (area(sign, box) === 0) continue;
            under++;
            assert.ok(y >= lettersEnd(sign), `${id} ${position}`);
          }
        }
      assert.ok(under > 0);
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
