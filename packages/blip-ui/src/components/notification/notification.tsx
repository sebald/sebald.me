'use client';

import {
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

import { CORNERS, rounded } from '../../foundations/corners';
import { eventNow, usePresses } from '../../hooks/use-any-key';
import { useAnnounce } from '../../providers/announcer';
import { useFeedback } from '../../providers/feedback';
import { usePixels } from '../../providers/pixels';
import { WINDOW_FILL } from '../window/window';
import { notification } from './notification.styles';

type Notify = (message: string | readonly string[]) => void;

interface Message {
  id: number;
  text: string;
}

interface Value {
  notify: Notify;
  message: Message | null;
}

const NotificationContext = createContext<Value | null>(null);

const NOTHING: Notify = () => {};

/**
 * Say what just happened, on the screen and to a screen reader:
 * `notify('Bought a Rope')`. Several pieces of news at once are a list,
 * one short sentence each, shown in turn: `notify(news)`, never
 * `notify(news.join(' '))`. Call it from a handler or an effect, never
 * while rendering. It does nothing outside a `NotificationProvider`.
 */
export const useNotify = (): Notify =>
  useContext(NotificationContext)?.notify ?? NOTHING;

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
    text => {
      const texts = typeof text === 'string' ? [text] : [...text];
      if (texts.length === 0) return;
      asked.current = eventNow();
      setQueue(texts.map(words => ({ id: ++lastId.current, text: words })));
      // Said once, politely, by the stage's live region, each when it
      // shows; the message itself is not live
      announce(texts[0]!);
      play('notify');
    },
    [announce, play],
  );
  const message = queue[0] ?? null;
  usePresses(started => {
    if (!message || started <= asked.current) return false;
    const next = queue[1];
    if (next) {
      announce(next.text);
      play('notify');
    }
    setQueue(queue.slice(1));
    return true;
  });
  const value = useMemo(() => ({ notify, message }), [notify, message]);
  return <NotificationContext value={value}>{children}</NotificationContext>;
};

export interface NotificationProps {
  className?: string;
}

/**
 * The drawer's rings, from the outside in, one stage pixel each: a
 * window's, with the kit's quiet blue (the hints', the empty state's) for
 * the pale frame, so it reads as the game's news, not a window to enter
 */
const RINGS = [
  'var(--bui-ink)',
  'var(--bui-neutral)',
  'var(--bui-frame-inner)',
];

const px = (n: number) => `calc(var(--px) * ${n})`;

/**
 * Each side's width in stage pixels, top first: none on the edge the
 * drawer comes out of, so its frame runs off the stage there
 */
const sides = (n: number, top: boolean) =>
  top ? `0 ${px(n)} ${px(n)} ${px(n)}` : `${px(n)} ${px(n)} 0 ${px(n)}`;

const Drawer = ({ top, children }: { top: boolean; children: ReactNode }) => (
  <span className={notification.drawer()}>
    {RINGS.map((colour, i) => (
      <span
        key={colour}
        aria-hidden
        className={notification.ring({ top })}
        style={{
          inset: sides(i, top),
          backgroundColor: colour,
          clipPath: rounded(CORNERS[i]!, '--px', 'top'),
        }}
      />
    ))}
    <span
      className={notification.body()}
      style={{ margin: sides(RINGS.length, top), ...WINDOW_FILL }}
    >
      {children}
    </span>
  </span>
);

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * The toast: a drawer out of the stage's bottom edge, centred, standing on
 * the tall stage's bar, or on a picker's note that is there. A child of
 * the `Stage` right after the `Screen`; it takes no room from it and may
 * lie over a window for the moment it shows, but never over the cursor:
 * when the bottom would cover the cursor's row, it comes out of the top
 * edge instead, between the corner controls. Not live: `notify` says it,
 * once.
 */
export const Notification = ({ className }: NotificationProps) => {
  const message = useContext(NotificationContext)?.message;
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
    if (!message || !root || !stage) return;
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
  }, [message, scrolls]);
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
      {message && (
        <p
          key={message.id}
          data-slot="notification-message"
          className={notification.message({ top })}
        >
          <Drawer top={top}>{message.text}</Drawer>
        </p>
      )}
    </div>
  );
};
