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

type Notify = (message: string) => void;

/** The latest message; `id` is new for each, so the same words arrive again */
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
 * `notify('Bought a Rope')`. Call it from a handler, never while
 * rendering. It does nothing outside a `NotificationProvider`.
 */
export const useNotify = (): Notify =>
  useContext(NotificationContext)?.notify ?? NOTHING;

export type NotificationProviderProps = PropsWithChildren;

/**
 * Holds the one message of the screen inside it: wrap the screen, call
 * `useNotify()` in what is inside, and put a `Notification` where it
 * shows. A new message replaces the one before; the player's next key or
 * tap (`useAnyKey`: on this layer only, a tap on its click) takes it away.
 */
export const NotificationProvider = ({
  children,
}: NotificationProviderProps) => {
  const announce = useAnnounce();
  const [message, setMessage] = useState<Message | null>(null);
  // A message made by the very press that clears (a second buy on Enter)
  // is the new one: the clear that follows it in the same task leaves it
  const fresh = useRef(false);
  const notify = useCallback<Notify>(
    text => {
      fresh.current = true;
      setTimeout(() => (fresh.current = false));
      setMessage(before => ({ id: (before?.id ?? 0) + 1, text }));
      // Said once, politely, by the stage's live region; the message
      // itself is not live
      announce(text);
    },
    [announce],
  );
  useAnyKey(() => {
    if (!fresh.current) setMessage(null);
  }, message !== null);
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

/**
 * The drawer: a window's rings and dithered fill out of the stage's edge,
 * its free corners stepped as a window's, the ones on the edge square
 */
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
 * the tall stage's bar. A child of the `Stage` right after the `Screen`; it
 * takes no room from it and may lie over a window or a picker's note for
 * the moment it shows, but never over the cursor: when the bottom would
 * cover the cursor's row, it comes out of the top edge instead, between
 * the corner controls. Not live: `notify` says it, once.
 */
export const Notification = ({ className }: NotificationProps) => {
  const message = useContext(NotificationContext)?.message;
  const ref = useRef<HTMLDivElement>(null);
  // The message that goes at the top. A new one is laid at the bottom
  // first and moved before it is painted
  const [atTop, setAtTop] = useState<number | null>(null);
  const top = message != null && atTop === message.id;
  useLayoutEffect(() => {
    const drawer = ref.current?.firstElementChild;
    const stage = ref.current?.closest('[data-stage]');
    if (!message || !drawer || !stage || top) return;
    const focused = stage.contains(document.activeElement)
      ? document.activeElement
      : null;
    const cursor = stage.querySelector('[aria-current="true"]') ?? focused;
    if (!cursor) return;
    // The cursor stands left of its row, and nothing else it could point
    // at comes closer than 6 stage pixels: keep that much of it clear
    const room =
      parseFloat(getComputedStyle(stage).getPropertyValue('--px')) * 6 || 0;
    const row = cursor.getBoundingClientRect();
    const clear = {
      left: row.left - room,
      top: row.top - room,
      right: row.right + room,
      bottom: row.bottom + room,
    };
    if (overlaps(drawer.getBoundingClientRect(), clear)) setAtTop(message.id);
  }, [message, top]);
  return (
    <div
      ref={ref}
      data-slot="notification"
      className={notification.root({ top, className })}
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
