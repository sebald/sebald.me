'use client';

import {
  type ReactNode,
  type RefObject,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from 'react';

import { POSTMORTEM_EVENT, type PostmortemEvent } from '../lib/events';

type Track = (event: PostmortemEvent | null) => void;

const TrackContext = createContext<Track>(() => {});

// A state updater may be run twice by React
/**
 * Tell the host about a moment (`PostmortemEvent`); `null` is nothing, so a
 * builder that finds nothing to say can be passed as it is. Call it from
 * a handler, never inside a state updater, which React may run twice.
 */
export const useTrack = (): Track => useContext(TrackContext);

interface TrackingProviderProps {
  onEvent?: (event: PostmortemEvent) => void;
  target: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * Every event goes to `onEvent` and, as a `CustomEvent` with the event
 * as its `detail`, up from `target`. The latest `onEvent` is called, so
 * a new function each render redraws nothing, and a host's error is
 * reported without stopping the game.
 */
export const TrackingProvider = ({
  onEvent,
  target,
  children,
}: TrackingProviderProps) => {
  const latest = useRef(onEvent);
  useEffect(() => {
    latest.current = onEvent;
  }, [onEvent]);

  const track = useCallback<Track>(
    event => {
      if (!event) return;
      target.current?.dispatchEvent(
        new CustomEvent(POSTMORTEM_EVENT, { detail: event, bubbles: true }),
      );
      try {
        latest.current?.(event);
      } catch (error) {
        reportError(error);
      }
    },
    [target],
  );

  return <TrackContext value={track}>{children}</TrackContext>;
};

const untracked: Track = () => {};

/**
 * `children` tell the host nothing while `when` holds: a board played
 * with the solution shown. Always the same element, so turning it on
 * keeps the board as it is
 */
export const Untracked = ({
  when,
  children,
}: {
  when: boolean;
  children: ReactNode;
}) => {
  const track = useTrack();
  return (
    <TrackContext value={when ? untracked : track}>{children}</TrackContext>
  );
};
