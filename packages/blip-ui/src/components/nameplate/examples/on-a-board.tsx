import type { CSSProperties } from 'react';

import { px } from '../../../foundations/pixel';
import { Nameplate, nameplateSize } from '../nameplate';

const CELL = 28;
const COLUMNS = 4;
const FLOOR = 56;

const SIGN = 'Kitchen';
const SIGN_LETTERS = 4;
const sign = nameplateSize(SIGN, { variant: 'place', letters: SIGN_LETTERS });

const PEOPLE = [
  { name: 'Leni', column: 0 },
  { name: 'Nadia', column: 1 },
  { name: 'Yoghurt', column: 3, target: true },
];

/**
 * Plates over a scene: a room's sign, placed by its size before it is drawn,
 * in the room's own colour, and names no wider than their cells, on light
 * badges so nobody takes them for a room
 */
export function OnABoard() {
  return (
    <figure
      aria-label="The kitchen, with Leni, Nadia and the yoghurt"
      className="relative bg-(--bui-empty)"
      style={{ width: px(CELL * COLUMNS), height: px(FLOOR) }}
    >
      {PEOPLE.map(({ name, column, target }) => (
        <span
          key={name}
          className="absolute flex justify-center"
          style={{ left: px(CELL * column), width: px(CELL), top: px(16) }}
        >
          <Nameplate variant={target ? 'special' : 'badge'}>{name}</Nameplate>
        </span>
      ))}
      <span
        className="absolute"
        style={
          {
            left: px((CELL * COLUMNS - sign.width) / 2),
            top: px(FLOOR - sign.height - 2),
            width: px(sign.width),
            '--bui-nameplate-letters': px(SIGN_LETTERS),
            '--bui-nameplate-place': 'var(--bui-surface-light)',
            '--bui-nameplate-place-light': 'var(--bui-frame-dim)',
            '--bui-nameplate-place-shade': 'var(--bui-surface-shade)',
          } as CSSProperties
        }
      >
        <Nameplate variant="place">{SIGN}</Nameplate>
      </span>
    </figure>
  );
}
