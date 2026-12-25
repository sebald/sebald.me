/**
 * The sound switches, per player and apart from any save, so erasing a
 * save keeps them. Off by default: nothing plays until the player turns
 * it on.
 */
export interface SoundSettings {
  /** The kit's and the game's effects */
  sound: boolean;
  music: boolean;
}

export const SILENT: SoundSettings = { sound: false, music: false };

/**
 * Reads what a game stored; `effects` is the name Pushback stored the
 * sound switch under before the kit had an engine, so its players keep
 * their choice
 */
export const parseSettings = (raw: string | null): SoundSettings => {
  if (!raw) return SILENT;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return SILENT;
    const { sound, effects, music } = value as Record<string, unknown>;
    return { sound: (sound ?? effects) === true, music: music === true };
  } catch {
    return SILENT;
  }
};

export interface SettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const storageOf = (storage?: SettingsStorage): SettingsStorage | null => {
  if (storage) return storage;
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

export const loadSettings = (
  key: string,
  storage?: SettingsStorage,
): SoundSettings => {
  const store = storageOf(storage);
  if (!store) return SILENT;
  try {
    return parseSettings(store.getItem(key));
  } catch {
    return SILENT;
  }
};

export const writeSettings = (
  key: string,
  settings: SoundSettings,
  storage?: SettingsStorage,
): void => {
  const store = storageOf(storage);
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(settings));
  } catch {
    // Quota or private mode: the game still plays, it just won't remember
  }
};
