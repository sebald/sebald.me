'use client';

import { usePixels } from '@sebald/blip-ui';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { Face } from './cast';
import { cn } from './styles.utils';

interface CastRowProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  onSelect: (member: CastId) => void;
}

/**
 * The cast under the board: press a face (or its number) to pick who the
 * next press on the board is about. Placed people stay in the row, their
 * face dimmed and ticked, so the numbers never shift
 */
export const CastRow = ({
  incident,
  board,
  tags,
  selected,
  onSelect,
}: CastRowProps) => {
  const { tall } = usePixels();
  return (
    <div
      role="group"
      aria-label="Cast"
      className="flex flex-wrap justify-center gap-related"
    >
      {incident.cast.map((member, i) => {
        const placed = board.placements.has(member.id);
        const target = member.id === incident.target;
        return (
          <button
            key={member.id}
            type="button"
            aria-pressed={member.id === selected}
            aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
            aria-label={`${member.name}${target ? ', the target' : ''}, ${placed ? 'placed' : 'not placed'}`}
            onClick={() => onSelect(member.id)}
            className={cn(
              'group relative flex cursor-pointer flex-col items-center gap-[calc(var(--px)*1)] text-(--bui-muted) outline-none',
              'hover:text-(--bui-text-bright) aria-pressed:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright)',
            )}
          >
            <span
              className={cn(
                'relative',
                'group-aria-pressed:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary)]',
                placed && 'opacity-50',
              )}
            >
              <Face
                member={member}
                size={tall ? 'medium' : 'small'}
                initials={tags.get(member.id)}
              />
            </span>
            <span aria-hidden className="text-[0.8em] leading-none">
              {placed ? '✓' : i < 9 ? i + 1 : ''}
              {target ? ' ◆' : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
};
