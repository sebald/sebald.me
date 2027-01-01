import {
  CHARACTERS,
  type Look,
  LOOKS,
  MODE_ORDER,
  type Mode,
} from './characters';
import type { DuelState } from './duel';
import { type PairId, type Role, ROLES, isCloserId, isPairId } from './lines';
import { type RunState, createRunState, recordDuel } from './run';
import { type KeyValueStorage, readJson, writeJson } from './storage';

export const SAVE_KEY = 'pushback';
export const SAVE_VERSION = 4;

export interface SavedRun extends RunState {
  look: Look;
}

export interface Save {
  version: typeof SAVE_VERSION;
  mode: Mode;
  /**
   * The run in play, one at a time: a new one replaces it. A finished
   * run stays until then, so its result can still be read.
   */
  run: SavedRun | null;
  shipped: Partial<Record<Role, Look>>;
  /**
   * Every pair collected in any run: the glossary, which outlives the
   * runs. A record only; a new run starts cold with a fresh deck.
   */
  glossary: PairId[];
}

export const emptySave = (
  mode: Mode = 'easy',
  glossary: PairId[] = [],
): Save => ({
  version: SAVE_VERSION,
  mode,
  run: null,
  shipped: {},
  glossary,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const CHARACTER_IDS = new Set<string>(CHARACTERS.map(c => c.id));
const TIERS = new Set<unknown>([1, 2, 3, 'boss']);
const DECOYS = new Set<unknown>(['any', 'two', 'same', 'all']);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** Counts, seeds and indices: a fraction would index past every list */
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

const isRunSlot = (value: unknown): boolean => {
  if (!isRecord(value)) return false;
  if (
    typeof value.character !== 'string' ||
    !CHARACTER_IDS.has(value.character)
  )
    return false;
  const { slot } = value;
  return (
    isRecord(slot) &&
    TIERS.has(slot.tier) &&
    isFiniteNumber(slot.accuracy) &&
    isCount(slot.menu) &&
    slot.menu > 0 &&
    (slot.sure === undefined || isFiniteNumber(slot.sure)) &&
    DECOYS.has(slot.decoys) &&
    typeof slot.silence === 'boolean'
  );
};

const isFumbles = (value: unknown): boolean => {
  if (value === undefined) return true;
  if (!isRecord(value)) return false;
  return ROLES.every(role => value[role] === undefined || isCount(value[role]));
};

const isStats = (value: unknown): boolean => {
  if (
    !isRecord(value) ||
    !isFiniteNumber(value.exchangesWon) ||
    !isFiniteNumber(value.exchangesLost) ||
    !isFiniteNumber(value.micDrops) ||
    !isFiniteNumber(value.speed) ||
    !isRecord(value.missesByPool)
  )
    return false;
  const misses = value.missesByPool;
  return ROLES.every(role => isFiniteNumber(misses[role]));
};

const isSavedRun = (value: unknown): value is SavedRun => {
  if (
    !isRecord(value) ||
    !ROLES.includes(value.role as Role) ||
    (value.look !== 'a' && value.look !== 'b') ||
    !isRecord(value.run) ||
    !isCount(value.run.seed) ||
    !Array.isArray(value.run.slots) ||
    value.run.slots.length === 0 ||
    !value.run.slots.every(
      (slot, i, all) =>
        isRunSlot(slot) &&
        // `openingFor` gives the Stakeholder's scene to the last slot only
        ((slot as { character: string }).character !== 'stakeholder' ||
          i === all.length - 1),
    ) ||
    !Array.isArray(value.run.deck) ||
    value.run.deck.length === 0 ||
    !value.run.deck.every(id => isPairId(id) && !isCloserId(id)) ||
    !isRecord(value.beaten) ||
    !Array.isArray(value.lost) ||
    !value.lost.every(isCount) ||
    !Array.isArray(value.collected) ||
    !value.collected.every(id => isPairId(id)) ||
    // A hand is drawn from these: closers alone would leave an attack empty
    !value.collected.some(id => !isCloserId(id as string)) ||
    typeof value.finished !== 'boolean' ||
    !isCount(value.attempts) ||
    !isFumbles(value.fumbles) ||
    !isStats(value.stats)
  )
    return false;
  return Object.values(value.beaten).every(
    entry =>
      isRecord(entry) &&
      typeof entry.flawless === 'boolean' &&
      isFiniteNumber(entry.score),
  );
};

const parseRun = (value: unknown): SavedRun | null =>
  isSavedRun(value)
    ? {
        ...value,
        mode: MODE_ORDER.includes(value.mode as Mode) ? value.mode : undefined,
      }
    : null;

const parseShipped = (value: unknown): Save['shipped'] => {
  const shipped: Save['shipped'] = {};
  if (!isRecord(value)) return shipped;
  for (const role of ROLES) {
    const look = value[role];
    if (look === 'a' || look === 'b') shipped[role] = look;
  }
  return shipped;
};

export const parseSave = (raw: string | null): Save | null => {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== SAVE_VERSION) return null;
  const glossary = Array.isArray(data.glossary)
    ? data.glossary.filter((id): id is PairId => isPairId(id))
    : [];
  // A save with an odd mode plays easy
  const mode: Mode = MODE_ORDER.includes(data.mode as Mode)
    ? (data.mode as Mode)
    : 'easy';
  return {
    version: SAVE_VERSION,
    mode,
    run: parseRun(data.run),
    shipped: parseShipped(data.shipped),
    glossary,
  };
};

export const loadSave = (storage?: KeyValueStorage): Save | null =>
  readJson(SAVE_KEY, parseSave, null, storage);

export const writeSave = (save: Save, storage?: KeyValueStorage): void =>
  writeJson(SAVE_KEY, save, storage);

export const startRun = (
  save: Save,
  role: Role,
  look: Look,
  seed: number = Date.now(),
): Save => ({
  ...save,
  run: { ...createRunState(role, look, seed), look, mode: save.mode },
});

export const finishDuel = (
  save: Save,
  index: number,
  duel: DuelState,
): Save => {
  const { run } = save;
  if (!run) return save;
  const known = new Set(save.glossary);
  const next = recordDuel(run, index, duel);
  return {
    ...save,
    run: next,
    shipped: next.finished
      ? { ...save.shipped, [next.role]: next.look }
      : save.shipped,
    glossary: [
      ...save.glossary,
      ...duel.collected.filter(id => !known.has(id)),
    ],
  };
};

/**
 * Switch the mode. A run is played in one mode, so its score means one
 * thing: switching starts over, the run, the stamps and the glossary gone
 */
export const setMode = (save: Save, mode: Mode): Save =>
  mode === save.mode ? save : emptySave(mode);

export const hasProgress = (save: Save): boolean =>
  save.run !== null ||
  Object.keys(save.shipped).length > 0 ||
  save.glossary.length > 0;

export const openRun = (save: Save): SavedRun | null =>
  save.run && !save.run.finished ? save.run : null;

export const resetSave = (save: Save): Save => emptySave(save.mode);

export const playerName = (role: Role, look: Look): string =>
  LOOKS[role][look].name;
