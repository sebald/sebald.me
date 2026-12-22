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
import { statementsFor } from '../lib/press';
import { InlineFace, lineStart } from './cast';
import { cn } from './styles.utils';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The people a statement names: its subject, and whoever it relates them to */
export const namedIn = (incident: Incident, clue: Clue): CastMember[] =>
  [clue.subject, 'other' in clue ? clue.other : null]
    .map(id => incident.cast.find(member => member.id === id))
    .filter((member): member is CastMember => member !== undefined);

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
  'whitespace-nowrap underline-offset-[0.2em] data-highlight:text-(--bui-text-bright) data-highlight:underline data-highlight:decoration-solid data-highlight:decoration-[length:var(--px)]';

/**
 * A statement's text with a small bare face before each person it names,
 * the first time only (IT was in the IT corner). With `pointing`, each of
 * those names is a control: a press on it flashes that person on the
 * board, and the selected person's names stand out, so the link works
 * both ways. Out of the Tab order: the statement's own button points at
 * everyone it names when it takes the focus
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
  const faced = new Set<CastMember>();
  return clue.text.split(pattern).map((part, i) => {
    const member = named.find(
      ({ name }) => part === name || part === lineStart(name),
    );
    if (!member || i % 2 === 0 || faced.has(member))
      return pointing ? (
        // The tick button reads the whole statement; here only the names speak
        <span key={i} aria-hidden>
          {part}
        </span>
      ) : (
        part
      );
    faced.add(member);
    const lit = highlight?.has(member.id) || undefined;
    if (!pointing)
      return (
        <span key={i} data-highlight={lit} className={NAME_STYLE}>
          <InlineFace member={member} />
          {part}
        </span>
      );
    return (
      <button
        key={i}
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
          'cursor-pointer underline decoration-dotted outline-none',
        )}
      >
        <InlineFace member={member} />
        {part}
      </button>
    );
  });
};

/** Who is selected, over their statements: the face and the name, never the face alone */
export const SelectedHeader = ({
  incident,
  selected,
  placed,
}: {
  incident: Incident;
  selected: CastId | null;
  placed: boolean;
}) => {
  const member = incident.cast.find(({ id }) => id === selected);
  if (!member) return null;
  return (
    <p className="m-0 w-full text-(--bui-text-bright)">
      <InlineFace member={member} />
      {lineStart(member.name)}
      <span className="text-(--bui-muted)">
        {placed ? ' · placed' : ' · placing'}
      </span>
    </p>
  );
};

interface StatementLinesProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  /** The statement that lights up its cells */
  focus: number | null;
  /** Never scrolls: only the lines that fit whole, and `onAll` for the rest (the tall stage) */
  whole?: boolean;
  pointing: Pointing;
  onPress: (clue: number) => void;
  /** The people of the statement under the pointer or with the keyboard's focus, or null when it leaves */
  onPeople: (members: CastId[] | null) => void;
  /** Opens every statement */
  onAll?: () => void;
  className?: string;
}

/**
 * Witness statements as a list: a press ticks one off (or back on) and
 * lights up the place it names. The selected person's come first. Each
 * line is one Tab stop, its tick button, named by the statement; the rest
 * of the line ticks it too for a pointer or a finger
 */
export const StatementLines = ({
  incident,
  board,
  selected,
  focus,
  whole = false,
  pointing,
  onPress,
  onPeople,
  onAll,
  className,
}: StatementLinesProps) => {
  const lines = statementsFor(incident, selected);
  const list = useRef<HTMLUListElement>(null);
  const [fitting, setFitting] = useState(lines.length);
  const measure = useCallback(() => {
    const root = list.current;
    if (!root) return;
    const bottom = root.getBoundingClientRect().bottom + 1;
    const past = [...root.children].findIndex(
      line => line.getBoundingClientRect().bottom > bottom,
    );
    setFitting(past === -1 ? root.children.length : past);
  }, []);
  useLayoutEffect(() => {
    if (whole) measure();
  });
  useEffect(() => {
    if (!whole || !list.current) return;
    const watch = new ResizeObserver(measure);
    watch.observe(list.current);
    return () => watch.disconnect();
  }, [whole, measure]);
  return (
    <div className={cn('flex min-h-0 flex-1 flex-col gap-related', className)}>
      <ul
        ref={list}
        aria-label="Statements"
        className={cn(
          'm-0 grid min-h-0 flex-1 list-none content-start gap-related p-0',
          whole ? 'overflow-hidden' : 'overflow-y-auto',
        )}
      >
        {lines.map(({ clue, index }, at) => {
          const ticked = board.ticked.has(index);
          const point = () =>
            onPeople(namedIn(incident, clue).map(({ id }) => id));
          return (
            // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- the tick button inside is the way for keys and screen readers; the rest of the line is only a bigger target for a finger
            <li
              key={index}
              data-focus={focus === index || undefined}
              data-ticked={ticked || undefined}
              onClick={() => onPress(index)}
              // A finger's tap ticks the line, it does not look at it
              onPointerEnter={event => event.pointerType === 'mouse' && point()}
              onPointerLeave={event =>
                event.pointerType === 'mouse' && onPeople(null)
              }
              className={cn(
                whole && at >= fitting && 'invisible',
                'group/line flex cursor-pointer gap-[1ch] text-(--bui-text)',
                'hover:text-(--bui-text-bright) has-focus-visible:text-(--bui-text-bright) data-focus:text-(--bui-text-bright)',
                'data-ticked:text-(--bui-muted)',
              )}
            >
              <button
                type="button"
                aria-pressed={ticked}
                aria-label={clue.text}
                onClick={event => {
                  event.stopPropagation();
                  onPress(index);
                }}
                onFocus={point}
                onBlur={() => onPeople(null)}
                className="w-[1ch] shrink-0 cursor-pointer self-start outline-none"
              >
                <span aria-hidden>{ticked ? '✓' : '·'}</span>
              </button>
              <span
                className={cn(
                  'group-has-[>button:focus-visible]/line:bui-focus-line',
                  ticked &&
                    'line-through group-has-[>button:focus-visible]/line:[text-decoration-line:underline_line-through]',
                )}
              >
                <StatementText
                  incident={incident}
                  clue={clue}
                  pointing={pointing}
                />
              </span>
            </li>
          );
        })}
      </ul>
      {whole && onAll && fitting < lines.length && (
        <button
          type="button"
          onClick={onAll}
          className="cursor-pointer self-start text-(--bui-muted) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) focus-visible:bui-focus-line"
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
        <Picker ref={list}>
          {statementsFor(incident, selected).map(({ clue, index }) => (
            <PickerItem
              key={index}
              id={`clue-${index}`}
              onSelect={() => onTick(index)}
            >
              {board.ticked.has(index) ? '✓ ' : '· '}
              <StatementText
                incident={incident}
                clue={clue}
                highlight={selected === null ? undefined : new Set([selected])}
              />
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
