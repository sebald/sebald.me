import { Line } from '../../line/line';
import { Content } from '../../parts/parts';
import { Window } from '../../window/window';
import { Portrait } from '../portrait';

const ROWS = [
  '..HHHH..',
  '.HHHHHH.',
  '.HSSSSH.',
  '.SESSES.',
  '.SSSSSS.',
  '.SSMMSS.',
  '..SSSS..',
  '...SS...',
];

const FILL = {
  S: 'fill-(--bui-neutral-light)',
  E: 'fill-(--bui-ink)',
  M: 'fill-(--bui-danger-shade)',
} as const;

const HAIR = {
  secondary: 'fill-(--bui-secondary-shade)',
  info: 'fill-(--bui-info-shade)',
} as const;

/** The game's art stands in as a small pixel face drawn as an `svg`, a portrait's child */
export function Face({ hair = 'secondary' }: { hair?: keyof typeof HAIR }) {
  return (
    <svg viewBox="0 0 8 8" aria-hidden>
      {ROWS.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === '.' ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              className={
                cell === 'H' ? HAIR[hair] : FILL[cell as keyof typeof FILL]
              }
            />
          ),
        ),
      )}
    </svg>
  );
}

/**
 * A conversation in a window, each speaker's portrait at the start of their
 * line. The portraits are decorative: each line names its speaker in words,
 * so a screen reader hears the name once
 */
export function SpeakerLine() {
  return (
    <Window>
      <Content>
        <Line variant="secondary" past>
          <Portrait size="small">
            <Face />
          </Portrait>
          Mira: We need this by Monday.
        </Line>
        <Line>
          <Portrait size="small" state="speaking">
            <Face hair="info" />
          </Portrait>
          Hero: Monday, as in next quarter?
        </Line>
      </Content>
    </Window>
  );
}
