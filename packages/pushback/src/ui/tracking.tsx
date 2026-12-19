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

import { PUSHBACK_EVENT, type PushbackEvent } from '../lib/events';

type Track = (event: PushbackEvent | null) => void;

const TrackContext = createContext<Track>(() => {});

// A state updater may be run twice by React
export const useTrack = (): Track => useContext(TrackContext);

interface TrackingProviderProps {
  onEvent?: (event: PushbackEvent) => void;
  target: RefObject<HTMLElement | null>;
  children: ReactNode;
}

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
        new CustomEvent(PUSHBACK_EVENT, { detail: event, bubbles: true }),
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
