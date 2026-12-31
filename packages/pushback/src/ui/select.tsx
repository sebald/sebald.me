'use client';

import {
  Heading,
  Legend,
  ScreenTitle,
  Stamp,
  stampSize,
  useReducedMotion,
  useKeys,
  usePixels,
} from '@sebald/blip-ui';
import { useState } from 'react';

import { LOOKS, type Look } from '../lib/characters';
import { ROLE_LABELS, ROLES, type Role } from '../lib/lines';
import { PLAYER_SHEETS } from '../lib/sprites';
import { Call, useCallWords } from './call';
import { Controls, useBack } from './controls';
import { Backdrop } from './frame';
import { Guard } from './guard';
import { Middle } from './middle';
import { PALETTE } from './palette';
import { ArenaPortrait } from './portrait';
import { Stage, TALL_BAR, px } from './stage';
import { cn, cva } from './styles.utils';
import { useSfx } from './use-sound';

const FACE = { wide: 48, tall: 72 } as const;

const PLACE = {
  grid: { x: 10, y: 40, gap: { column: 10, row: 4 } },
  frame: 2,
  column: { x: 198, width: 112 },
  feet: 104,
} as const;

const TALL_PLACE = {
  ...PLACE,
  grid: { ...PLACE.grid, x: 36, y: 0 },
  column: { x: 24, width: 272 },
  caption: 186,
  height: 290,
  above: 44,
  below: 18,
} as const;

const tallTop = (rows: number, scale: number) =>
  Math.max(
    TALL_PLACE.above,
    Math.round(
      TALL_PLACE.above +
        (rows -
          TALL_BAR / scale -
          TALL_PLACE.below -
          TALL_PLACE.above -
          TALL_PLACE.height) /
          2,
    ),
  );

const styles = {
  /** Words to press: at least a thumb's size, steady and brighter once pointed at */
  start: cva({
    base: [
      'relative left-1/2 flex min-h-11 w-max -translate-x-1/2 cursor-pointer items-center justify-center outline-none [--blink-low:0]',
      'mt-[calc(var(--px)*4)] px-[calc(var(--px)*4)] tall:mt-[calc(var(--px)*8)]',
      'hover:brightness-110 hover:**:animate-none focus-visible:bui-focus focus-visible:**:animate-none',
    ],
  }),
  tile: cva({
    base: 'relative block cursor-pointer bg-(--pb-fill) outline-none focus-visible:bui-focus',
  }),
  role: cva({
    base: 'absolute text-center text-[0.75em] font-semibold',
    variants: {
      // An idle role's name is still read: muted, over 4.5:1, not dim
      active: { true: 'text-(--pb-heading)', false: 'text-(--pb-muted)' },
    },
  }),
};

interface SelectScreenProps {
  shipped: Partial<Record<Role, Look>>;
  onConfirm: (role: Role, look: Look) => void;
  onBack: () => void;
}

interface Cursor {
  column: number;
  row: number;
}

interface SelectContentProps {
  shipped: Partial<Record<Role, Look>>;
  cursor: Cursor;
  setCursor: (update: Cursor | ((prev: Cursor) => Cursor)) => void;
  onConfirm: (role: Role, look: Look) => void;
  back: ReturnType<typeof useBack>;
}

export const SelectScreen = ({
  shipped,
  onConfirm,
  onBack,
}: SelectScreenProps) => {
  const [cursor, setCursor] = useState<Cursor>({ column: 0, row: 0 });
  const back = useBack(onBack);
  return (
    <Stage label="Pushback, pick a role">
      <SelectContent
        shipped={shipped}
        cursor={cursor}
        setCursor={setCursor}
        onConfirm={onConfirm}
        back={back}
      />
    </Stage>
  );
};

const SelectContent = ({
  shipped,
  cursor,
  setCursor,
  onConfirm,
  back,
}: SelectContentProps) => {
  const effect = useSfx();
  const role = ROLES[cursor.column]!;
  const look: Look = cursor.row === 0 ? 'a' : 'b';
  const sheet = PLAYER_SHEETS[role][look];
  const reduced = useReducedMotion();
  const words = useCallWords('to start');

  const move = (dc: number, dr: number) => {
    effect('cursor');
    setCursor(({ column, row }) => ({
      column: (column + dc + ROLES.length) % ROLES.length,
      row: (row + dr + 2) % 2,
    }));
  };

  const play = () => {
    effect('confirm');
    onConfirm(role, look);
  };

  useKeys({
    ArrowLeft: () => move(-1, 0),
    a: () => move(-1, 0),
    ArrowRight: () => move(1, 0),
    d: () => move(1, 0),
    ArrowUp: () => move(0, -1),
    w: () => move(0, -1),
    ArrowDown: () => move(0, 1),
    s: () => move(0, 1),
    Enter: play,
    ' ': play,
  });

  const { tall, rows, scale } = usePixels();
  const place = tall
    ? {
        ...TALL_PLACE,
        grid: { ...TALL_PLACE.grid, y: tallTop(rows, scale) },
      }
    : PLACE;
  const face = FACE[tall ? 'tall' : 'wide'];
  const tile = face + place.frame * 2;
  const step = {
    x: tile + place.grid.gap.column,
    y: tile + place.grid.gap.row,
  };

  return (
    <>
      <Backdrop />

      <ScreenTitle>Pick a role</ScreenTitle>

      <Middle>
        <div>
          {ROLES.map((r, column) => (
            <span key={r}>
              <span
                className={styles.role({ active: r === role })}
                style={{
                  left: px(place.grid.x + column * step.x),
                  width: px(tile),
                  top: px(place.grid.y + 2 * step.y + 2),
                }}
              >
                {ROLE_LABELS[r]}
              </span>
              {(['a', 'b'] as const).map((l, row) => {
                const active = column === cursor.column && row === cursor.row;
                const stamped = shipped[r] === l;
                // Lit, not blinking: only the call does, two would compete
                const frame = active ? PALETTE.goldLight : PALETTE.frameDim;
                return (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={active}
                    aria-label={[
                      ROLE_LABELS[r],
                      LOOKS[r][l].name,
                      stamped && 'shipped',
                    ]
                      .filter(Boolean)
                      .join(', ')}
                    className={cn(styles.tile(), 'absolute')}
                    style={{
                      left: px(place.grid.x + column * step.x + place.frame),
                      top: px(place.grid.y + row * step.y + place.frame),
                      boxShadow: `0 0 0 ${px(place.frame)} ${frame}, 0 0 0 ${px(place.frame + 1)} ${PALETTE.ink}`,
                    }}
                    onClick={() => {
                      if (active) return;
                      effect('cursor');
                      setCursor({ column, row });
                    }}
                  >
                    <ArenaPortrait
                      who={PLAYER_SHEETS[r][l]}
                      size={face}
                      cut="head"
                    />
                    {stamped && (
                      <Stamp
                        word="SHIPPED"
                        size="large"
                        className="absolute"
                        style={{
                          left: px(
                            (face - stampSize('SHIPPED', 'large').width) / 2,
                          ),
                          bottom: 0,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </span>
          ))}
        </div>

        {!tall && (
          <Guard
            key={sheet}
            who={sheet}
            x={place.column.x + place.column.width / 2}
            feet={place.grid.y + place.feet}
            still={reduced}
          />
        )}
        <div
          className="absolute text-center"
          style={{
            left: px(place.column.x),
            width: px(place.column.width),
            top: px(
              place.grid.y + (tall ? TALL_PLACE.caption : 2 * step.y + 2),
            ),
          }}
        >
          <Heading level={3} className="text-[0.85em]">
            {LOOKS[role][look].name}
            <span className="font-normal text-(--pb-muted)">
              {' · '}
              {ROLE_LABELS[role]}
            </span>
          </Heading>
          <p className="m-0 mt-[calc(var(--px)*2)] text-[0.75em] leading-snug text-balance text-(--pb-text)">
            {LOOKS[role][look].quip}
          </p>
          <button
            type="button"
            aria-label={`${words.join(' ')} as ${LOOKS[role][look].name}, ${ROLE_LABELS[role]}`}
            className={styles.start()}
            onClick={play}
          >
            <Call words={words} />
          </button>
        </div>
      </Middle>

      <Legend
        keys={[
          ['←→', 'role'],
          ['↑↓', 'look'],
          ['M', 'sound'],
        ]}
        touch="Tap a face to choose"
      />
      <Controls escape={{ kind: 'back', onPress: back }} />
    </>
  );
};
