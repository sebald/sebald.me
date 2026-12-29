import { CELL, MIN_DENSITY, TALL_CELL } from '../assets/manifest';
import { artPixel, boardPixel } from './art-pixel';
import { buildingSize } from './walls';

/** A phone's page in CSS pixels, as high as its stage */
export interface TallPage {
  width: number;
  height: number;
  /** Device pixels per CSS pixel */
  dpr: number;
}

export interface TallBoard {
  /** CSS pixels per stage pixel of the board's art */
  art: number;
  /** Whether there is room for names under the faces */
  names: boolean;
  /** Whether the question stands over the building */
  heading: boolean;
  /** Whether the legend stands over the buttons: whole or not at all */
  legend: boolean;
  /** The height the statements need so that none shows less than it has to */
  needed: number;
}

/** The tall stage's width in stage pixels, whatever its height */
export const STAGE_WIDTH = 320;

/** By the building of every incident after Day One, whose cells are then as large on its smaller one */
const BUILDING = buildingSize(6);

/** What faces and buttons take of the page beside the building at most, in CSS pixels, without names and with them: up to 1.8 less in some incidents */
const BESIDE = { nameless: 92.1, named: 105 };

/** With less than this under a building as wide as the screen the names give way */
const NAMES_FROM = 180;

/** What the question over the building and the legend take of the list, in CSS pixels, with the wider room around the faces there */
export const HEADING = 60;

/** The legend's own line of that, 19.1 measured */
export const LEGEND = 19.5;

/** Under a small building the ghost's bubble needs this much, and so stands there before the question does */
const HEADING_FROM = 300;

/** The list calls a line cut by less than a pixel whole; only half of it, as the list rests on device pixels */
const ROUNDING = 0.5;

/** A statement of up to two lines of text */
const ONE_STATEMENT = 41;

/**
 * What the list needs so that every pick in all 50 incidents shows as many
 * whole statements as it did before the building filled a phone's width:
 * from a list so high then, it has to be so high now. Lines were 44 apart,
 * or 61.2 with three lines of text, and are 41 and 61.2. The incidents
 * decide where a step is, so these are measured and not a formula. Each row
 * from the width its statements break into lines like that; `above` is what
 * the page took beside building and list then, `loose` from `LOOSE_ROWS` on
 */
const BEFORE = [
  {
    width: 0,
    above: { tight: 153.7, loose: 288.1 },
    steps: [
      [43, 41],
      [60.2, 61.2],
      [87, 82],
      [104.2, 102.2],
      [131, 123],
      [148.2, 143.2],
      [166.4, 163.4],
      [175, 164],
      [193.7, 184.2],
      [210.4, 204.4],
      [219, 205],
      [236.2, 225.2],
      [254.4, 245.4],
      [263, 246],
      [280.2, 266.2],
    ],
  },
  {
    width: 375,
    above: { tight: 156.35, loose: 265.4 },
    steps: [
      [43, 41],
      [61.6, 61.2],
      [87, 82],
      [105.6, 102.2],
      [131, 123],
      [148.2, 143.2],
      [175, 164],
      [193.2, 184.2],
      [219, 205],
      [236.2, 225.2],
      [254.8, 245.4],
      [263, 246],
      [280.2, 266.2],
    ],
  },
  {
    width: 393,
    above: { tight: 156.75, loose: 265.8 },
    steps: [
      [43, 41],
      [61.6, 61.2],
      [87, 82],
      [105.6, 102.2],
      [131, 123],
      [148.2, 143.2],
      [175, 164],
      [193.2, 184.2],
      [219, 205],
      [236.2, 225.2],
      [263, 246],
      [280.2, 266.2],
    ],
  },
  {
    width: 428,
    above: { tight: 156.8, loose: 265.8 },
    steps: [
      [43, 41],
      [87, 82],
      [131, 123],
      [175, 164],
      [219, 205],
      [263, 246],
      [307, 287],
    ],
  },
] as const;

/** From so many stage rows on its lines stood wider apart */
const LOOSE_ROWS = 620;

/** `--art` as it was then: the least there is now */
const artBefore = ({ width, height, dpr }: TallPage) =>
  boardPixel({
    whole: artPixel({
      space: TALL_CELL,
      art: CELL,
      scale: width / STAGE_WIDTH,
      dpr,
      density: MIN_DENSITY,
    }),
    cell: CELL,
    width,
    height,
  });

const needOf = (page: TallPage) => {
  const { width, height } = page;
  // A part of a pixel may be missing from the stage's width
  const row = BEFORE.findLast(({ width: from }) => width > from - 0.5)!;
  const rows = (height * STAGE_WIDTH) / width;
  const above = rows > LOOSE_ROWS - 0.5 ? row.above.loose : row.above.tight;
  const list = height - artBefore(page) * BUILDING.height - above;
  const step = row.steps.findLast(([from]) => list >= from);
  return Math.max(ONE_STATEMENT, step?.[1] ?? 0);
};

/** A browser's bars are up to about 56 CSS pixels high; more is another window */
const BARS = 60;

/** The height the statements get under a board drawn with that `art` */
export const listRoom = ({
  height,
  art,
  names,
}: Pick<TallPage, 'height'> & Pick<TallBoard, 'art' | 'names'>) =>
  height - art * BUILDING.height - (names ? BESIDE.named : BESIDE.nameless);

/** Whether the list can spare the question's room, also once the browser's bars are back: the board stays as it opened (`keepsBoard`) */
const sparesHeading = (page: TallPage, art: number, names: boolean) => {
  const row = page.width / STAGE_WIDTH;
  for (let lower = 0; lower <= BARS; lower += row) {
    const height = page.height - lower;
    if (
      listRoom({ height, art, names }) - HEADING <
      needOf({ ...page, height })
    )
      return false;
  }
  return true;
};

const drawn = (page: TallPage, size: number) => {
  const { width, height } = page;
  const full = width / BUILDING.width;
  const names = height - full * BUILDING.height > NAMES_FROM;
  const spare = listRoom({ height, art: full, names }) - needOf(page);
  const art = Math.max(
    full - Math.max(0, -spare - ROUNDING) / BUILDING.height,
    artBefore(page),
  );
  if (size < 6) {
    const under = height - art * buildingSize(size).height;
    return { art, names: true, heading: under > HEADING_FROM };
  }
  return { art, names, heading: sparesHeading(page, art, names) };
};

/**
 * The tall board: its building, outer walls included, fills the page's
 * width, or is as much narrower as it takes for no incident to show fewer
 * whole statements than it did before that. Its cells are never smaller
 * than they were. Day One's (`size` 4) has cells as large on a smaller building.
 * An open board stays as `opened` made it (`keepsBoard`); only what the
 * statements need and spare follows the page as it is now
 */
export const tallBoard = (
  page: TallPage,
  size = 6,
  opened = page,
): TallBoard => {
  const board = drawn(opened, size);
  const needed = needOf(page);
  // Day One's bubble needs that room (`HEADING_FROM`)
  const sparesLegend =
    size >= 6 && listRoom({ height: page.height, ...board }) - LEGEND >= needed;
  return { ...board, needed, legend: board.heading || sparesLegend };
};

/** Whether the building stays as it is on a page that changes under an open board: it would move under the player's finger */
export const keepsBoard = (decided: TallPage, now: TallPage) =>
  decided.width === now.width &&
  decided.dpr === now.dpr &&
  Math.abs(decided.height - now.height) <= BARS;
