import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { LOGO, TITLE } from '../assets/manifest';
import { type Room, tallTitle, wideTitle } from './title-layout';

/** The menu's four lines and the line at the bottom, in stage pixels */
const MENU = 4 * 15;
const FICTION = 14;

const height = (width: number) => (width * LOGO.height) / LOGO.width;

// Windows of 1280 by 800, 1440 by 900, 1920 by 1080, 2560 by 1440, 3440 by
// 1440 and 1024 by 1366 at their scales
const ROOMS: readonly Room[] = [
  { columns: 426, rows: 266 },
  { columns: 411, rows: 257 },
  { columns: 480, rows: 270 },
  { columns: 640, rows: 360 },
  { columns: 860, rows: 360 },
  { columns: 341, rows: 455 },
];

describe('wideTitle', () => {
  it('is the approved picture on a stage of its native size', () => {
    assert.deepEqual(wideTitle({ columns: 320, rows: 214 }), {
      wall: 1,
      splash: { top: 38, width: 208 },
      menu: { top: 30, width: 139 },
      call: 138,
      lines: 98,
    });
  });

  for (const room of ROOMS)
    it(`covers the window and keeps everything apart: ${room.columns} by ${room.rows}`, () => {
      const { wall, splash, menu, call, lines } = wideTitle(room);
      assert.ok(TITLE.wide.width * wall >= room.columns);
      assert.ok(TITLE.wide.height * wall >= room.rows);
      assert.ok(menu.top > 0 && splash.top > 0);
      assert.ok(splash.width < room.columns);
      assert.ok(splash.top + height(splash.width) < call);
      assert.ok(menu.top + height(menu.width) < lines);
      assert.ok(lines + MENU < room.rows - FICTION);
    });
});

describe('tallTitle', () => {
  it('moves the menu down on high phones only, never far from the logo', () => {
    const lines = (rows: number) => tallTitle({ rows }).lines;
    assert.equal(lines(440), 196);
    assert.equal(lines(472), 196);
    assert.ok(lines(692) > 210);
    assert.equal(lines(800), lines(900));
  });
});
