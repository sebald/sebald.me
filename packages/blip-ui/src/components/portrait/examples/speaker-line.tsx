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
  H: 'fill-(--bui-secondary-shade)',
  S: 'fill-(--bui-neutral-light)',
  E: 'fill-(--bui-ink)',
  M: 'fill-(--bui-danger-shade)',
} as const;

/** The art is the game's: a small pixel face drawn as an `svg`, the portrait's child */
function Face() {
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
              className={FILL[cell as keyof typeof FILL]}
            />
          ),
        ),
      )}
    </svg>
  );
}

/**
 * A conversation in a window, each speaker's portrait at the start of
 * their line. The first line names the speaker in words; the portrait is
 * named too and the line being said has the speaking frame
 */
export function SpeakerLine() {
  return (
    <Window>
      <Content>
        <Line variant="secondary" past>
          <Portrait aria-label="Mira" size="small">
            <Face />
          </Portrait>
          Mira: We need this by Monday.
        </Line>
        <Line>
          <Portrait aria-label="Hero" size="small" state="speaking">
            <Face />
          </Portrait>
          Hero: Monday, as in next quarter?
        </Line>
      </Content>
    </Window>
  );
}
