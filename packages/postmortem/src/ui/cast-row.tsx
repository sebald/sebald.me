'use client';

import { useInputKind, usePixels } from '@sebald/blip-ui';
import { type ReactNode, useRef } from 'react';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cardName, FaceTile, shortName } from './cast';
import { type EndingPhase, NAMES_THEM, NOT_THEM } from './ending';
import { pointAt } from './floating-ghost';
import { CrossFace, MaybeSign, PlacedPin } from './marks';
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
  /** `byPointer`: with a mouse or a finger, not by a key */
  onSelect: (member: CastId, byPointer: boolean) => void;
  onCross: () => void;
  /** Day One: whose turn has come; the others can't be picked yet */
  canPick: (member: CastId) => boolean;
  /** Day One: the X comes with the first beat that asks for one */
  canCross: boolean;
  /** The person under the pointer or the keyboard's focus, or null when it leaves */
  onLook: (member: CastId | null) => void;
}

/**
 * A face's width, on a phone 42 CSS pixels at 360 and 46 from 393 on (on
 * the wide stage `useFaceTile`), and its card's: a phone has room for a
 * margin beside the face, the wide stage has none
 */
const SIZES =
  '[--card:var(--tile)] [--line:max(2px,calc(var(--px)*0.5))] tall:[--card:calc(var(--tile)+6px)] tall:[--tile:min(2.875rem,11.7vw)]';

/** The ground is the one behind the picked person's statements */
const CARD =
  'relative flex-none bg-(--bui-surface) hover:bg-(--bui-frame-inner) has-aria-disabled:bg-(--bui-surface) has-aria-pressed:z-1';

const BUTTON =
  'group relative flex size-full cursor-pointer flex-col items-center text-(--bui-text) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) aria-disabled:cursor-default aria-pressed:text-(--bui-text-bright)';

/** On a phone the face stands a little below its card's edge, where the height allows it */
const FACE_TOP = 'tall:pt-[3px]';
const FACE_TOP_SHORT = 'tall:pt-0';

/** What the next press on the board puts down: a line right at the edge. The name in bold says it without colour */
const PICKED =
  'after:pointer-events-none after:absolute after:-inset-(--line) after:hidden after:border-(length:--line) after:border-(--bui-primary) group-aria-pressed:after:block';

/** The stage's letters are 0.6 of their size wide; a little more, or a bold one touches the edge */
const LETTER = 0.605;

/** The room a line of a card has, in CSS */
const lineRoom = (tall: boolean) => `(var(--card) - ${tall ? 2 : 4}px)`;

/** Under the face: the name, over the room for the quiet line */
const Name = ({
  children,
  quiet = false,
  hidden,
  edge,
}: {
  children: string;
  /** Placed, or not to be picked yet */
  quiet?: boolean;
  hidden: boolean;
  /** `LINES_EDGE`, by the room there is */
  edge: string;
}) => {
  const { tall } = usePixels();
  return (
    <span
      className={cn(
        'flex w-full flex-auto flex-col items-center justify-between gap-[calc(var(--px)*1.5)] tall:gap-px',
        edge,
        hidden && 'invisible',
      )}
    >
      <span
        data-name
        style={{
          fontSize: `min(${tall ? 0.74 : 0.84}em, calc(${lineRoom(tall)} / ${children.length * LETTER}))`,
        }}
        className={cn(
          'leading-[1.1] whitespace-nowrap group-aria-pressed:font-bold',
          FOCUSED,
          quiet && 'text-(--bui-muted)',
        )}
      >
        {children}
      </span>
      <span aria-hidden className={QUIET_LINE} />
    </span>
  );
};

/** The kit's line, closer to the name: at its own distance it ran behind the key */
const FOCUSED =
  'group-focus-visible:bui-focus-line group-focus-visible:underline-offset-[calc(var(--px)*0.25)]! tall:group-focus-visible:underline-offset-[calc(var(--px)*0.75)]!';

const LINES_EDGE = 'py-[calc(var(--px)*2.25)] tall:py-[4px]';
/** All the room there is: with 5 CSS pixels more a statement is cut at 375 by 553 */
const LINES_EDGE_SHORT = 'tall:py-[1.5px]';
/** At the final question the ghost's bubble stands right under the cards */
const LINES_EDGE_ASKED = 'tall:py-[0.5px] tall:gap-0';

/** Beside a card's button, not in it: a key is no part of the name */
const KEY_LINE =
  'pointer-events-none absolute inset-x-0 bottom-0 flex justify-center text-(--bui-muted)';

const QUIET_LINE = 'h-[1.3em] text-[0.66em] tall:h-[1em]';

/** What stands in the quiet line and how wide it is there, in its own size, with the space before it */
const LINE_WIDTHS = { key: 1.8, target: 3.95 };

/** Drawn as a key: the brackets of the other keys would make every name four letters longer */
const KeyCap = ({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) => (
  <span
    className={cn(
      'inline-flex h-[1.3em] min-w-[1.5em] items-center justify-center border-(length:--cap) border-b-[calc(var(--cap)*2)] border-(--bui-frame-dim) font-normal [--cap:max(1px,calc(var(--px)*0.5))] touch:hidden',
      className,
    )}
  >
    {children}
  </span>
);

/**
 * The cast under the board, a card each: the face, the name and its number
 * key, so a statement's name finds its face. Press one (or its number) to
 * pick who the next press on the board is about. Placed people stay in the
 * row, dimmed under a map pin, and keep their key, which is how to move them.
 * The X beside them is one more thing to pick: one frame says what a press
 * does, with no mode beside it. Dashed it is a maybe: the picked face
 * pressed again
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
  const touch = useInputKind() === 'touch';
  // Every pixel of height is the statement's there
  const short = tall && rows < SHORT_ROWS;
  const edge = cn(
    LINES_EDGE,
    short && LINES_EDGE_SHORT,
    short && ending !== null && LINES_EDGE_ASKED,
  );
  return (
    <div
      ref={row}
      data-point={pointAt.faces}
      style={tile}
      className={cn(
        'flex items-stretch self-stretch [--apart:max(7px,calc(var(--px)*3))] tall:-mx-[calc(var(--px)*6)]',
        SIZES,
        // Chrome on Linux else rounds each letter up to a whole pixel, and a
        // long name in bold sticks out of its card
        '[text-rendering:geometricPrecision]',
      )}
    >
      <div
        role="group"
        aria-label="Cast"
        // A share of the free room for each gap in here and one for the X's,
        // which is wider by `--apart`
        style={{ flexGrow: incident.cast.length - 1 }}
        className="flex items-stretch justify-between"
      >
        {incident.cast.map((member, i) => {
          const placed = board.placements.has(member.id);
          const target = member.id === incident.target;
          const picked = !crossing && member.id === selected;
          const sign = picked && !placed ? maybe : null;
          const waits = !canPick(member.id);
          const lineWidth =
            (touch ? 0 : LINE_WIDTHS.key) + (target ? LINE_WIDTHS.target : 0) ||
            1;
          const isPointed = pointed.includes(member.id);
          const bright =
            (!placed && !waits) ||
            isPointed ||
            (ending === 'asking' && !denied.includes(member.id)) ||
            (ending === 'named' && member.id === selected);
          return (
            <div
              key={member.id}
              data-point={pointAt.cast(member.id)}
              className={cn(
                CARD,
                'w-(--card)',
                // Its line lies over the neighbours, which are closer than it is thick
                isPointed && 'z-1',
              )}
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
                onClick={event => onSelect(member.id, event.detail > 0)}
                onPointerEnter={() => onLook(member.id)}
                onPointerLeave={() => onLook(null)}
                onFocus={() => onLook(member.id)}
                onBlur={() => onLook(null)}
                className={cn(BUTTON, FACE_TOP, short && FACE_TOP_SHORT)}
              >
                <span aria-hidden className="relative">
                  <span className={cn('block', !bright && 'opacity-50')}>
                    <FaceTile member={member} initials={tags.get(member.id)} />
                  </span>
                  {/* At the question everyone is placed, and it would only cover faces */}
                  {placed && ending === null && <PlacedPin />}
                  {sign !== null && <MaybeSign on={sign} />}
                </span>
                <Name quiet={placed || waits} hidden={nameless} edge={edge}>
                  {cardName(member, tall) + (sign ? '?' : '')}
                </Name>
                <span
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute inset-0',
                    PICKED,
                    sign && 'after:border-dashed',
                    // Outside the picked person's yellow line, which stays
                    isPointed &&
                      'shadow-[0_0_0_var(--line)_var(--bui-text-selected)] group-aria-pressed:shadow-[0_0_0_calc(var(--line)*2)_var(--bui-text-selected)]',
                  )}
                />
              </button>
              <span
                aria-hidden
                className={cn(KEY_LINE, edge, nameless && 'invisible')}
              >
                <span
                  data-line
                  style={{
                    fontSize: `min(0.66em, calc(${lineRoom(tall)} / ${lineWidth}))`,
                  }}
                  className={cn(
                    QUIET_LINE,
                    'flex items-center gap-[0.5ch] leading-none whitespace-nowrap',
                  )}
                >
                  {i < 9 && <KeyCap>{i + 1}</KeyCap>}
                  {target && <span>Target</span>}
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex-[1_0_var(--apart)]" />
      <CrossTool
        picked={crossing}
        disabled={ending !== null || !canCross}
        nameless={nameless}
        short={short}
        edge={edge}
        onPick={onCross}
      />
    </div>
  );
};

/**
 * The X: no one of the cast, so it stands apart from their cards, in their
 * style. Its two words take two lines on a phone, where the key stands
 * beside the second
 */
const CrossTool = ({
  picked,
  disabled,
  nameless,
  short,
  edge,
  onPick,
}: {
  picked: boolean;
  disabled: boolean;
  nameless: boolean;
  short: boolean;
  edge: string;
  onPick: () => void;
}) => {
  const { tall } = usePixels();
  return (
    <div
      data-point={pointAt.button('x')}
      // On a phone 44 CSS pixels at 360, a thumb's least
      className={cn(
        CARD,
        'w-(--card) [--card:var(--tile)] tall:[--card:max(44px,calc(var(--tile)+2px))]',
      )}
    >
      <button
        type="button"
        aria-pressed={picked}
        aria-disabled={disabled || undefined}
        aria-label="Cross out, for a cell where nobody was"
        onClick={onPick}
        className={cn(BUTTON, FACE_TOP, short && FACE_TOP_SHORT)}
      >
        <span aria-hidden className={cn(disabled && 'opacity-50')}>
          <CrossFace className="tall:w-[calc(var(--card)-6px)]" />
        </span>
        {tall ? (
          <span
            data-name
            className={cn(
              'flex flex-auto flex-col items-center justify-between text-[0.74em] leading-none group-aria-pressed:font-bold',
              edge,
              disabled && 'text-(--bui-muted)',
              nameless && 'invisible',
            )}
          >
            <span>Cross </span>
            <span className={BESIDE_KEY}>
              {/* Under both lines it would strike this one through */}
              <span className={FOCUSED}>out</span>
              <KeyCap className="invisible" />
            </span>
          </span>
        ) : (
          <Name quiet={disabled} hidden={nameless} edge={edge}>
            Cross out
          </Name>
        )}
        <span
          aria-hidden
          className={cn('pointer-events-none absolute inset-0', PICKED)}
        />
      </button>
      <span aria-hidden className={cn(KEY_LINE, edge, nameless && 'invisible')}>
        {tall ? (
          <span className={cn(BESIDE_KEY, 'text-[0.74em] leading-none')}>
            <span className="invisible">out</span>
            <KeyCap>X</KeyCap>
          </span>
        ) : (
          <span className={cn(QUIET_LINE, 'flex items-center leading-none')}>
            <KeyCap>X</KeyCap>
          </span>
        )}
      </span>
    </div>
  );
};

const BESIDE_KEY = 'flex items-center gap-[0.4ch]';
