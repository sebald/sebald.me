'use client';

import {
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { CORNERS, rounded } from '../../foundations/corners';
import { FLOOR, UNIT, px } from '../../foundations/pixel';
import { eventNow, usePresses } from '../../hooks/use-any-key';
import { useAnnounce } from '../../providers/announcer';
import { useFeedback } from '../../providers/feedback';
import { usePixels } from '../../providers/pixels';
import { WINDOW_FILL } from '../window/window';
import {
  type Box,
  type LabelPlace,
  POINTER,
  overlaps,
  placeLabel,
} from './notification.place';
import { notification } from './notification.styles';

export type NotifyOptions =
  | { variant?: 'default' }
  | {
      /** Why the press just made did nothing: its own look and sound */
      variant: 'refusal';
      /**
       * What was pressed: the message is a label that points at it. Without
       * it the message comes out of the stage's edge, as news does
       */
      at?: Element | null;
      /**
       * Finds what the label must not cover: who or what is the reason, as
       * drawn (a figure, not its cell). Asked when the label is laid out,
       * as the refusal itself may draw the figure anew (to shake it)
       */
      avoid?: () => Element | null | readonly (Element | null)[];
    };

type Notify = (
  message: string | readonly string[],
  options?: NotifyOptions,
) => void;

/** A label's stage, what it points at and what it stays clear of */
interface Target {
  stage: HTMLElement;
  at: Element;
  avoid: () => readonly Element[];
}

interface Message {
  id: number;
  text: string;
  variant: 'default' | 'refusal';
  target: Target | null;
}

interface Value {
  notify: Notify;
  message: Message | null;
}

const NotificationContext = createContext<Value | null>(null);

const NOTHING: Notify = () => {};

const soundOf = ({ variant }: Pick<Message, 'variant'>) =>
  variant === 'refusal' ? 'refuse' : 'notify';

const targetOf = (options: NotifyOptions): Target | null => {
  if (options.variant !== 'refusal' || !options.at) return null;
  const { at, avoid } = options;
  const stage = at.closest<HTMLElement>('[data-stage]');
  return (
    stage && {
      stage,
      at,
      avoid: () =>
        [avoid?.() ?? []].flat().filter(other => other !== null) as Element[],
    }
  );
};

/**
 * Say what just happened, on the screen and to a screen reader:
 * `notify('Bought a Rope')`. Several pieces of news at once are a list,
 * one short sentence each, shown in turn: `notify(news)`, never
 * `notify(news.join(' '))`. Why a press on a board did nothing is a
 * refusal: `notify('Nobody sits on a desk.', { variant: 'refusal', at: cell })`
 * points at what was pressed. Call it from a handler or an effect, never
 * while rendering. It does nothing outside a `NotificationProvider`.
 */
export const useNotify = (): Notify =>
  useContext(NotificationContext)?.notify ?? NOTHING;

/**
 * Whether a message is showing, news or a refusal, for what comes and goes
 * with it: the mark on a refused cell. False outside a
 * `NotificationProvider`.
 */
export const useNotificationShown = (): boolean =>
  Boolean(useContext(NotificationContext)?.message);

export type NotificationProviderProps = PropsWithChildren;

/**
 * Holds the messages of the screen inside it: wrap the screen, call
 * `useNotify()` in what is inside, and put a `Notification` where it
 * shows. A new `notify` replaces what is there; the player's next key or
 * tap (`usePresses`: on this layer only, a tap on its click) takes the
 * message away, or shows the next of a list.
 */
export const NotificationProvider = ({
  children,
}: NotificationProviderProps) => {
  const announce = useAnnounce();
  const play = useFeedback();
  const [queue, setQueue] = useState<readonly Message[]>([]);
  const lastId = useRef(0);
  // When the latest was asked for, not when it showed: a press that started
  // earlier is the one that made it (a second buy on Enter, a held key, the
  // rest of a tap) and leaves it
  const asked = useRef(0);
  const notify = useCallback<Notify>(
    (text, options = {}) => {
      const texts = typeof text === 'string' ? [text] : [...text];
      if (texts.length === 0) return;
      asked.current = eventNow();
      const { variant = 'default' } = options;
      const target = targetOf(options);
      setQueue(
        texts.map(words => ({
          id: ++lastId.current,
          text: words,
          variant,
          target,
        })),
      );
      // Said once, politely, by the stage's live region, each when it
      // shows; the message itself is not live
      announce(texts[0]!);
      play(soundOf({ variant }));
    },
    [announce, play],
  );
  const message = queue[0] ?? null;
  usePresses(
    started => {
      if (!message || started <= asked.current) return false;
      const next = queue[1];
      if (next) {
        announce(next.text);
        play(soundOf(next));
      }
      setQueue(queue.slice(1));
      return true;
    },
    true,
    // An arrow the focused grid moves on is moving on as well
    { alongside: true },
  );
  const value = useMemo(() => ({ notify, message }), [notify, message]);
  return <NotificationContext value={value}>{children}</NotificationContext>;
};

export interface NotificationProps {
  className?: string;
}

/**
 * The rings by variant, from the outside in, one stage pixel each. News has
 * a window's, with the kit's quiet blue (the hints', the empty state's) for
 * the pale frame, so it reads as the game's news, not a window to enter. A
 * refusal is paper with a red rim: seen on any ground, and square where a
 * `SpeechBubble`'s paper is round, so nobody seems to say it. Its rim is
 * never finer than `--bui-min-px`: on a phone a stage pixel of red on a
 * pale floor is too thin to see
 */
const RINGS = {
  default: ['var(--bui-ink)', 'var(--bui-neutral)', 'var(--bui-frame-inner)'],
  refusal: ['var(--bui-danger-rim)', 'var(--bui-danger)'],
} as const;

/**
 * Each side's width in stage pixels, top first: none on the edge the
 * drawer comes out of, so its frame runs off the stage there
 */
const sides = (n: number, top: boolean, unit: string) => {
  const side = px(n, unit);
  return top ? `0 ${side} ${side}` : `${side} ${side} 0`;
};

const Drawer = ({
  top,
  variant,
  children,
}: {
  top: boolean;
  variant: keyof typeof RINGS;
  children: ReactNode;
}) => {
  const unit = variant === 'refusal' ? FLOOR : UNIT;
  return (
    <span className={notification.drawer()}>
      {RINGS[variant].map((colour, i) => (
        <span
          key={colour}
          aria-hidden
          className={notification.ring({ top })}
          style={{
            inset: sides(i, top, unit),
            backgroundColor: colour,
            clipPath: rounded(CORNERS[i]!, unit, 'top'),
          }}
        />
      ))}
      <span
        className={notification.body({ variant })}
        style={{
          margin: sides(RINGS[variant].length, top, unit),
          ...(variant === 'default' && WINDOW_FILL),
        }}
      >
        {children}
      </span>
    </span>
  );
};

/** A triangle in whole pixels, one row a step, its tip up */
const STAIRS = `polygon(${[
  ...Array.from({ length: POINTER }, (_, row) => [
    [POINTER - 1 - row, row],
    [POINTER - 1 - row, row + 1],
  ])
    .flat()
    .reverse(),
  ...Array.from({ length: POINTER }, (_, row) => [
    [POINTER + row, row],
    [POINTER + row, row + 1],
  ]).flat(),
]
  .map(([x, y]) => `${px(x!, FLOOR)} ${px(y!, FLOOR)}`)
  .join(', ')})`;

const LABEL = [...RINGS.refusal, 'var(--bui-paper)'];

/**
 * A refusal at what was pressed: a label whose pointer touches it, on the
 * stage itself, so no part it is in clips it. Laid out unseen first, then
 * placed before it is painted
 */
const Label = ({
  text,
  target: { stage, at, avoid },
  onGone,
}: {
  text: string;
  target: Target;
  /** What it points at has left the page */
  onGone: () => void;
}) => {
  const { scrolls } = usePixels();
  const ref = useRef<HTMLParagraphElement>(null);
  const [place, setPlace] = useState<LabelPlace | null>(null);
  useLayoutEffect(() => {
    const lay = () => {
      const label = ref.current;
      // `--bui-px` is a `max()`, which reads back as written: measured instead
      const unit =
        (label
          ?.querySelector('[data-slot=notification-pointer]')
          ?.getBoundingClientRect().height ?? 0) / POINTER;
      if (!label || !unit) return;
      if (!at.isConnected) {
        onGone();
        return;
      }
      const whole = stage.getBoundingClientRect();
      const boxOf = (box: Box): Box => ({
        left: (box.left - whole.left) / unit,
        top: (box.top - whole.top) / unit,
        right: (box.right - whole.left) / unit,
        bottom: (box.bottom - whole.top) / unit,
      });
      const next = placeLabel({
        at: boxOf(at.getBoundingClientRect()),
        avoid: avoid().map(other => boxOf(other.getBoundingClientRect())),
        // Its size without the arrival's rise
        size: {
          width: label.offsetWidth / unit,
          height: label.offsetHeight / unit,
        },
        within: boxOf(
          scrolls
            ? {
                left: whole.left,
                top: Math.max(whole.top, 0),
                right: whole.right,
                bottom: Math.min(whole.bottom, window.innerHeight),
              }
            : whole,
        ),
      });
      setPlace(before =>
        before &&
        before.side === next.side &&
        before.left === next.left &&
        before.top === next.top &&
        before.pointer === next.pointer
          ? before
          : next,
      );
    };
    lay();
    const sized = new ResizeObserver(lay);
    sized.observe(stage);
    // Its own size too: the font may come after it was laid
    if (ref.current) sized.observe(ref.current);
    // A cell taken away or moved by another: neither resizes the stage
    const changed = new MutationObserver(lay);
    changed.observe(stage, { childList: true, subtree: true });
    document.addEventListener('scroll', lay, { capture: true, passive: true });
    return () => {
      sized.disconnect();
      changed.disconnect();
      document.removeEventListener('scroll', lay, { capture: true });
    };
  }, [stage, at, avoid, scrolls, onGone]);
  const above = place?.side !== 'below';
  return (
    <p
      ref={ref}
      data-slot="notification-message"
      data-variant="refusal"
      data-side={place?.side}
      className={notification.label({ above })}
      style={
        place
          ? { left: px(place.left, FLOOR), top: px(place.top, FLOOR) }
          : { visibility: 'hidden' }
      }
    >
      {LABEL.map((colour, i) => (
        <span
          key={colour}
          aria-hidden
          className="absolute"
          style={{
            inset: px(i, FLOOR),
            backgroundColor: colour,
            clipPath: CORNERS[i + 1] && rounded(CORNERS[i + 1]!, FLOOR),
          }}
        />
      ))}
      {LABEL.map((colour, i) => (
        <span
          key={colour}
          aria-hidden
          data-slot="notification-pointer"
          className={notification.pointer({ above })}
          style={
            {
              left: px((place?.pointer ?? 0) - POINTER, FLOOR),
              [above ? 'bottom' : 'top']: px(i - POINTER, FLOOR),
              width: px(POINTER * 2 - 1, FLOOR),
              height: px(POINTER, FLOOR),
              backgroundColor: colour,
              clipPath: STAIRS,
            } as CSSProperties
          }
        />
      ))}
      <span
        className={notification.words()}
        style={{ margin: px(RINGS.refusal.length, FLOOR) }}
      >
        {text}
      </span>
    </p>
  );
};

/**
 * The toast: a drawer out of the stage's bottom edge, centred, standing on
 * the tall stage's bar, or on a picker's note that is there. A child of
 * the `Stage` right after the `Screen`; it takes no room from it and may
 * lie over a window for the moment it shows, but never over the cursor:
 * when the bottom would cover the cursor's row, it comes out of the top
 * edge instead, between the corner controls. Not live: `notify` says it,
 * once. A refusal with something to point `at` is a label there instead.
 */
export const Notification = ({ className }: NotificationProps) => {
  const message = useContext(NotificationContext)?.message;
  const [gone, setGone] = useState<number | null>(null);
  const id = message?.id;
  const onGone = useCallback(() => setGone(id ?? null), [id]);
  const target = message && message.id !== gone ? message.target : null;
  const { scrolls } = usePixels();
  const ref = useRef<HTMLDivElement>(null);
  // Where the message goes, when not simply on the bottom edge: the top
  // edge, or raised (CSS pixels) to stand on a picker's note. On a stage
  // higher than its window (`tallWhenSmall`) the window's edges count, so
  // it is raised to the bottom one or dropped to the top one. A new one is
  // laid on the bottom edge first and moved before it is painted
  const [placed, setPlaced] = useState<{
    id: number;
    top: boolean;
    lift: number;
    drop: number;
  } | null>(null);
  const place = message && placed?.id === message.id ? placed : null;
  const top = place?.top ?? false;
  const lift = place?.lift ?? 0;
  const drop = place?.drop ?? 0;
  useLayoutEffect(() => {
    const root = ref.current;
    const stage = root?.closest('[data-stage]');
    if (!message || target || !root || !stage) return;
    const lay = (lifted: number) => {
      const drawer = root.firstElementChild;
      if (!drawer || root.dataset.top === 'true') return;
      const laid = drawer.getBoundingClientRect();
      let at: Box = {
        left: laid.left,
        top: laid.top + lifted,
        right: laid.right,
        bottom: laid.bottom + lifted,
      };
      const whole = stage.getBoundingClientRect();
      const below = scrolls
        ? Math.min(
            Math.max(0, at.bottom - window.innerHeight),
            Math.max(0, at.top - whole.top),
          )
        : 0;
      at = { ...at, top: at.top - below, bottom: at.bottom - below };
      // A picker's note (a window of the stage's own) where it would come
      // out: it stands on the note instead, so neither hides the other
      const under = [...stage.querySelectorAll(':scope > [data-slot=window]')]
        .map(note => note.getBoundingClientRect())
        .filter(note => overlaps(at, note));
      const onNote = under.length
        ? at.bottom - Math.min(...under.map(note => note.top))
        : 0;
      at = { ...at, top: at.top - onNote, bottom: at.bottom - onNote };
      const raise = below + onNote;
      const focused = stage.contains(document.activeElement)
        ? document.activeElement
        : null;
      const row = (
        stage.querySelector('[aria-current="true"]') ?? focused
      )?.getBoundingClientRect();
      // The cursor stands left of its row, and nothing else it could
      // point at comes closer than 6 stage pixels: keep that much clear
      const room =
        parseFloat(getComputedStyle(stage).getPropertyValue('--px')) * 6 || 0;
      const covers =
        row != null &&
        overlaps(at, {
          left: row.left - room,
          top: row.top - room,
          right: row.right + room,
          bottom: row.bottom + room,
        });
      const next = {
        id: message.id,
        top: covers,
        lift: covers ? 0 : raise,
        drop: covers && scrolls ? Math.max(0, -whole.top) : 0,
      };
      setPlaced(before =>
        before?.id === next.id &&
        before.top === next.top &&
        before.drop === next.drop &&
        Math.abs(before.lift - next.lift) < 0.5
          ? before
          : next,
      );
    };
    lay(lift);
    // A note is placed after it is measured, and moves with the cursor's
    // row: lay the message again when one comes, goes or moves
    const watch = new MutationObserver(changes => {
      const note = (node: Node) =>
        node.parentNode === stage &&
        (node as Element).getAttribute?.('data-slot') === 'window';
      if (
        changes.some(
          change =>
            note(change.target) ||
            [...change.addedNodes, ...change.removedNodes].some(
              added =>
                added.nodeType === 1 &&
                (added as Element).matches('[data-slot=window]'),
            ),
        )
      )
        lay(parseFloat(root.dataset.lift ?? '0'));
    });
    watch.observe(stage, {
      childList: true,
      attributes: true,
      attributeFilter: ['style'],
      subtree: true,
    });
    // The page scrolls under it, to what takes the focus: it stays at the
    // window's edge
    const onScroll = () => {
      if (root.dataset.top !== 'true') {
        lay(parseFloat(root.dataset.lift ?? '0'));
        return;
      }
      const above = Math.max(0, -stage.getBoundingClientRect().top);
      setPlaced(before => before && { ...before, drop: above });
    };
    if (scrolls)
      document.addEventListener('scroll', onScroll, {
        capture: true,
        passive: true,
      });
    return () => {
      watch.disconnect();
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
    // `lift` is read at the start only; later lays read it from the DOM
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, target, scrolls]);
  return (
    <div
      ref={ref}
      data-slot="notification"
      data-top={top}
      data-lift={lift}
      className={notification.root({ top, className })}
      style={
        lift
          ? { bottom: `calc(var(--bui-bar) + ${lift}px)` }
          : drop
            ? { top: drop }
            : undefined
      }
    >
      {message &&
        target &&
        createPortal(
          <Label
            key={message.id}
            text={message.text}
            target={target}
            onGone={onGone}
          />,
          target.stage,
        )}
      {message && !target && (
        <p
          key={message.id}
          data-slot="notification-message"
          className={notification.message({ top })}
        >
          <Drawer top={top} variant={message.variant}>
            {message.text}
          </Drawer>
        </p>
      )}
    </div>
  );
};
