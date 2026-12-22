import { useLayoutEffect, useRef } from 'react';

import { ART, artFor, type Sprite } from '../assets/art';
import { loadImage } from '../assets/load';
import {
  CELL,
  CELL_HEIGHT,
  MIN_DENSITY,
  type Size,
  sizeOf,
  type SpriteName,
  WALLS,
} from '../assets/manifest';
import type { Position, RoomKind } from '../lib/board';
import type { Incident } from '../lib/incident';
import { samePosition } from '../lib/rules';
import { artPx } from './sprite';
import { useTakenDots } from './switches';
import { buildingSize, CELLS_AT, type Wall, wallsOf } from './walls';

const EDGE = '#f4f0e6';
const OUTLINE = '#5c5470';
const BRICK = '#b5654a';
const GLASS = '#a5dcf7';
const SHADOW = 'rgb(52 40 96 / 0.22)';
const SIDE_SHADOW = 'rgb(52 40 96 / 0.16)';
const SUN = 'rgb(255 250 214 / 0.3)';

/** How far a window's light reaches front to back, in stage pixels: under the back and over the front wall, and beside a side wall */
const SUN_DEPTH = { across: 6, beside: 10 };

// Multiplied, so a floor keeps its material and its hue. Measured on the
// finished floors: about half the light, none near black
const TAKEN = '#acaebf';
const TAKEN_PATTERN = '#cfd0dc';

/** One art pixel */
const LINE = 1 / MIN_DENSITY;

/** The taken floor's weave repeats after this many stage pixels, a part of `CELL` but not of `CELL_HEIGHT` */
const PATTERN = 4;

interface Box extends Size {
  x: number;
  y: number;
}

// A room's floor, plaster and panelling, for what has no sprite yet
const TINTS: Record<
  RoomKind,
  readonly [floor: string, plaster: string, panel: string]
> = {
  meetingRoom: ['#4f6b85', '#cfd6e2', '#7f93b3'],
  openSpace: ['#77797b', '#dcdcd6', '#8c8f99'],
  lounge: ['#a7785e', '#e6d6c8', '#a7785e'],
  kitchen: ['#ece9e0', '#ecdcb4', '#c89a5a'],
  reception: ['#e6d6b4', '#efe3c9', '#b48a5a'],
  bossOffice: ['#7a6249', '#d9cdb8', '#7a6249'],
  designStudio: ['#c9a57a', '#e3d4e8', '#9a78a8'],
  phoneBooth: ['#a06a3c', '#cfe0da', '#6f9c8c'],
  hallway: ['#b8b4aa', '#e2e0da', '#9a958a'],
  itCorner: ['#6c747c', '#d3d9de', '#5f6b78'],
  serverRoom: ['#59616c', '#c9ced6', '#4f5866'],
};

type Images = ReadonlyMap<string, HTMLImageElement>;

/** Draws in stage pixels; a sprite's image pixels land one to one on the canvas */
const pen = (context: CanvasRenderingContext2D, images: Images) => {
  const block = (fill: string, { x, y, width, height }: Box) => {
    context.fillStyle = fill;
    context.fillRect(x, y, width, height);
  };
  const sprite = (art: Sprite, name: SpriteName, x: number, y: number) => {
    const image = images.get(art.image.src);
    const { box } = art;
    const { width, height } = sizeOf(name);
    if (image)
      context.drawImage(
        image,
        box.x,
        box.y,
        box.width,
        box.height,
        x,
        y,
        width,
        height,
      );
  };
  const inside = (clip: Box, draw: () => void) => {
    context.save();
    context.beginPath();
    context.rect(clip.x, clip.y, clip.width, clip.height);
    context.clip();
    draw();
    context.restore();
  };
  return { block, sprite, inside };
};

type Pen = ReturnType<typeof pen>;

/** A piece of wall drawn in code while its sprite is missing, `box` the whole piece */
const plainWall = ({ block }: Pen, name: Wall['sprite'], box: Box) => {
  const [, piece, room] = name.split('/');
  const [, plaster, panel] = TINTS[(room as RoomKind) ?? 'hallway'];
  const band = (fill: string, top: number, height: number) =>
    block(fill, { ...box, y: box.y + top, height });
  switch (piece) {
    case 'back':
      band(plaster, 0, 15);
      band('#f6f2ea', 15, 1);
      band(panel, 16, 13);
      band('#8a7a66', 29, 3);
      return;
    case 'inside':
      band(plaster, 0, 6);
      band('#8a7a66', 6, 2);
      return;
    case 'back-window':
      block('#e9edf2', { x: box.x + 5, y: box.y + 3, width: 14, height: 10 });
      block(GLASS, { x: box.x + 6, y: box.y + 4, width: 5.5, height: 8 });
      block(GLASS, { x: box.x + 12.5, y: box.y + 4, width: 5.5, height: 8 });
      return;
    case 'side-window':
      block(GLASS, box);
      return;
    case 'front':
    case 'front-window':
    case 'front-entrance':
      band(BRICK, 0, box.height);
      band(EDGE, 0, WALLS.top);
      if (piece === 'front-window') band(GLASS, WALLS.top + 1, 5);
      return;
    default:
      block(EDGE, box);
  }
};

const isDown = (name: Wall['sprite']) => name.startsWith('wall/side');

const drawWall = (draw: Pen, wall: Wall) => {
  const { sprite: name, from, cut, ...box } = wall;
  const down = isDown(name);
  const whole = {
    ...sizeOf(name),
    x: box.x - (down ? 0 : from),
    y: box.y - (down ? from : 0),
  };
  const art = artFor(name);
  draw.inside(box, () => {
    if (art) draw.sprite(art, name, whole.x, whole.y);
    else plainWall(draw, name, whole);
  });
  if (!cut) return;
  const end = cut === 'end';
  draw.block(
    OUTLINE,
    down
      ? { ...box, y: end ? box.y + box.height - LINE : box.y, height: LINE }
      : { ...box, x: end ? box.x + box.width - LINE : box.x, width: LINE },
  );
};

const isFace = ({ sprite }: Wall) => /^wall\/(back|inside)/.test(sprite);

const drawShadow = ({ block }: Pen, { sprite, ...box }: Wall) => {
  if (/^wall\/(back|inside)\//.test(sprite))
    block(SHADOW, { ...box, y: box.y + box.height, height: 1.5 });
  if (isDown(sprite))
    block(SIDE_SHADOW, { ...box, x: box.x + box.width, width: 1 });
};

/** What the marks do to the floor, under furniture, figures and walls */
interface FloorMarks {
  /** Cells of a row or column someone holds */
  taken: readonly Position[];
  /** Taken floor has dots besides being darker */
  dots: boolean;
}

/**
 * Taken floor: less light and, for whoever asks for it (`useTakenDots`),
 * a quiet weave of art pixels, counted from the building's first cell, so
 * it runs on from one to the next
 */
const drawTaken = (
  context: CanvasRenderingContext2D,
  box: Box,
  dots: boolean,
) => {
  const { block } = pen(context, new Map());
  context.save();
  context.globalCompositeOperation = 'multiply';
  block(TAKEN, box);
  const step = PATTERN / 2;
  const before = (box.y - CELLS_AT.y) / step;
  for (let y = 0; dots && y < box.height; y += step)
    for (
      let x = (before + y / step) % 2 ? step : 0;
      x < box.width;
      x += PATTERN
    )
      block(TAKEN_PATTERN, { x: box.x + x, y: box.y + y, width: 1, height: 1 });
  context.restore();
};

const drawBuilding = (
  context: CanvasRenderingContext2D,
  { board }: Incident,
  images: Images,
  { taken, dots }: FloorMarks,
) => {
  const { size, cells, rooms, entrance } = board;
  const { width, height } = buildingSize(size);
  const front = CELLS_AT.y + size * CELL_HEIGHT;
  const walls = wallsOf(board);
  const draw = pen(context, images);
  const kinds = new Map(rooms.map(room => [room.id, room.kind]));

  const floor = (kind: RoomKind, x: number, y: number) => {
    const name = `floor/${kind}` as const;
    const art = artFor(name);
    if (art) draw.sprite(art, name, x, y);
    else draw.block(TINTS[kind][0], { x, y, width: CELL, height: CELL_HEIGHT });
  };

  context.setTransform(MIN_DENSITY, 0, 0, MIN_DENSITY, 0, 0);
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, width, height);

  for (const { position, room } of cells.flat()) {
    const [row, column] = position;
    const x = CELLS_AT.x + (column - 1) * CELL;
    const y = CELLS_AT.y + (row - 1) * CELL_HEIGHT;
    const kind = kinds.get(room)!;
    floor(kind, x, y);
    // The floor runs on through the entrance, whose gap is transparent
    if (row === entrance[0] && column === entrance[1])
      draw.inside({ x, y: front, width: CELL, height: height - front }, () =>
        floor(kind, x, front),
      );
  }

  for (const { position, window } of cells.flat()) {
    if (!window) continue;
    const [row, column] = position;
    const x = CELLS_AT.x + (column - 1) * CELL;
    const y = CELLS_AT.y + (row - 1) * CELL_HEIGHT;
    // Light falls in as steps of whole pixels, away from its window. Towards
    // the player it is as foreshortened as the floor's tiles
    if (row === 1 || row === size)
      for (let step = 0; step < SUN_DEPTH.across; step++)
        draw.block(
          SUN,
          row === 1
            ? { x: x + 5 + step, y: y + 14 + step, width: 12, height: 1 }
            : {
                x: x + 5 - step / 2,
                y: front - 1 - step,
                width: 14,
                height: 1,
              },
        );
    else
      for (let step = 0; step < 8; step++)
        draw.block(SUN, {
          x: column === 1 ? x + step : x + CELL - 1 - step,
          y: y + 5 + step / 2,
          width: 1,
          height: SUN_DEPTH.beside,
        });
  }

  const floorOf = ([row, column]: Position): Box => ({
    x: CELLS_AT.x + (column - 1) * CELL,
    y: CELLS_AT.y + (row - 1) * CELL_HEIGHT,
    width: CELL,
    height: samePosition([row, column], entrance)
      ? height - CELLS_AT.y - (row - 1) * CELL_HEIGHT
      : CELL_HEIGHT,
  });
  for (const position of taken) drawTaken(context, floorOf(position), dots);

  // Shadows go over the faces, which a wall running front to back shades
  // too, and under the edges
  for (const wall of walls.filter(isFace)) drawWall(draw, wall);
  for (const wall of walls) drawShadow(draw, wall);

  for (const wall of walls) {
    if (isFace(wall)) continue;
    if (wall.sprite !== 'wall/front-entrance' || artFor(wall.sprite)) {
      drawWall(draw, wall);
      continue;
    }
    const jamb = (CELL - WALLS.door) / 2;
    drawWall(draw, { ...wall, width: jamb, cut: 'end' });
    drawWall(draw, {
      ...wall,
      x: wall.x + CELL - jamb,
      width: jamb,
      from: CELL - jamb,
      cut: 'start',
    });
  }

  const corner = { width: WALLS.top, height: WALLS.top };
  for (const x of [0, width - WALLS.top])
    for (const y of [0, front]) draw.block(EDGE, { x, y, ...corner });

  for (const line of [
    { x: 0, y: 0, width, height: LINE },
    { x: 0, y: height - LINE, width, height: LINE },
    { x: 0, y: 0, width: LINE, height },
    { x: width - LINE, y: 0, width: LINE, height },
  ])
    draw.block(OUTLINE, line);
};

/** The images the floors and walls are cut from */
const SOURCES = [
  ...new Set(
    Object.entries(ART).flatMap(([name, art]) =>
      /^(floor|wall)\//.test(name) ? [art.image.src] : [],
    ),
  ),
];

/**
 * The building the board plays in: floors, walls, their shadows and the
 * light the windows let in. One backdrop behind the whole grid, so every
 * figure and piece of furniture stands in front of every wall. Drawing
 * only: the cursor, the screen reader and the hints never reach it.
 *
 * A canvas of one pixel per art pixel, not a box per piece: where an art
 * pixel is a fraction of a CSS one (1.14 px on a Pixel 7) neighbouring
 * boxes showed a hairline between them
 */
export const Building = ({
  incident,
  taken,
}: Omit<FloorMarks, 'dots'> & { incident: Incident }) => {
  const dots = useTakenDots();
  const canvas = useRef<HTMLCanvasElement>(null);
  const loaded = useRef(new Map<string, HTMLImageElement>());
  const { width, height } = buildingSize(incident.board.size);

  useLayoutEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    let live = true;
    const images = loaded.current;
    const draw = () => drawBuilding(context, incident, images, { taken, dots });
    draw();
    for (const src of SOURCES.filter(name => !images.has(name)))
      loadImage(src)
        .then(image => {
          if (!live) return;
          images.set(src, image);
          draw();
        })
        // Without its image a floor or wall stays undrawn, the board still plays
        .catch(() => {});
    return () => {
      live = false;
    };
  }, [incident, taken, dots]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      data-slot="building"
      width={width * MIN_DENSITY}
      height={height * MIN_DENSITY}
      className="pointer-events-none absolute top-0 left-0 [image-rendering:pixelated]"
      style={{ width: artPx(width), height: artPx(height) }}
    />
  );
};
