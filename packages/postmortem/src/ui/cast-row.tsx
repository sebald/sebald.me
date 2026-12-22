'use client';

import { usePixels } from '@sebald/blip-ui';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { Face, shortName } from './cast';
import { type EndingPhase, NAMES_THEM, NOT_THEM } from './ending';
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
            className="relative flex w-[calc(var(--px)*24)] flex-col items-center tall:w-[calc(var(--px)*48)]"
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
    </div>
  );
};
