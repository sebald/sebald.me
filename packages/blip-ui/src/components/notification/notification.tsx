'use client';

import { Toast } from '@base-ui/react/toast';
import {
  type PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from 'react';

import { useAnnounce } from '../../providers/announcer';
import { notification } from './notification.styles';

type Notify = (message: string) => void;

const NOTHING: Notify = () => {};

const NotifyContext = createContext<Notify | null>(null);

/**
 * Say what just happened, on the screen and to a screen reader:
 * `notify('Bought a Rope')`. Call it from a handler, never while
 * rendering. It does nothing outside a `NotificationProvider`.
 */
export const useNotify = (): Notify => useContext(NotifyContext) ?? NOTHING;

/**
 * Keys that are not the player moving on: a modifier alone, and F6, which
 * Base UI would use to take the focus into the notification, off the row
 * the cursor is on
 */
const NOT_INPUT = new Set([
  'Shift',
  'Control',
  'Alt',
  'AltGraph',
  'Meta',
  'OS',
  'Super',
  'Hyper',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Fn',
  'FnLock',
  'F6',
]);

/**
 * Whether an event is the player moving on from a notification: a key
 * (the cursor moves, an answer is given) or a tap, made after the
 * notification arrived. The press that caused it is not one.
 */
export const movesOn = (
  event: { type: string; timeStamp: number; key?: string },
  arrivedAt: number,
) =>
  event.timeStamp > arrivedAt &&
  (event.type === 'pointerdown' ||
    (event.type === 'keydown' && !NOT_INPUT.has(event.key ?? '')));

const Bridge = ({ children }: PropsWithChildren) => {
  const announce = useAnnounce();
  // `add` and `close` are the provider's own, the same on every render
  const { toasts, add, close } = Toast.useToastManager();
  const arrivedAt = useRef(0);
  const exists = toasts.length > 0;
  const showing = toasts.some(toast => toast.transitionStatus !== 'ending');

  const notify = useCallback<Notify>(
    message => {
      // Only the latest is shown
      close();
      arrivedAt.current = performance.now();
      // No timer: it stays until the player moves on
      add({ description: message, timeout: 0 });
      // Said once, politely, by the stage's live region; the
      // notification's own is off (`Notification`)
      announce(message);
    },
    [add, close, announce],
  );

  // The player moves on with the next key or tap, caught before what they
  // pressed acts. A press that brings a notification of its own is older
  // than it, so it does not take it away again.
  useEffect(() => {
    if (!exists) return;
    const onInput = (event: Event) => {
      const key = (event as KeyboardEvent).key;
      // F6 would take the focus into the notification
      if (event.type === 'keydown' && key === 'F6') event.stopPropagation();
      if (
        showing &&
        movesOn(
          { type: event.type, timeStamp: event.timeStamp, key },
          arrivedAt.current,
        )
      )
        close();
    };
    window.addEventListener('keydown', onInput, true);
    window.addEventListener('pointerdown', onInput, true);
    return () => {
      window.removeEventListener('keydown', onInput, true);
      window.removeEventListener('pointerdown', onInput, true);
    };
  }, [exists, showing, close]);

  return <NotifyContext value={notify}>{children}</NotifyContext>;
};

export type NotificationProviderProps = PropsWithChildren;

/**
 * Holds the one notification of the screen inside it (Base UI's Toast):
 * wrap the screen, call `useNotify()` in what is inside, and put a
 * `Notification` where it shows. It has no timer and keeps only the
 * latest.
 */
export const NotificationProvider = ({
  children,
}: NotificationProviderProps) => (
  <Toast.Provider timeout={0} limit={1}>
    <Bridge>{children}</Bridge>
  </Toast.Provider>
);

export interface NotificationProps {
  className?: string;
}

/**
 * The place a notification shows: a line at the end of a `Screen`'s
 * column, under its window, one line tall even when empty so nothing moves
 * under the cursor when one comes. It arrives with a short fade and stays
 * until the player's next key or tap. `notify` says it to a screen reader,
 * once; this region is not live, so Base UI does not say it again.
 */
export const Notification = ({ className }: NotificationProps) => {
  const { toasts } = Toast.useToastManager();
  return (
    <Toast.Viewport
      data-slot="notification"
      aria-live="off"
      // Not a landmark: it is empty most of the time
      role="presentation"
      className={notification.root({ className })}
    >
      {toasts.map(toast => (
        <Toast.Root
          key={toast.id}
          toast={toast}
          // A line to read, not a dialog to answer: no focus, no swipe
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
          role="group"
          tabIndex={-1}
          swipeDirection={[]}
          className={notification.message()}
        >
          <Toast.Description className="m-0" />
        </Toast.Root>
      ))}
    </Toast.Viewport>
  );
};
