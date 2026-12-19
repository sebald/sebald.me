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
import { useAnyKey } from '../../hooks/use-any-key';
import { useAnnounce } from '../../providers/announcer';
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
 * tap (`useAnyKey`: on this layer only, a tap on its click) takes the
 * message away, or shows the next of a list.
 */
export const NotificationProvider = ({
  children,
}: NotificationProviderProps) => {
  const announce = useAnnounce();
  const [queue, setQueue] = useState<readonly Message[]>([]);
  const lastId = useRef(0);
  const fresh = useRef(false);
  const notify = useCallback<Notify>(
    text => {
      const texts = typeof text === 'string' ? [text] : [...text];
      if (texts.length === 0) return;
      fresh.current = true;
      setTimeout(() => (fresh.current = false));
      setQueue(texts.map(words => ({ id: ++lastId.current, text: words })));
      announce(texts[0]!);
    },
    [announce],
  );
  const message = queue[0] ?? null;
  useAnyKey(() => {
    if (fresh.current) return;
    const next = queue[1];
    if (next) announce(next.text);
    setQueue(queue.slice(1));
  }, message !== null);
  const value = useMemo(() => ({ notify, message }), [notify, message]);
  return <NotificationContext value={value}>{children}</NotificationContext>;
};

export interface NotificationProps {
  className?: string;
}

const RINGS = [
  'var(--bui-ink)',
  'var(--bui-neutral)',
  'var(--bui-frame-inner)',
];

const px = (n: number) => `calc(var(--px) * ${n})`;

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
  const ref = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState<{
    id: number;
    top: boolean;
    lift: number;
  } | null>(null);
  const place = message && placed?.id === message.id ? placed : null;
  const top = place?.top ?? false;
  const lift = place?.lift ?? 0;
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
      const under = [...stage.querySelectorAll(':scope > [data-slot=window]')]
        .map(note => note.getBoundingClientRect())
        .filter(note => overlaps(at, note));
      const raise = under.length
        ? at.bottom - Math.min(...under.map(note => note.top))
        : 0;
      at = { ...at, top: at.top - raise, bottom: at.bottom - raise };
      const focused = stage.contains(document.activeElement)
        ? document.activeElement
        : null;
      const row = (
        stage.querySelector('[aria-current="true"]') ?? focused
      )?.getBoundingClientRect();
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
      const next = { id: message.id, top: covers, lift: covers ? 0 : raise };
      setPlaced(before =>
        before?.id === next.id &&
        before.top === next.top &&
        Math.abs(before.lift - next.lift) < 0.5
          ? before
          : next,
      );
    };
    lay(lift);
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
    return () => watch.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);
  return (
    <div
      ref={ref}
      data-slot="notification"
      data-top={top}
      data-lift={lift}
      className={notification.root({ top, className })}
      style={lift ? { bottom: `calc(var(--bui-bar) + ${lift}px)` } : undefined}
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
