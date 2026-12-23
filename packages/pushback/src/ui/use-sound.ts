'use client';

import type { Feedback, FeedbackEvent } from '@sebald/blip-ui';
import { useEffect, useSyncExternalStore } from 'react';

import type { Cue } from '../lib/audio/music';
import { DEFAULT_SOUND } from '../lib/audio/settings';
import type { BlipVoice, Effect } from './audio/effects';
import {
  arm,
  canPlay,
  effect,
  getSettings,
  muteKey,
  music,
  speak,
  subscribe,
} from './audio/engine';

const FEEDBACK: Partial<Record<Exclude<FeedbackEvent, 'type'>, Effect>> = {
  move: 'cursor',
  confirm: 'confirm',
  back: 'cancel',
  bump: 'bump',
  tick: 'tick',
  ping: 'flash',
};

export const feedback: Feedback = event => {
  const name = event === 'type' ? undefined : FEEDBACK[event];
  if (name) effect(name);
};

export const voiced =
  (voice: BlipVoice): Feedback =>
  (event, text) =>
    event === 'type' ? speak(voice, text ?? '') : feedback(event);

export const useSoundSettings = () =>
  useSyncExternalStore(subscribe, getSettings, () => DEFAULT_SOUND);

export const useSoundArm = () => useEffect(() => arm(), []);

export const useMusic = (cue: Cue | null | undefined, quiet = false) => {
  useEffect(() => {
    if (cue !== undefined) music(cue, { quiet });
  }, [cue, quiet]);
};

/**
 * M mutes and unmutes, on every screen and mid-duel. Taken before the
 * screens hear it, so it is not the any key that starts or ends the demo.
 */
export const useMuteKey = () =>
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'm') return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat)
        return;
      if (!canPlay()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      muteKey(event);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
