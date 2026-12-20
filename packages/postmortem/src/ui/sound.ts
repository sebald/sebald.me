'use client';

import { useSyncExternalStore } from 'react';

import { readJson, writeJson } from '../lib/storage';

/**
 * The shape and key of Blip UI's coming `SoundProvider` (contracts.md,
 * Sound provider), kept here until it lands so the switches the player
 * sets now carry over. Off until the player turns it on, apart from the
 * save
 */
export interface SoundSettings {
  sound: boolean;
  music: boolean;
}

export const SOUND_KEY = 'postmortem:sound';

const OFF: SoundSettings = { sound: false, music: false };

const parse = (raw: string | null): SoundSettings => {
  if (!raw) return OFF;
  const value: unknown = JSON.parse(raw);
  if (typeof value !== 'object' || value === null) return OFF;
  return {
    sound: 'sound' in value && value.sound === true,
    music: 'music' in value && value.music === true,
  };
};

let settings: SoundSettings | null = null;
const listeners = new Set<() => void>();

const current = () => (settings ??= readJson(SOUND_KEY, parse, OFF));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const setSoundSettings = (next: SoundSettings) => {
  settings = next;
  writeJson(SOUND_KEY, next);
  for (const listener of listeners) listener();
};

export const useSoundSettings = () =>
  useSyncExternalStore(subscribe, current, () => OFF);
