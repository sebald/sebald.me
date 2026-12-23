'use client';

import { usePixels } from '@sebald/blip-ui';
import { useRef } from 'react';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { FaceTile, shortestName, shortName } from './cast';
import { type EndingPhase, NAMES_THEM, NOT_THEM } from './ending';
import { pointAt } from './floating-ghost';
import { CrossFace, MaybeSign } from './marks';
import { useFaceTile } from './sprite';
import { SHORT_ROWS } from './stage';
import { cn } from './styles.utils';

interface CastRowProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** The X is picked: nobody in the row is */
  crossing: boolean;
  /** Whether the one selected is only a maybe; null where nobody can be */
  maybe: boolean | null;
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
const SLOT = 'relative flex w-min min-w-(--slot) flex-col items-center';

/** A face's width, on a phone 42 CSS pixels at 360 and 46 from 393 on (on the wide stage `useFaceTile`), and its slot's least */
const TILE =
  '[--slot:calc(var(--tile)+var(--px))] [--line:max(2px,calc(var(--px)*0.5))] tall:[--slot:min(2.75rem,100vw-20rem)] tall:[--tile:min(2.875rem,11.7vw)]';

/** A tile a little wider than its slot takes no room from the names */
const IN_SLOT = 'relative mx-[calc((var(--slot)-var(--tile))/2)]';

/** What the next press on the board puts down: a line right at the tile's edge. The name in bold says it without colour */
const PICKED =
  'after:pointer-events-none after:absolute after:-inset-(--line) after:hidden after:border-(length:--line) after:border-(--bui-primary) group-aria-pressed:after:block';

/** Key, tick and who the target is, between the tile and the name */
const UNDER_TILE =
  'pointer-events-none absolute inset-x-0 top-[calc(var(--tile)+var(--px)*1.5)] flex h-[1em] justify-center text-[0.7em] leading-none text-(--bui-muted) tall:top-[calc(var(--tile)+var(--px)*1.75)]';

const UNDER_TILE_ROOM = 'h-[0.8em] tall:h-[0.65em] data-roomy:tall:h-[0.85em]';

/**
 * The cast under the board, each face over its name, so a statement's
 * name finds its face: press one (or its number) to pick who the next
 * press on the board is about. Placed people stay in the row, dimmed and
 * ticked, so the numbers never shift. The X comes last, one more thing to
 * pick: one frame says what a press does, with no mode beside it. Dashed
 * it is a maybe: the picked face pressed again
 */
export const CastRow = ({
  incident,
  board,
  tags,
  selected,
  crossing,
  maybe,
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
  const row = useRef<HTMLDivElement>(null);
  const tile = useFaceTile(row, incident.cast.length + 1);
  const { tall, rows } = usePixels();
  // A name on two lines takes them from the statement under it
  const short = tall && rows < SHORT_ROWS;
  return (
    <div
      ref={row}
      role="group"
      aria-label="Cast"
      data-point={pointAt.faces}
      style={tile}
      className={cn(
        'flex items-start justify-between self-stretch tall:-mx-[calc(var(--px)*6)]',
        TILE,
      )}
    >
      {incident.cast.map((member, i) => {
        const placed = board.placements.has(member.id);
        const target = member.id === incident.target;
        const picked = !crossing && member.id === selected;
        const sign = picked && !placed ? maybe : null;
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
              aria-pressed={picked}
              aria-disabled={waits || undefined}
              aria-keyshortcuts={
                [i < 9 && i + 1, sign !== null && 'N']
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              aria-label={`${shortName(member.name)}${target ? ', the target' : ''}${sign ? ', maybe' : ''}, ${placed ? 'placed' : 'not placed'}${ending === 'asking' && !target ? `, ${denied.includes(member.id) ? NOT_THEM : NAMES_THEM}` : ''}`}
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
                className={cn(
                  IN_SLOT,
                  PICKED,
                  sign && 'after:border-dashed',
                  !bright && 'opacity-50',
                )}
              >
                <FaceTile member={member} initials={tags.get(member.id)} />
                {sign !== null && <MaybeSign on={sign} />}
                {pointed.includes(member.id) && (
                  <span
                    aria-hidden
                    // Outside the picked person's yellow line, which stays
                    className="pointer-events-none absolute inset-0 shadow-[0_0_0_var(--line)_var(--bui-text-selected)] group-aria-pressed:shadow-[0_0_0_calc(var(--line)*2)_var(--bui-text-selected)]"
                  />
                )}
              </span>
              <span
                aria-hidden
                data-roomy={!short || undefined}
                className={UNDER_TILE_ROOM}
              />
              <span
                className={cn(
                  'text-center text-[0.8em] leading-[1.1] tall:text-[0.72em] text-balance group-aria-pressed:font-bold group-focus-visible:bui-focus-line',
                  (placed || waits) && 'text-(--bui-muted)',
                  nameless && 'invisible',
                  short && 'whitespace-nowrap',
                )}
              >
                {(short ? shortestName : shortName)(member.name)}
                {sign && '?'}
              </span>
            </button>
            {/* Beside the button, not in it: the number is a key, no part of the name */}
            <span aria-hidden className={cn(UNDER_TILE, 'gap-[0.5ch]')}>
              {placed && <span>✓</span>}
              {!placed && i < 9 && (
                <span className="touch:hidden">{i + 1}</span>
              )}
              {target && <span>Target</span>}
            </span>
          </div>
        );
      })}
      <div
        data-point={pointAt.button('x')}
        className={cn(
          SLOT,
          'before:absolute before:top-0 before:right-[calc(50%+var(--tile)/2+var(--line)*1.5)] before:h-(--tile) before:w-px before:bg-(--bui-frame-dim)',
        )}
      >
        <button
          type="button"
          aria-pressed={crossing}
          aria-disabled={ending !== null || !canCross || undefined}
          aria-label="X, for a cell where nobody was"
          onClick={onCross}
          className="group flex w-full cursor-pointer flex-col items-center gap-[calc(var(--px)*1)] text-(--bui-text) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) aria-disabled:cursor-default aria-disabled:opacity-50 aria-pressed:text-(--bui-text-bright)"
        >
          <span aria-hidden className={cn(IN_SLOT, PICKED)}>
            <CrossFace />
          </span>
          <span
            aria-hidden
            data-roomy={!short || undefined}
            className={UNDER_TILE_ROOM}
          />
          <span
            className={cn(
              'text-[0.8em] leading-[1.1] tall:text-[0.72em] group-aria-pressed:font-bold group-focus-visible:bui-focus-line',
              nameless && 'invisible',
            )}
          >
            X
          </span>
        </button>
      </div>
    </div>
  );
};
