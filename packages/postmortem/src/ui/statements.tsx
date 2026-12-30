'use client';

import {
  Actions,
  Dialog,
  Legend,
  overflows,
  Picker,
  PickerGroup,
  PickerItem,
  ScrollRail,
  Title,
  useKeydown,
  usePixels,
  useScroll,
} from '@sebald/blip-ui';
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import type { CastId, CastMember, Incident } from '../lib/incident';
import { capital, namedIn } from '../lib/named';
import type { BoardState } from '../lib/play';
import { statementsFor } from '../lib/press';
import type { useHold } from './cheats';
import { pointAt } from './floating-ghost';
import { READING } from './reading';
import { statementScroll } from './statement-spot';
import { cn } from './styles.utils';
import { freeIn, STATEMENTS_ROOM } from './use-air';
import { useTallBoard } from './use-tall-board';
import { isUnseen, RAIL_WIDTH, useTallList } from './use-tall-list';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Pointing at people from a statement, and where they stand for a screen reader */
export interface Pointing {
  /** Whose names stand out: the selected person, or whoever is looked at */
  highlight: ReadonlySet<CastId>;
  /** Where someone is on the board, for their name's label: "the window row, by the left wall" */
  whereIs: (member: CastId) => string;
  /** A press on a statement beside its box, on this name in it or on none */
  onPress: (index: number, by: 'mouse' | 'touch', member?: CastId) => void;
  /** A screen reader's press on a name */
  onPoint: (member: CastId) => void;
}

const NAME_STYLE =
  'data-selected:font-bold underline-offset-[0.2em] data-highlight:text-(--bui-text-bright) data-highlight:underline data-highlight:decoration-solid data-highlight:decoration-[length:var(--px)]';

/** In the text's own colour. The names' dotted lines are lower and stay */
const STRUCK =
  'line-through decoration-solid decoration-[length:max(1px,calc(var(--px)*0.5))]';

/** An element of its own: one element has only one `text-decoration`, and a name has its dotted line */
const Words = ({ struck, children }: { struck: boolean; children: string }) =>
  struck && children ? <span className={STRUCK}>{children}</span> : children;

/**
 * A statement's text with the people it names marked, the first time only
 * (Uwe was in the IT corner). With `pointing`, each of those names is a
 * control for a screen reader, whose press locates that person. A finger or
 * a mouse on it presses the statement, as anywhere else on the line. Out of
 * the Tab order: the statement's own button points at everyone it names when
 * it takes the focus
 */
const StatementText = ({
  incident,
  index,
  pointing,
  highlight = pointing?.highlight,
  selected = null,
  struck = false,
}: {
  incident: Incident;
  index: number;
  pointing?: Pointing;
  highlight?: ReadonlySet<CastId>;
  /** Their name is in bold too, as in the cast row: more than looked at */
  selected?: CastId | null;
  /** Ticked off */
  struck?: boolean;
}) => {
  const clue = incident.clues[index]!;
  const named = namedIn(clue).map(id =>
    incident.cast.find(member => member.id === id)!,
  );
  if (named.length === 0) return <Words struck={struck}>{clue.text}</Words>;
  const pattern = new RegExp(
    `(${named
      .flatMap(({ name }) => [name, capital(name)])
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
          <Words struck={struck}>{rest}</Words>
        </span>
      ) : (
        <Words key={i} struck={struck}>
          {rest}
        </Words>
      );
    const tail = tails[i + 1];
    const member = named.find(
      ({ name }) => part === name || part === capital(name),
    )!;
    const again = marked.has(member);
    marked.add(member);
    const lit = (!again && highlight?.has(member.id)) || undefined;
    const picked = (!again && member.id === selected) || undefined;
    return (
      <span key={i} className="whitespace-nowrap">
        {pointing && !again ? (
          <button
            type="button"
            tabIndex={-1}
            data-highlight={lit}
            data-selected={picked}
            aria-label={`${part}: ${pointing.whereIs(member.id)}`}
            onClick={event => {
              const { pointerType } = event.nativeEvent as PointerEvent;
              if (pointerType === 'mouse') return;
              event.stopPropagation();
              if (pointerType === 'touch')
                pointing.onPress(index, 'touch', member.id);
              else pointing.onPoint(member.id);
            }}
            className={cn(
              NAME_STYLE,
              'relative cursor-pointer underline decoration-dotted outline-none',
            )}
          >
            <Words struck={struck}>{part}</Words>
          </button>
        ) : (
          <span
            aria-hidden={pointing ? true : undefined}
            data-highlight={lit}
            data-selected={picked}
            className={NAME_STYLE}
          >
            <Words struck={struck}>{part}</Words>
          </span>
        )}
        <span aria-hidden={pointing ? true : undefined}>
          <Words struck={struck}>{tail!}</Words>
        </span>
      </span>
    );
  });
};

/**
 * A statement's box, empty or with a tick: told apart by shape, not by
 * colour. Drawn on a grid of nine, so its lines stay on whole pixels, and
 * beside text that stops growing (`READING`) it stops at two of them a line,
 * in rem as the text is
 */
const TickBox = ({ ticked }: { ticked: boolean }) => (
  <svg
    aria-hidden
    viewBox="0 0 9 9"
    shapeRendering="crispEdges"
    data-ticked={ticked || undefined}
    className="block size-[min(calc(var(--px)*6),1.125rem)] shrink-0 fill-current tall:size-[calc(var(--px)*18)]"
  >
    <path d="M0 0h9v9H0zM1 1v7h7V1z" fillRule="evenodd" />
    {ticked && (
      <path d="M2 4h1v1H2zM3 5h1v1H3zM2 5h1v1H2zM3 6h1v1H3zM4 5h1v1H4zM4 4h1v1H4zM5 4h1v1H5zM5 3h1v1H5zM6 3h1v1H6zM6 2h1v1H6z" />
    )}
  </svg>
);

/**
 * The lines the list must show, by what the player is at: the keyboard's
 * focus, then an open hint's (`together`: all of them if they fit), then
 * those about the selected person, of which one is enough
 */
const wantedIn = (items: readonly Element[]) => {
  const having = (name: string) =>
    items.flatMap((line, n) => (line.hasAttribute(name) ? [n] : []));
  const held = having('data-held');
  if (held.length > 0) return { wanted: held, together: false };
  const hinted = having('data-hinted');
  if (hinted.length > 0) return { wanted: hinted, together: true };
  return { wanted: having('data-about'), together: false };
};

interface StatementLinesProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  /** The statement looked at */
  at: number | null;
  /** The statements an open hint or the ghost talks about */
  hinted: readonly number[];
  /** A new number brings a statement of the selected person back into sight */
  askedAgain: number;
  pointing: Pointing;
  onTick: (clue: number) => void;
  /** The statement under the pointer, tapped or with the keyboard's focus, or null when it leaves */
  onLook: (clue: number | null) => void;
  /** Opens every statement */
  onAll?: () => void;
  /** What is asked, as the list's first line on a phone */
  question?: string;
  /** Held, the question shows the solution, where the host allows it */
  questionHold?: ReturnType<typeof useHold>;
  className?: string;
}

/**
 * Witness statements as a list, always in the incident's own order, those
 * that name the selected person on a lighter ground. The box ticks one off (or back on). Looking at a
 * statement shows its people and its place: a mouse points at it, a finger
 * taps it. A click or a tap beside the box also selects someone it names who
 * is still to place (`pickedBy`); in Day One and under an open hint a click
 * ticks instead. Only whole lines: beside a wide board never scrolled by
 * hand, with `onAll` for the rest, on a phone by the finger (`useTallList`).
 * The list moves only when none of the selected person's, or not all of a
 * hint's, are in sight. Where not even that one fits it shows cut, and
 * scrolls
 */
export const StatementLines = ({
  incident,
  board,
  selected,
  at,
  hinted,
  askedAgain,
  pointing,
  onTick,
  onLook,
  onAll,
  question,
  questionHold,
  className,
}: StatementLinesProps) => {
  const { tall } = usePixels();
  const { needed } = useTallBoard();
  const lines = statementsFor(incident, selected);
  /** Only by the keyboard: a click on a box leaves the focus there too */
  const [focused, setFocused] = useState<number | null>(null);
  const asked = `${selected} ${askedAgain}`;
  const open = hinted.join();
  /**
   * The box last pressed. A tick closes the hint, which must not move the
   * list under the finger: it stays until someone is picked or a hint opens
   */
  const [pressed, setPressed] = useState<{
    index: number;
    asked: string;
    open: string;
  } | null>(null);
  const holds =
    pressed?.asked === asked && (open === '' || open === pressed.open);
  if (pressed && !holds) setPressed(null);
  // Closed, it is over: the same hint opened again is a new one
  else if (pressed?.open && open === '') setPressed({ ...pressed, open });
  const held = focused ?? (holds ? pressed.index : null);
  const mouse = useRef('');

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
    if (!root || tall) return;
    const items = [...root.children];
    if (items.length === 0) return;
    const fit = (from: number, to: number, cut = false) => {
      setMore(false);
      setFitting(last =>
        last.from === from && last.to === to && last.cut === cut
          ? last
          : { from, to, cut },
      );
    };
    const { top, bottom } = root.getBoundingClientRect();
    // Lowered while the ghost's bubble lies over the top of the list
    const start = top + parseFloat(getComputedStyle(root).paddingTop);
    const { wanted, together } = wantedIn(items);

    if (root.hasAttribute('data-cut')) {
      const shown = items.findIndex(line => line.getClientRects().length > 0);
      const next =
        wanted.length > 0 && !wanted.includes(shown) ? wanted[0]! : shown;
      if (next !== shown) {
        root.scrollTop = 0;
        fit(next, next + 1, true);
        return;
      }
      const line = items[shown]!;
      if (line.getBoundingClientRect().height <= bottom - start + 1) {
        root.scrollTop = 0;
        fit(shown, shown + 1);
        return;
      }
      // Only words cut off count, not the room under them; and a list with no
      // height at all has no line to go on
      const words = line.lastElementChild!.getBoundingClientRect();
      setMore(bottom - top > 1 && words.bottom - bottom > 1);
      return;
    }

    // The way to all of them takes a line's room itself: without it, all may fit
    if (opensAll && freeIn(root.closest(`[${STATEMENTS_ROOM}]`)!) >= 0) {
      root.scrollTop = 0;
      fit(0, items.length);
      return;
    }
    const wholeLines = () =>
      items.map(line => {
        const box = line.getBoundingClientRect();
        return box.top >= start - 1 && box.bottom <= bottom + 1;
      });
    const before = wholeLines();
    const inSight = together
      ? wanted.every(n => before[n])
      : wanted.length === 0 || wanted.some(n => before[n]);
    let first = inSight ? Math.max(0, before.indexOf(true)) : wanted[0]!;
    const anchor = first;
    // No empty room under the last one while there are lines above
    const end = items.at(-1)!.getBoundingClientRect().bottom;
    while (
      first > 0 &&
      end - items[first - 1]!.getBoundingClientRect().top <= bottom - start
    )
      first -= 1;
    const move = items[first]!.getBoundingClientRect().top - start;
    if (Math.abs(move) > 0.5) root.scrollTop += move;
    const whole = wholeLines();
    if (whole[anchor]) fit(whole.indexOf(true), whole.lastIndexOf(true) + 1);
    else {
      root.scrollTop = 0;
      fit(anchor, anchor + 1, true);
    }
  }, [opensAll, tall]);
  useLayoutEffect(measure);
  useEffect(() => {
    if (!list.current) return;
    const watch = new ResizeObserver(measure);
    watch.observe(list.current);
    return () => watch.disconnect();
  }, [measure]);
  const { attach, size } = useTallList({
    tall,
    needed,
    moved: `${asked} ${open}`,
  });
  const setList = useCallback(
    (root: HTMLUListElement | null) => {
      list.current = root;
      attach(root);
    },
    [attach],
  );

  return (
    <div
      {...{ [STATEMENTS_ROOM]: '' }}
      className={cn('flex min-h-0 flex-1 flex-col gap-related', className)}
    >
      <div
        className={cn(READING, 'relative flex min-h-0 flex-col tall:flex-1')}
      >
        <ul
          ref={setList}
          aria-label="Statements"
          data-cut={fitting.cut || undefined}
          onScroll={measure}
          style={tall ? { paddingRight: RAIL_WIDTH } : undefined}
          className={cn(
            'm-0 flex min-h-0 list-none flex-col overflow-hidden p-0 leading-[calc(1.4+0.25*var(--air,1))]',
            'tall:flex-1 tall:snap-y tall:snap-proximity tall:scroll-pt-(--statements-lowered,0px) tall:overflow-y-auto tall:overscroll-contain tall:pt-(--statements-lowered,0px) tall:leading-[1.2] tall:[scrollbar-width:none]',
            // Keeps an unseen line's `z-2` under the buttons that overlap the list, and
            // a lit first line off the half pixel over a list between two pixels
            'tall:[clip-path:inset(0)]',
            // Room to bring the last lines to the top of the list
            "tall:after:h-(--statements-after,0px) tall:after:shrink-0 tall:after:content-['']",
            fitting.cut && 'overflow-y-auto overscroll-contain',
          )}
        >
          {tall && question && (
            // Read out over the board, where it is in every layout
            <li
              {...questionHold}
              aria-hidden
              data-question
              className={cn(
                'flex min-h-[41px] shrink-0 snap-start items-center px-window text-[0.9em] text-(--bui-primary)',
                questionHold?.className,
              )}
            >
              {question}
            </li>
          )}
          {lines.map(({ clue, index, about: mine }, n) => {
            const ticked = board.ticked.has(index);
            const looked = at === index;
            const hidden =
              !tall && (n < fitting.from || n >= fitting.to) && held !== index;
            const people = looked ? namedIn(clue) : [];
            return (
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- the tick button inside is the way for keys and screen readers, which select by the faces; the rest of the line is for a mouse or a finger
              <li
                key={index}
                data-held={held === index || undefined}
                data-about={mine || undefined}
                data-looked={looked || undefined}
                data-hinted={hinted.includes(index) || undefined}
                data-point={pointAt.clue(index)}
                onClick={event => {
                  if (isUnseen(event.currentTarget)) return;
                  const { pointerType } = event.nativeEvent as PointerEvent;
                  if (pointerType === 'mouse' || pointerType === 'touch')
                    pointing.onPress(index, pointerType);
                  else onLook(looked ? null : index);
                }}
                // Not as it enters: the list can also move under a mouse that
                // rests, and a browser may then send a move that is none
                onPointerMove={event => {
                  if (event.pointerType !== 'mouse') return;
                  const now = `${event.clientX} ${event.clientY}`;
                  const hasMoved = now !== mouse.current;
                  mouse.current = now;
                  if (hasMoved && !looked && !isUnseen(event.currentTarget))
                    onLook(index);
                }}
                onPointerLeave={event =>
                  event.pointerType === 'mouse' && onLook(null)
                }
                className={cn(
                  'group/line relative flex shrink-0 cursor-pointer items-center px-related py-[calc(var(--px)*(1+1.75*var(--air,1)))] text-(--bui-text)',
                  'tall:min-h-[calc(41px+var(--statement-air,0px))] tall:snap-start tall:py-[calc(var(--statement-air,0px)/2)] tall:pl-0',
                  'data-about:bg-(--bui-surface) data-about:text-(--bui-text-bright)',
                  'data-hinted:bg-(--bui-surface-light) data-hinted:text-(--bui-text-bright) data-hinted:shadow-[inset_var(--px)_0_0_var(--bui-primary)]',
                  ticked && 'text-(--bui-muted) data-about:text-(--bui-muted)',
                  'data-looked:bg-(--bui-surface-light) data-looked:text-(--bui-text-bright)',
                  // Over the last whole line's button, which reaches under it
                  'data-unseen:z-2 data-unseen:cursor-auto data-unseen:opacity-0 data-unseen:**:pointer-events-none',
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
                    setPressed({ index, asked, open });
                    onTick(index);
                  }}
                  onPointerDown={() => setFocused(null)}
                  onFocus={event => {
                    // A press on the box ticks, it does not look. Asked now:
                    // the next key makes this true for a click's focus too
                    if (!event.currentTarget.matches(':focus-visible')) return;
                    setFocused(index);
                    onLook(index);
                  }}
                  onBlur={() => {
                    setFocused(null);
                    onLook(null);
                  }}
                  // The whole left end of the line, wider than the box in it, and over a name that starts there
                  className="absolute inset-y-0 left-0 z-1 w-[calc(var(--px)*10)] cursor-pointer outline-none tall:-inset-y-[max(0px,(3px-var(--statement-air,0px))/2)] tall:w-11"
                />
                <span className="flex w-full">
                  <span className="flex h-lh shrink-0 items-center text-(--bui-muted) group-hover/line:text-(--bui-text-bright) group-data-looked/line:text-(--bui-text-bright) tall:h-[1.65em] tall:w-11 tall:justify-center">
                    <TickBox ticked={ticked} />
                  </span>
                  <span className="ml-[1ch] min-w-0 flex-1 text-pretty group-has-[>button:focus-visible]/line:bui-focus-line tall:ml-0">
                    <StatementText
                      incident={incident}
                      index={index}
                      pointing={pointing}
                      highlight={new Set([...pointing.highlight, ...people])}
                      selected={selected}
                      struck={ticked}
                    />
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {tall && <StatementRail list={list} size={size} />}
        {!tall && more && (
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

const StatementRail = ({
  list,
  size,
}: {
  list: RefObject<HTMLUListElement | null>;
  size: { height: number; view: number };
}) => {
  const { top } = useScroll(list, size);
  const scroll = statementScroll({ top, ...size });
  if (scroll.view <= 0 || !overflows(scroll)) return null;
  return (
    <ScrollRail
      scroll={scroll}
      className="pointer-events-none absolute top-(--rail-start,0px) right-0 bottom-0 [--bui-px:2.6px]"
    />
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

export const StatementsDialog = ({
  incident,
  board,
  selected,
  onTick,
  onClose,
}: StatementsDialogProps) => {
  const list = useRef<HTMLDivElement>(null);
  const lines = statementsFor(incident, selected);
  const mine = lines.find(({ about }) => about);
  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <TickKey list={list} />
      <Title>Statements</Title>
      <Actions>
        <Picker
          ref={list}
          initial={mine && `clue-${mine.index}`}
          // The list scrolls where a small phone cannot show it whole: the
          // stage without its bar, the window's margins, title and legend
          className="tall:max-h-[calc(100svh-var(--bui-bar)-8.5rem)]"
        >
          {lines.map(({ index }) => (
            <PickerItem
              key={index}
              id={`clue-${index}`}
              onSelect={() => onTick(index)}
            >
              <span
                className={cn(
                  READING,
                  'flex gap-[1ch]',
                  board.ticked.has(index) && 'text-(--bui-muted)',
                )}
              >
                <span className="flex h-lh shrink-0 items-center">
                  <TickBox ticked={board.ticked.has(index)} />
                </span>
                <span className="min-w-0">
                  {board.ticked.has(index) && (
                    <span className="sr-only">Ticked: </span>
                  )}
                  <StatementText
                    incident={incident}
                    index={index}
                    highlight={
                      selected === null ? undefined : new Set([selected])
                    }
                    selected={selected}
                    struck={board.ticked.has(index)}
                  />
                </span>
              </span>
            </PickerItem>
          ))}
          <PickerGroup>
            <PickerItem id="close" variant="back" onSelect={onClose}>
              Close
            </PickerItem>
          </PickerGroup>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['T', 'tick'],
          ['Esc', 'close'],
        ]}
        touch="Tap a statement to tick it"
      />
    </Dialog>
  );
};
