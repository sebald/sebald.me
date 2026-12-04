'use client';

import {
  type PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useAnyKey } from '../../hooks/use-any-key';
import { useAnnounce } from '../../providers/announcer';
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
 * The toast: a small plate on the stage's bottom edge, centred, above the
 * tall stage's bar. A child of the `Stage` right after the `Screen`, which
 * keeps its column clear of it, so it is never over a row or the cursor, nor
 * under the corner controls. Not live: `notify` says it, once.
 */
export const Notification = ({ className }: NotificationProps) => {
  const message = useContext(NotificationContext)?.message;
  return (
    <div data-slot="notification" className={notification.root({ className })}>
      {message && (
        <p
          key={message.id}
          data-slot="notification-message"
          className={notification.message()}
        >
          {message.text}
        </p>
      )}
    </div>
  );
};
