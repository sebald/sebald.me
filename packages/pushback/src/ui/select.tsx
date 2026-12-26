'use client';

import {
  Button,
  Heading,
  Legend,
  ScreenTitle,
  Stamp,
  stampSize,
  useReducedMotion,
  useClock,
  useKeys,
} from '@sebald/blip-ui';
import { useMemo, useState } from 'react';

import { LOOKS, type Look } from '../lib/characters';
import { ROLE_LABELS, ROLES, type Role } from '../lib/lines';
import { PLAYER_SHEETS } from '../lib/sprites';
import { Controls, useBack } from './controls';
import { Backdrop } from './frame';
import { Guard } from './guard';
import { Middle } from './middle';
import { PALETTE } from './palette';
import { ArenaPortrait } from './portrait';
import { Stage, TALL_BAR, px } from './stage';
import { cn, cva } from './styles.utils';
import { useSfx } from './use-sound';
import { useStageScale } from './window-shape';

const FACE = { wide: 48, tall: 72 } as const;

const STAMP_BOTTOM = 0;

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
  tile: cva({
    base: 'group relative block cursor-pointer bg-(--pb-fill) outline-none focus-visible:bui-focus',
  }),
  face: cva({
    // Lit at once: the arrows move the choice, list navigation, which
    // doesn't animate
    base: 'block',
    variants: {
      active: {
        true: 'brightness-100',
        false: 'brightness-[0.65] group-hover:brightness-90',
      },
    },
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

export const SelectScreen = ({
  shipped,
  onConfirm,
  onBack,
}: SelectScreenProps) => {
  const effect = useSfx();
  const [cursor, setCursor] = useState({ column: 0, row: 0 });
  const role = ROLES[cursor.column]!;
  const look: Look = cursor.row === 0 ? 'a' : 'b';
  const sheet = PLAYER_SHEETS[role][look];
  // The frame around the chosen face blinks, four times a second; under
  // reduced motion it stays lit (the clock rests at zero)
  const reduced = useReducedMotion();
  const clock = useClock(!reduced);
  const lit = Math.floor(clock / 250) % 2 === 0;

  const move = (dc: number, dr: number) => {
    effect('cursor');
    setCursor(({ column, row }) => ({
      column: (column + dc + ROLES.length) % ROLES.length,
      row: (row + dr + 2) % 2,
    }));
  };

  useKeys(
    useMemo(() => {
      const play = () => {
        effect('confirm');
        onConfirm(role, look);
      };
      return {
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
      };
    }, [effect, role, look, onConfirm]),
  );
  const back = useBack(onBack);

  const { tall, rows, scale } = useStageScale();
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
    <Stage label="Pushback, pick a role">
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
                const frame = active
                  ? lit
                    ? PALETTE.goldLight
                    : PALETTE.gold
                  : PALETTE.frameDim;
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
                      effect(active ? 'confirm' : 'cursor');
                      if (active) onConfirm(r, l);
                      else setCursor({ column, row });
                    }}
                  >
                    <span className={styles.face({ active })}>
                      <ArenaPortrait
                        who={PLAYER_SHEETS[r][l]}
                        size={face}
                        cut="head"
                      />
                    </span>
                    {stamped && (
                      <Stamp
                        word="SHIPPED"
                        size="large"
                        className="absolute"
                        style={{
                          left: px(
                            (tile -
                              place.frame * 2 -
                              stampSize('SHIPPED', 'large').width) /
                              2,
                          ),
                          bottom: px(STAMP_BOTTOM),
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
          {/* Held upright a tap only chooses a face: this plays it, where a
            second tap on the face would not be found */}
          {tall && (
            <Button
              className="mx-auto mt-[calc(var(--px)*8)] block w-fit"
              onClick={() => {
                effect('confirm');
                onConfirm(role, look);
              }}
            >
              Start
            </Button>
          )}
        </div>
      </Middle>

      <Legend
        keys={[
          ['←→', 'role'],
          ['↑↓', 'look'],
          ['Enter', 'play'],
          ['M', 'sound'],
        ]}
        touch={tall ? 'Tap a face to choose' : 'Tap the face again to play'}
      />
      <Controls escape={{ kind: 'back', onPress: back }} />
    </Stage>
  );
};
