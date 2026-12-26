'use client';

import { useSound } from '@sebald/blip-ui';
import { useCallback, useEffect } from 'react';

import { type Cue, MUSIC } from '../lib/audio/music';
import { EFFECTS, type EffectName } from './sounds';

/** Whether this browser can play anything: without it the switches hide */
export const canPlay = () =>
  typeof window !== 'undefined' && 'AudioContext' in window;

/** Play one of the game's effects by its name */
export const useSfx = () => {
  const { effect } = useSound();
  return useCallback((name: EffectName) => effect(EFFECTS[name]), [effect]);
};

/** The piece for a cue while this is mounted; undefined leaves the music as it is */
export const useMusic = (cue: Cue | null | undefined, quiet = false) => {
  const { music } = useSound();
  useEffect(() => {
    if (cue !== undefined) music(cue === null ? null : MUSIC[cue], { quiet });
  }, [music, cue, quiet]);
};
