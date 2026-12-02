import { SpeechBubble } from '../../speech-bubble/speech-bubble';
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
  H: 'fill-(--bui-info-shade)',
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
 * A speaker who is off the stage: the portrait stands at the start of the
 * bubble's words, and the words say who speaks the first time
 */
export function SpeakerBubble() {
  return (
    <div className="w-[calc(var(--px)*180)] max-w-full">
      <SpeechBubble side="bottom" align="start" className="w-full">
        <Portrait aria-label="Boss" state="speaking">
          <Face />
        </Portrait>
        Boss: Can we circle back on that after lunch?
      </SpeechBubble>
    </div>
  );
}
