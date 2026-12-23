'use client';

import {
  Actions,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Title,
  useKeydown,
} from '@sebald/blip-ui';
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import type { CastId, CastMember, Clue, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { namedIn, statementsFor } from '../lib/press';
import { lineStart } from './cast';
import { pointAt } from './floating-ghost';
import { cn } from './styles.utils';
import { freeIn, STATEMENTS_ROOM } from './use-air';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Pointing at people from a statement, and where they stand for a screen reader */
export interface Pointing {
  /** Whose names stand out: the selected person, or whoever is looked at */
  highlight: ReadonlySet<CastId>;
  /** Where someone is on the board, for their name's label: "the window row, by the left wall" */
  whereIs: (member: CastId) => string;
  /** A name pressed */
  onPoint: (member: CastId) => void;
}

const NAME_STYLE =
  'underline-offset-[0.2em] data-highlight:text-(--bui-text-bright) data-highlight:underline data-highlight:decoration-solid data-highlight:decoration-[length:var(--px)]';

/**
 * A statement's text with the people it names marked, the first time only
 * (Uwe was in the IT corner). With `pointing`, each of those names is a
 * control: a press on it shows that person on the board. Out of the Tab
 * order: the statement's own button points at everyone it names when it
 * takes the focus
 */
export const StatementText = ({
  incident,
  clue,
  pointing,
  highlight = pointing?.highlight,
}: {
  incident: Incident;
  clue: Clue;
  pointing?: Pointing;
  highlight?: ReadonlySet<CastId>;
}) => {
  const named = namedIn(incident, clue);
  if (named.length === 0) return clue.text;
  const pattern = new RegExp(
    `(${named
      .flatMap(({ name }) => [name, lineStart(name)])
      .map(escape)
      .join('|')})`,
  );
  const marked = new Set<CastMember>();
  const parts = clue.text.split(pattern);
  // What follows a name without a space (a comma, a full stop, "'s") never
  // starts the next line, so it moves into the name's own box
  const tails = parts.map((part, i) =>
    i % 2 === 0 && i > 0 ? /^\S*/.exec(part)![0] : '',
  );
  return parts.map((part, i) => {
    const rest = part.slice(tails[i]!.length);
    if (i % 2 === 0)
      return pointing ? (
        // The tick button reads the whole statement; here only the names speak
        <span key={i} aria-hidden>
          {rest}
        </span>
      ) : (
        rest
      );
    const tail = tails[i + 1];
    const member = named.find(
      ({ name }) => part === name || part === lineStart(name),
    )!;
    const again = marked.has(member);
    marked.add(member);
    const lit = (!again && highlight?.has(member.id)) || undefined;
    return (
      <span key={i} className="whitespace-nowrap">
        {pointing && !again ? (
          <button
            type="button"
            tabIndex={-1}
            data-highlight={lit}
            aria-label={`${part}: ${pointing.whereIs(member.id)}`}
            onClick={event => {
              event.stopPropagation();
              pointing.onPoint(member.id);
            }}
            className={cn(
              NAME_STYLE,
              'relative cursor-pointer underline decoration-dotted outline-none',
            )}
          >
            {part}
          </button>
        ) : (
          <span
            aria-hidden={pointing ? true : undefined}
            data-highlight={lit}
            className={NAME_STYLE}
          >
            {part}
          </span>
        )}
        <span aria-hidden={pointing ? true : undefined}>{tail}</span>
      </span>
    );
  });
};

/**
 * A statement's box, empty or with a tick: told apart by shape, not by
 * colour. Drawn on a grid of nine, so its lines stay on whole pixels
 */
const TickBox = ({ ticked }: { ticked: boolean }) => (
  <svg
    aria-hidden
    viewBox="0 0 9 9"
    shapeRendering="crispEdges"
    data-ticked={ticked || undefined}
    className="block size-[calc(var(--px)*6)] shrink-0 fill-current tall:size-[calc(var(--px)*18)]"
  >
    <path d="M0 0h9v9H0zM1 1v7h7V1z" fillRule="evenodd" />
    {ticked && (
      <path d="M2 4h1v1H2zM3 5h1v1H3zM2 5h1v1H2zM3 6h1v1H3zM4 5h1v1H4zM4 4h1v1H4zM5 4h1v1H5zM5 3h1v1H5zM6 3h1v1H6zM6 2h1v1H6z" />
    )}
  </svg>
);

interface StatementLinesProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  /** The statement looked at */
  at: number | null;
  /** The statement an open hint talks about */
  hinted: readonly number[];
  pointing: Pointing;
  onTick: (clue: number) => void;
  /** The statement under the pointer, tapped or with the keyboard's focus, or null when it leaves */
  onLook: (clue: number | null) => void;
  /** Opens every statement */
  onAll?: () => void;
  /** A short phone: the lines closer together, so one still fits whole */
  tight?: boolean;
  className?: string;
}

/**
 * Witness statements as a list, those that name the selected person on top
 * on a lighter ground. The box ticks one off (or back on). Looking at a
 * statement shows its people and its place: a mouse points at it (and a
 * click anywhere on it ticks), a finger taps its text. Only whole lines,
 * never scrolled by hand, and `onAll` for the rest. Where not even the
 * first fits it shows cut, and scrolls: it is the one the player needs
 */
export const StatementLines = ({
  incident,
  board,
  selected,
  at,
  hinted,
  pointing,
  onTick,
  onLook,
  onAll,
  tight = false,
  className,
}: StatementLinesProps) => {
  // While a pointer is on the list it keeps its order: a press begun on
  // one statement must not land on another that moved there
  const [held, setHeld] = useState<{ selected: CastId | null } | null>(null);
  const first = held ? held.selected : selected;
  const inOrder = statementsFor(incident, first);
  const lines = [
    ...inOrder.filter(({ index }) => hinted.includes(index)),
    ...inOrder.filter(({ index }) => !hinted.includes(index)),
  ];
  const about = incident.cast.find(({ id }) => id === first);
  const [focused, setFocused] = useState<number | null>(null);

  const list = useRef<HTMLUListElement>(null);
  const [fitting, setFitting] = useState({
    from: 0,
    to: lines.length,
    cut: false,
  });
  /** The cut line goes on below */
  const [more, setMore] = useState(false);
  const opensAll = onAll !== undefined;
  const measure = useCallback(() => {
    const root = list.current;
    if (!root) return;
    // A cut line keeps where the player scrolled it
    if (!root.hasAttribute('data-cut')) root.scrollTop = 0;
    const box = root.getBoundingClientRect();
    // The keyboard's focus never goes out of sight
    const focus = root.querySelector('[data-focused]');
    const isFirst = focus === root.firstElementChild;
    const keep = isFirst ? null : focus?.getBoundingClientRect();
    if (keep && keep.bottom > box.bottom + 1)
      root.scrollTop = Math.ceil(keep.bottom - box.bottom);
    const whole = [...root.children].map(line => {
      const { top, bottom } = line.getBoundingClientRect();
      return top >= box.top - 1 && bottom <= box.bottom + 1;
    });
    // The way to all of them takes a line's room itself: without it, all may fit
    const all = opensAll && freeIn(root.closest(`[${STATEMENTS_ROOM}]`)!) >= 0;
    const cut = !all && !whole.includes(true) && !keep;
    const from = all ? 0 : Math.max(0, whole.indexOf(true));
    const to = all ? whole.length : cut ? 1 : whole.lastIndexOf(true) + 1;
    // Only words cut off count, not the room under them; and a list with no
    // height at all has no line to go on
    const words = root.firstElementChild?.lastElementChild;
    const below = words ? words.getBoundingClientRect().bottom - box.bottom : 0;
    setMore(cut && box.height > 1 && below > 1);
    setFitting(last =>
      last.from === from && last.to === to && last.cut === cut
        ? last
        : { from, to, cut },
    );
  }, [opensAll]);
  useLayoutEffect(measure);
  useEffect(() => {
    if (!list.current) return;
    const watch = new ResizeObserver(measure);
    watch.observe(list.current);
    return () => watch.disconnect();
  }, [measure]);

  const top = lines[0]?.index;
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [top]);

  return (
    <div
      {...{ [STATEMENTS_ROOM]: '' }}
      className={cn('flex min-h-0 flex-1 flex-col gap-related', className)}
    >
      <div className="relative flex min-h-0 flex-col tall:-mx-window tall:flex-1">
        {about && lines[0]?.about && (
          <p className="m-0 shrink-0 bg-(--bui-surface) px-related pt-related text-[0.8em] text-(--bui-muted) tall:hidden">
            About {about.name}
          </p>
        )}
        <ul
          ref={list}
          aria-label="Statements"
          data-cut={fitting.cut || undefined}
          onScroll={measure}
          onPointerEnter={() => setHeld({ selected })}
          // The click of a tap comes after the finger has left
          onPointerLeave={() => setTimeout(() => setHeld(null))}
          onPointerCancel={() => setHeld(null)}
          className={cn(
            'm-0 flex min-h-0 list-none flex-col overflow-hidden p-0 tall:flex-1 tall:pt-(--statements-lowered,0px)',
            fitting.cut && 'overflow-y-auto overscroll-contain',
            tight
              ? 'leading-[1.2]'
              : 'leading-[calc(1.4+0.25*var(--air,1))] tall:leading-[1.65]',
          )}
        >
          {lines.map(({ clue, index, about: mine }, n) => {
            const ticked = board.ticked.has(index);
            const looked = at === index;
            const hidden =
              (n < fitting.from || n >= fitting.to) && focused !== index;
            const people = looked
              ? namedIn(incident, clue).map(({ id }) => id)
              : [];
            return (
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- the tick button inside is the way for keys and screen readers; the rest of the line is for a mouse or a finger
              <li
                key={index}
                data-focused={focused === index || undefined}
                data-about={mine || undefined}
                data-looked={looked || undefined}
                data-hinted={hinted.includes(index) || undefined}
                data-point={pointAt.clue(index)}
                onClick={event => {
                  const { pointerType } = event.nativeEvent as PointerEvent;
                  if (pointerType === 'mouse') onTick(index);
                  else onLook(looked ? null : index);
                }}
                onPointerEnter={event =>
                  event.pointerType === 'mouse' && onLook(index)
                }
                onPointerLeave={event =>
                  event.pointerType === 'mouse' && onLook(null)
                }
                className={cn(
                  'group/line relative flex shrink-0 cursor-pointer items-center px-related py-[calc(var(--px)*(1+1.75*var(--air,1)))] text-(--bui-text)',
                  'tall:min-h-11 tall:pr-window tall:pl-0',
                  !tight && 'tall:py-[calc(var(--px)*1)]',
                  tight && 'tall:py-0',
                  'data-about:bg-(--bui-surface) data-about:text-(--bui-text-bright)',
                  !mine && lines[n - 1]?.about && 'not-tall:mt-related',
                  'data-hinted:bg-(--bui-surface-light) data-hinted:text-(--bui-text-bright) data-hinted:shadow-[inset_var(--px)_0_0_var(--bui-primary)]',
                  ticked && 'text-(--bui-muted) data-about:text-(--bui-muted)',
                  'data-looked:bg-(--bui-surface-light) data-looked:text-(--bui-text-bright)',
                  // Last, or `flex` wins over it
                  hidden && (fitting.cut ? 'hidden' : 'invisible'),
                )}
              >
                <button
                  type="button"
                  aria-pressed={ticked}
                  aria-label={clue.text}
                  onClick={event => {
                    event.stopPropagation();
                    onTick(index);
                  }}
                  onFocus={event => {
                    setFocused(index);
                    // A press on the box ticks, it does not look
                    if (event.currentTarget.matches(':focus-visible'))
                      onLook(index);
                  }}
                  onBlur={() => {
                    setFocused(null);
                    onLook(null);
                  }}
                  // The whole left end of the line, wider than the box in it
                  className="absolute inset-y-0 left-0 w-[calc(var(--px)*10)] cursor-pointer outline-none tall:w-11"
                />
                <span className="flex w-full">
                  <span className="flex h-lh shrink-0 items-center text-(--bui-muted) group-hover/line:text-(--bui-text-bright) group-data-looked/line:text-(--bui-text-bright) tall:h-[1.65em] tall:w-11 tall:justify-center">
                    <TickBox ticked={ticked} />
                  </span>
                  <span className="ml-[1ch] min-w-0 flex-1 text-pretty group-has-[>button:focus-visible]/line:bui-focus-line tall:ml-0">
                    <StatementText
                      incident={incident}
                      clue={clue}
                      pointing={pointing}
                      highlight={new Set([...pointing.highlight, ...people])}
                    />
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {more && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0 bottom-0 bg-(--bui-surface) pr-related pl-[1ch] leading-[1.3] text-(--bui-text-selected)"
          >
            … ▾
          </span>
        )}
      </div>
      {onAll && fitting.to - fitting.from < lines.length && (
        <button
          type="button"
          onClick={onAll}
          className="shrink-0 cursor-pointer self-start text-(--bui-muted) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) focus-visible:bui-focus-line tall:min-h-11"
        >
          All statements ({incident.clues.length})
        </button>
      )}
    </div>
  );
};

interface StatementsDialogProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  onTick: (clue: number) => void;
  onClose: () => void;
}

/** T ticks the statement the cursor is on, as Enter does. In the dialog, whose keys only its own parts hear */
const TickKey = ({ list }: { list: RefObject<HTMLDivElement | null> }) => {
  useKeydown(event => {
    if (event.key.toLowerCase() !== 't' || event.repeat) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    event.preventDefault();
    list.current
      ?.querySelector<HTMLElement>('[data-id^="clue-"] [aria-current=true]')
      ?.click();
  });
  return null;
};

/** Every statement, ticked or not, over the board: S, then T or Enter ticks one */
export const StatementsDialog = ({
  incident,
  board,
  selected,
  onTick,
  onClose,
}: StatementsDialogProps) => {
  const list = useRef<HTMLDivElement>(null);
  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <TickKey list={list} />
      <Title>Statements</Title>
      <Actions>
        <Picker
          ref={list}
          // The list scrolls where a small phone cannot show it whole: the
          // stage without its bar, the window's margins, title and legend
          className="tall:max-h-[calc(100svh-var(--bui-bar)-8.5rem)]"
        >
          {statementsFor(incident, selected).map(({ clue, index }) => (
            <PickerItem
              key={index}
              id={`clue-${index}`}
              onSelect={() => onTick(index)}
            >
              <span className="flex gap-[1ch]">
                <span className="flex h-lh shrink-0 items-center">
                  <TickBox ticked={board.ticked.has(index)} />
                </span>
                <span className="min-w-0">
                  {board.ticked.has(index) && (
                    <span className="sr-only">Ticked: </span>
                  )}
                  <StatementText
                    incident={incident}
                    clue={clue}
                    highlight={
                      selected === null ? undefined : new Set([selected])
                    }
                  />
                </span>
              </span>
            </PickerItem>
          ))}
          <PickerGroup>
            <PickerItem id="back" variant="back" onSelect={onClose}>
              Back
            </PickerItem>
          </PickerGroup>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['T', 'tick'],
          ['Esc', 'back'],
        ]}
        touch="Tap a statement to tick it"
      />
    </Dialog>
  );
};
