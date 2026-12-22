'use client';

import { usePixels } from '@sebald/blip-ui';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { Face, shortName } from './cast';
import { type EndingPhase, NAMES_THEM, NOT_THEM } from './ending';
import { pointAt } from './floating-ghost';
import { CrossFace } from './marks';
import { cn } from './styles.utils';

interface CastRowProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** The X is picked: nobody in the row is */
  crossing: boolean;
  /** A long hint lies over the names: none, rather than their upper edges */
  nameless?: boolean;
  /** Everything fits: a press names the culprit instead of picking who is next */
  ending: EndingPhase | null;
  /** Named already, and it was not them */
  denied: readonly CastId[];
  /** People the statement looked at names */
  pointed: readonly CastId[];
  onSelect: (member: CastId) => void;
  onCross: () => void;
  /** Day One: whose turn has come; the others can't be picked yet */
  canPick: (member: CastId) => boolean;
  /** Day One: the X comes with the first beat that asks for one */
  canCross: boolean;
  /** The person under the pointer or the keyboard's focus, or null when it leaves */
  onLook: (member: CastId | null) => void;
}

/**
 * As wide as the name's longest word, so a long one takes its room from the
 * short ones. 44 CSS pixels for a thumb, 40 on a phone 360 wide, or
 * Production would touch its neighbour
 */
const SLOT =
  'relative flex w-min min-w-[calc(var(--px)*22)] flex-col items-center tall:min-w-[min(2.75rem,100vw-20rem)]';

/**
 * What the next press on the board puts down: a thick line in place of the
 * tile's own and a tip towards the board, so it does not depend on its colour
 */
const PICKED = [
  'after:pointer-events-none after:absolute after:-inset-(--px) after:hidden after:border-[length:calc(var(--px)*2)] after:border-(--bui-primary) group-aria-pressed:after:block tall:after:-inset-[calc(var(--px)*2)] tall:after:border-[length:calc(var(--px)*3)]',
  'before:absolute before:bottom-[calc(100%+var(--px))] before:left-1/2 before:hidden before:h-[calc(var(--px)*2)] before:w-[calc(var(--px)*6)] before:-translate-x-1/2 before:bg-(--bui-primary) before:[clip-path:polygon(50%_0,100%_100%,0_100%)] group-aria-pressed:before:block tall:before:bottom-[calc(100%+var(--px)*2)] tall:before:h-[calc(var(--px)*4)] tall:before:w-[calc(var(--px)*10)]',
];

/**
 * The cast under the board, each face over its name, so a statement's
 * name finds its face: press one (or its number) to pick who the next
 * press on the board is about. Placed people stay in the row, dimmed and
 * ticked, so the numbers never shift. The X comes last, one more thing to
 * pick: one frame says what a press does, with no mode beside it
 */
export const CastRow = ({
  incident,
  board,
  tags,
  selected,
  crossing,
  nameless = false,
  ending,
  denied,
  pointed,
  canPick,
  canCross,
  onSelect,
  onCross,
  onLook,
}: CastRowProps) => {
  const { tall } = usePixels();
  return (
    <div
      role="group"
      aria-label="Cast"
      className="flex items-start justify-between self-stretch tall:-mx-[calc(var(--px)*6)]"
    >
      {incident.cast.map((member, i) => {
        const placed = board.placements.has(member.id);
        const target = member.id === incident.target;
        const waits = !canPick(member.id);
        const bright =
          (!placed && !waits) ||
          pointed.includes(member.id) ||
          (ending === 'asking' && !denied.includes(member.id)) ||
          (ending === 'named' && member.id === selected);
        return (
          <div
            key={member.id}
            data-point={pointAt.cast(member.id)}
            className={SLOT}
          >
            <button
              type="button"
              aria-pressed={!crossing && member.id === selected}
              aria-disabled={waits || undefined}
              aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
              aria-label={`${shortName(member.name)}${target ? ', the target' : ''}, ${placed ? 'placed' : 'not placed'}${ending === 'asking' && !target ? `, ${denied.includes(member.id) ? NOT_THEM : NAMES_THEM}` : ''}`}
              onClick={() => onSelect(member.id)}
              onPointerEnter={() => onLook(member.id)}
              onPointerLeave={() => onLook(null)}
              onFocus={() => onLook(member.id)}
              onBlur={() => onLook(null)}
              className={cn(
                'group relative flex w-full cursor-pointer flex-col items-center gap-[calc(var(--px)*1)] text-(--bui-text) outline-none aria-disabled:cursor-default',
                'hover:text-(--bui-text-bright) aria-pressed:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright)',
              )}
            >
              <span
                aria-hidden
                className={cn('relative', PICKED, !bright && 'opacity-50')}
              >
                <Face
                  member={member}
                  size={tall ? 'medium' : 'small'}
                  initials={tags.get(member.id)}
                  textless
                />
                {pointed.includes(member.id) && (
                  <span
                    aria-hidden
                    // Outside the picked person's yellow line, which stays
                    className="pointer-events-none absolute inset-0 shadow-[0_0_0_calc(var(--px)*1)_var(--bui-text-selected)] group-aria-pressed:shadow-[0_0_0_calc(var(--px)*2)_var(--bui-text-selected)] tall:group-aria-pressed:shadow-[0_0_0_calc(var(--px)*3)_var(--bui-text-selected)]"
                  />
                )}
              </span>
              <span aria-hidden className="h-[0.7em] tall:h-[0.8em]" />
              <span
                className={cn(
                  'text-center text-[0.8em] leading-[1.1] tall:text-[0.72em] text-balance group-focus-visible:bui-focus-line',
                  (placed || waits) && 'text-(--bui-muted)',
                  nameless && 'invisible',
                )}
              >
                {shortName(member.name)}
              </span>
            </button>
            {/* Beside the button, not in it: the number is a key, no part of the name */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-[calc(var(--px)*21)] flex h-[1em] justify-center gap-[0.5ch] text-[0.7em] leading-none text-(--bui-muted) tall:top-[calc(var(--px)*31)]"
            >
              {placed && <span>✓</span>}
              {!placed && i < 9 && (
                <span className="touch:hidden">{i + 1}</span>
              )}
              {target && <span>◆</span>}
            </span>
          </div>
        );
      })}
      <div
        data-point={pointAt.button('x')}
        className={cn(
          SLOT,
          'before:absolute before:top-0 before:left-0 before:h-[calc(var(--px)*20)] before:w-(--px) before:bg-(--bui-frame-dim) tall:before:h-[calc(var(--px)*28)]',
        )}
      >
        <button
          type="button"
          aria-pressed={crossing}
          aria-disabled={ending !== null || !canCross || undefined}
          aria-label="Empty, puts an X on a cell"
          onClick={onCross}
          className="group flex w-full cursor-pointer flex-col items-center gap-[calc(var(--px)*1)] text-(--bui-text) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) aria-disabled:cursor-default aria-disabled:opacity-50 aria-pressed:text-(--bui-text-bright)"
        >
          <span aria-hidden className={cn('relative', PICKED)}>
            <CrossFace />
          </span>
          <span aria-hidden className="h-[0.7em] tall:h-[0.8em]" />
          <span
            className={cn(
              'text-[0.8em] leading-[1.1] tall:text-[0.72em] group-focus-visible:bui-focus-line',
              nameless && 'invisible',
            )}
          >
            Empty
          </span>
        </button>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[calc(var(--px)*21)] flex h-[1em] justify-center text-[0.7em] leading-none text-(--bui-muted) touch:hidden tall:top-[calc(var(--px)*31)]"
        >
          X
        </span>
      </div>
    </div>
  );
};
