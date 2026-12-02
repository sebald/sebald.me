import { Readout } from '../../readout/readout';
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
 * Two party members as readout windows: no input, so no `Legend`. The
 * name is in words beside each portrait; the fallen one's HP says it too
 */
export function PartyCard() {
  return (
    <div className="flex flex-wrap items-start gap-section">
      {[
        { name: 'Mira', hp: 42, fallen: false },
        { name: 'Odo', hp: 0, fallen: true },
      ].map(({ name, hp, fallen }) => (
        <Window key={name}>
          <div className="flex items-start gap-regular">
            <Portrait
              aria-label={name}
              variant="primary"
              state={fallen ? 'fallen' : undefined}
            >
              <Face />
            </Portrait>
            <div className="grid gap-related">
              <span>{fallen ? `${name}, fallen` : name}</span>
              <Readout value={hp} max={50}>
                HP
              </Readout>
            </div>
          </div>
        </Window>
      ))}
    </div>
  );
}
