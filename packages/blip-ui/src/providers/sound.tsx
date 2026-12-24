'use client';

import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';

import type { Effect } from '../sound/effect';
import {
  type MusicOptions,
  arm,
  canPlay,
  cut,
  effect,
  getSettings,
  layers,
  muteKey,
  music,
  pause,
  setSettings,
  setStorageKey,
  speak,
  subscribe,
  toggle,
} from '../sound/engine';
import {
  KIT_SOUNDS,
  type SoundOverrides,
  soundFor,
  voiceFor,
} from '../sound/kit';
import type { Piece } from '../sound/notes';
import { SILENT, type SoundSettings } from '../sound/settings';
import {
  type Feedback,
  type FeedbackEvent,
  FeedbackProvider,
} from './feedback';

export type { SoundOverrides };

export interface SoundProviderProps {
  /** Where the sound switches are kept, outside the game's save: `'postmortem:sound'` */
  storageKey: string;
  /** Replace one of the kit's sounds, or silence it with null */
  overrides?: SoundOverrides;
  /** The game, its stage inside */
  children: ReactNode;
}

/** What plays when sound is switched back on: the kit's `confirm`, or the game's */
const HeardContext = createContext<Effect | null>(KIT_SOUNDS.confirm);

/**
 * Where M is a letter being typed: a field that takes text. A slider, a
 * switch or a button keeps M for muting
 */
const TYPED_IN = [
  'textarea',
  '[contenteditable]',
  '[role=textbox]',
  ...['text', 'search', 'email', 'number', 'password', 'url', 'tel'].map(
    type => `input[type=${type}]`,
  ),
  'input:not([type])',
].join(', ');

const editable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches(TYPED_IN));

/**
 * The kit's sound for a game: makes the audio when the player first
 * presses a key or taps (the only moment a browser allows), keeps the
 * sound and music switches under `storageKey`, plays every component's
 * sound through `useFeedback()`, and mutes and unmutes on M, except while
 * the player types in a field. Wrap the game once, around its stage: the
 * switches live in one place for the page, so a second provider with
 * another key takes them over for both.
 */
export const SoundProvider = ({
  storageKey,
  overrides,
  children,
}: SoundProviderProps) => {
  useLayoutEffect(() => setStorageKey(storageKey), [storageKey]);
  useEffect(() => arm(), []);
  // Read when a sound plays, so overrides written inline keep `play` the
  // same function and a part's effect on it doesn't run again
  const latest = useRef(overrides);
  useLayoutEffect(() => {
    latest.current = overrides;
  });
  const resolve = useCallback(
    (event: Exclude<FeedbackEvent, 'type'>) => soundFor(event, latest.current),
    [],
  );
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'm') return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat)
        return;
      if (!canPlay() || editable(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      muteKey(event, resolve('confirm'));
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [resolve]);
  const play = useCallback<Feedback>(
    (event, text, voice) => {
      if (event === 'type') {
        const speaker = voiceFor(voice, latest.current);
        if (speaker) speak(speaker, text ?? '');
        return;
      }
      const sound = resolve(event);
      if (sound) effect(sound);
    },
    [resolve],
  );
  const heard = soundFor('confirm', overrides);
  return (
    <HeardContext value={heard}>
      <FeedbackProvider play={play}>{children}</FeedbackProvider>
    </HeardContext>
  );
};

export interface Sound {
  /** Play one of the game's own effects; call what it returns to end it early */
  effect: (sound: Effect) => () => void;
  /**
   * Play a piece from its start, crossfading from the one before; null
   * stops. The same piece again plays on: pass one object (a module
   * constant, or memoised), since a new one each render starts over
   */
  music: (piece: Piece | null, options?: MusicOptions) => void;
  /** Stop the music at once, for a sound that must stand alone */
  cut: () => void;
  /** Bring in the music's tracks up to this layer */
  layers: (layer: number) => void;
  /** Silence the music while the game is paused */
  pause: (paused: boolean) => void;
  /** The switches, as stored under the provider's key */
  settings: SoundSettings;
  setSettings: (next: SoundSettings) => void;
  /** All off, or back on as it was; turned on, `confirm` plays */
  toggle: () => void;
}

/**
 * The game's own sound, beside the kit's: its effects and music as data,
 * and the switches for an options screen. Inside a `SoundProvider`.
 */
export const useSound = (): Sound => {
  const settings = useSyncExternalStore(subscribe, getSettings, () => SILENT);
  const heard = useContext(HeardContext);
  return useMemo(
    () => ({
      effect,
      music,
      cut,
      layers,
      pause,
      settings,
      setSettings,
      toggle: () => toggle(heard),
    }),
    [settings, heard],
  );
};
