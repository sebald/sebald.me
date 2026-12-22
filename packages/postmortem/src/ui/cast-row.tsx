'use client';

import { usePixels } from '@sebald/blip-ui';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { Face, shortName } from './cast';
import { type EndingPhase, NAMES_THEM, NOT_THEM } from './ending';
import { CrossIcon } from './marks';
import { cn } from './styles.utils';

interface CastRowProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** A long hint lies over the names: none, rather than their upper edges */
  nameless?: boolean;
  /** Everything fits: a press names the culprit instead of picking who is next */
  ending: EndingPhase | null;
  /** Named already, and it was not them */
  denied: readonly CastId[];
  /** People the statement looked at names */
  pointed: readonly CastId[];
  onSelect: (member: CastId) => void;
  crossing: boolean;
  /** The X as one more thing to pick, after the cast */
  onCross?: () => void;
  /** The person under the pointer or the keyboard's focus, or null when it leaves */
  onLook: (member: CastId | null) => void;
}

/**
 * The cast under the board, each face over its name, so a statement's
 * name finds its face: press one (or its number) to pick who the next
 * press on the board is about. Placed people stay in the row, dimmed and
 * ticked, so the numbers never shift
 */
export const CastRow = ({
  incident,
  board,
  tags,
  selected,
  nameless = false,
  ending,
  denied,
  pointed,
  onSelect,
  crossing,
  onCross,
  onLook,
}: CastRowProps) => {
  const { tall } = usePixels();
  return (
    <div
      role="group"
      aria-label="Cast"
      className="flex w-full items-start justify-between"
    >
      {incident.cast.map((member, i) => {
        const placed = board.placements.has(member.id);
        const target = member.id === incident.target;
        const bright =
          !placed ||
          pointed.includes(member.id) ||
          (ending === 'asking' && !denied.includes(member.id)) ||
          (ending === 'named' && member.id === selected);
        return (
          <div
            key={member.id}
            className={cn(
              'relative flex w-[calc(var(--px)*24)] flex-col items-center tall:w-[calc(var(--px)*48)]',
              onCross && 'tall:w-[calc(var(--px)*41)]',
            )}
          >
            <button
              type="button"
              aria-pressed={member.id === selected}
              aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
              aria-label={`${shortName(member.name)}${target ? ', the target' : ''}, ${placed ? 'placed' : 'not placed'}${ending === 'asking' && !target ? `, ${denied.includes(member.id) ? NOT_THEM : NAMES_THEM}` : ''}`}
              onClick={() => onSelect(member.id)}
              onPointerEnter={() => onLook(member.id)}
              onPointerLeave={() => onLook(null)}
              onFocus={() => onLook(member.id)}
              onBlur={() => onLook(null)}
              className={cn(
                'group relative flex w-full cursor-pointer flex-col items-center gap-[calc(var(--px)*1)] text-(--bui-text) outline-none',
                'hover:text-(--bui-text-bright) aria-pressed:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright)',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'relative',
                  'group-aria-pressed:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary)]',
                  !bright && 'opacity-50',
                )}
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
                    // Outside the selected person's yellow line, which stays
                    className="pointer-events-none absolute inset-0 shadow-[0_0_0_calc(var(--px)*1)_var(--bui-text-selected)] group-aria-pressed:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary),0_0_0_calc(var(--px)*2)_var(--bui-text-selected)]"
                  />
                )}
              </span>
              <span aria-hidden className="h-[0.7em]" />
              <span
                className={cn(
                  'text-center text-[0.8em] leading-[1.1] text-balance group-focus-visible:bui-focus-line',
                  placed && 'text-(--bui-muted)',
                  nameless && 'invisible',
                  onCross && 'tall:text-[0.7em]',
                )}
              >
                {shortName(member.name)}
              </span>
            </button>
            {/* Beside the button, not in it: the number is a key, no part of the name */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-[calc(var(--px)*21)] flex h-[1em] justify-center gap-[0.5ch] text-[0.7em] leading-none text-(--bui-muted) tall:top-[calc(var(--px)*29)]"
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
      {onCross && (
        <div className="relative flex w-[calc(var(--px)*24)] flex-col items-center before:absolute before:top-0 before:left-0 before:h-[calc(var(--px)*19)] before:w-(--px) before:bg-(--bui-frame-dim) tall:w-[calc(var(--px)*50)] tall:before:h-[calc(var(--px)*27)]">
          <button
            type="button"
            aria-pressed={crossing}
            aria-label="X, marks a cell empty"
            onClick={onCross}
            className="group relative flex w-full cursor-pointer flex-col items-center gap-[calc(var(--px)*1)] text-(--bui-text) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) aria-pressed:text-(--bui-text-bright)"
          >
            <span
              aria-hidden
              className="flex size-[calc(var(--px)*19)] items-center justify-center border-(length:--px) border-(--bui-frame-dim) group-aria-pressed:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary)] tall:size-[calc(var(--px)*27)]"
            >
              <CrossIcon />
            </span>
            <span aria-hidden className="h-[0.7em]" />
            <span className="text-center text-[0.8em] leading-[1.1] group-focus-visible:bui-focus-line tall:hidden">
              Empty
            </span>
          </button>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-[calc(var(--px)*21)] flex h-[1em] justify-center text-[0.7em] leading-none text-(--bui-muted) touch:hidden tall:top-[calc(var(--px)*29)]"
          >
            X
          </span>
        </div>
      )}
    </div>
  );
};
