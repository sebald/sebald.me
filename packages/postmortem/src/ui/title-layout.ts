import { TITLE } from '../assets/manifest';

export interface Room {
  columns: number;
  rows: number;
}

/**
 * The title as the user approved it: the wide one on a stage of 320 by
 * 214, everything from its top, the tall one on phones of 545 and 692 rows
 */
const WIDE = {
  splash: { top: 38, width: 208 },
  menu: { top: 30, width: 139 },
  call: 138,
  lines: 98,
} as const;

const TALL = {
  logo: { top: 90, width: 270 },
  call: 226,
  lines: 196,
} as const;

/** The rows of a 375 by 553 phone, where the menu's window has no room to spare */
const LOW = 472;

/** The tall title: on a higher phone the menu's window stands further from the logo, up to a gap that still ties them */
export const tallTitle = ({ rows }: Pick<Room, 'rows'>) => ({
  ...TALL,
  lines: TALL.lines + Math.max(0, Math.min(24, (rows - LOW) / 6)),
});

/**
 * Where the wide title's parts go, in stage pixels. A window larger than
 * the stage gives it more columns and rows, not a larger scale past 4x:
 * the logo and the distances grow with it, the text stays the size it has
 * on every other screen
 */
export const wideTitle = ({ columns, rows }: Room) => {
  const { width, height } = TITLE.wide;
  const grow = Math.min(columns / width, rows / height);
  const from = (rows - height * grow) / 2;
  const y = (top: number) => from + top * grow;
  return {
    /** The case wall covers the window, centred, its sides or its top and bottom cut off */
    wall: Math.max(columns / width, rows / height),
    splash: { top: y(WIDE.splash.top), width: WIDE.splash.width * grow },
    menu: { top: y(WIDE.menu.top), width: WIDE.menu.width * grow },
    call: y(WIDE.call),
    lines: y(WIDE.lines),
  };
};
