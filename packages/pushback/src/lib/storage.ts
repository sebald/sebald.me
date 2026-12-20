export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

export const storageOrNull = (
  storage?: KeyValueStorage,
): KeyValueStorage | null => {
  if (storage) return storage;
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

export const readJson = <T>(
  key: string,
  parse: (raw: string | null) => T,
  fallback: T,
  storage?: KeyValueStorage,
): T => {
  const store = storageOrNull(storage);
  if (!store) return fallback;
  try {
    return parse(store.getItem(key));
  } catch {
    return fallback;
  }
};

export const writeJson = (
  key: string,
  value: unknown,
  storage?: KeyValueStorage,
): void => {
  const store = storageOrNull(storage);
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Quota or private mode: the game still plays, it just won't persist
  }
};
