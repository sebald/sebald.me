// The game's state and what can be done to it. Actions refuse what the state
// doesn't allow and say why; none of them asks the player anything, that is a
// screen's job.
import { useSyncExternalStore } from 'react';

import {
  FIXTURES,
  ITEMS,
  NAME_MAX,
  REST_COST,
  STANCES,
  type FixtureName,
  type GameState,
  type Options,
  type Tactics,
} from './data';

export type Refusal = {
  ok: false;
  reason: 'gold' | 'none' | 'full' | 'name';
};
export type Result = { ok: true } | Refusal;

const copy = (state: GameState): GameState => structuredClone(state);

let game: GameState = copy(FIXTURES.start);
const listeners = new Set<() => void>();

const set = (next: GameState) => {
  game = next;
  listeners.forEach(listener => listener());
};

/** The current game state */
export const getGame = () => game;

/** The current game state, re-rendering the component when it changes */
export const useGame = () =>
  useSyncExternalStore(
    listener => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    getGame,
    getGame,
  );

/** Replace the game with a fixture, as a new copy */
export const openFixture = (name: FixtureName) => set(copy(FIXTURES[name]));

const count = (id: string) =>
  game.pack.find(entry => entry.item === id)?.count ?? 0;

const withPack = (id: string, change: number): GameState['pack'] => {
  const next = count(id) + change;
  const held = game.pack.some(entry => entry.item === id);
  // Entries keep their place in the pack
  const pack = game.pack.map(entry =>
    entry.item === id ? { ...entry, count: next } : entry,
  );
  if (held) return pack.filter(entry => entry.count > 0);
  return next > 0 ? [...pack, { item: id, count: next }] : pack;
};

/** Buy one of an item: refused for an unknown item or too little gold */
export const buy = (id: string): Result => {
  const found = ITEMS.find(item => item.id === id);
  if (!found) return { ok: false, reason: 'none' };
  if (game.gold < found.price) return { ok: false, reason: 'gold' };
  set({
    ...game,
    gold: game.gold - found.price,
    pack: withPack(id, 1),
  });
  return { ok: true };
};

/** Sell one of an item from the pack: refused when there is none */
export const sell = (id: string): Result => {
  const found = ITEMS.find(item => item.id === id);
  if (!found || count(id) === 0) return { ok: false, reason: 'none' };
  set({
    ...game,
    gold: game.gold + found.sellPrice,
    pack: withPack(id, -1),
  });
  return { ok: true };
};

/** Save the game into a slot (0 to 2), whatever it held before */
export const save = (slot: number): Result => {
  const leader = game.party[0];
  if (!(slot in game.slots) || !leader) return { ok: false, reason: 'none' };
  const slots = [...game.slots] as GameState['slots'];
  slots[slot] = {
    place: game.place,
    leader: leader.name,
    level: leader.level,
    playtime: game.playtime,
    savedAt: new Date().toISOString(),
  };
  set({ ...game, slots });
  return { ok: true };
};

/**
 * Load a slot: the place and play time of the save come back. Refused for an
 * empty slot
 */
export const load = (slot: number): Result => {
  const saved = game.slots[slot];
  if (!saved) return { ok: false, reason: 'none' };
  set({ ...game, place: saved.place, playtime: saved.playtime, fight: null });
  return { ok: true };
};

/** Rest at camp: costs `REST_COST` gold, refused without it */
export const rest = (): Result => {
  if (game.gold < REST_COST) return { ok: false, reason: 'gold' };
  set({
    ...game,
    gold: game.gold - REST_COST,
    party: game.party.map(member => ({
      ...member,
      hp: member.maxHp,
      mp: member.maxMp,
    })),
  });
  return { ok: true };
};

/**
 * Use an item from the pack on a party member: it gives back its `restores`
 * HP, up to the member's most. Refused (`none`) for an item not in the pack,
 * one that can't be used at camp or an unknown member, and (`full`) for a
 * member already at full HP
 */
export const applyItem = (id: string, memberId: string): Result => {
  const found = ITEMS.find(item => item.id === id);
  const target = game.party.find(member => member.id === memberId);
  if (!found?.restores || count(id) === 0 || !target)
    return { ok: false, reason: 'none' };
  if (target.hp >= target.maxHp) return { ok: false, reason: 'full' };
  const restores = found.restores;
  set({
    ...game,
    pack: withPack(id, -1),
    party: game.party.map(member =>
      member.id === memberId
        ? { ...member, hp: Math.min(member.maxHp, member.hp + restores) }
        : member,
    ),
  });
  return { ok: true };
};

/**
 * Give a party member a new name, trimmed. Refused (`name`) when it is empty
 * or longer than `NAME_MAX`, and (`none`) for an unknown member
 */
export const rename = (memberId: string, name: string): Result => {
  const next = name.trim();
  if (!game.party.some(member => member.id === memberId))
    return { ok: false, reason: 'none' };
  if (!next || next.length > NAME_MAX) return { ok: false, reason: 'name' };
  set({
    ...game,
    party: game.party.map(member =>
      member.id === memberId ? { ...member, name: next } : member,
    ),
  });
  return { ok: true };
};

/**
 * Set a party member's tactics. `healBelow` is kept between 0 and 90 and
 * rounded to a step of 10. Refused (`none`) for an unknown member or stance,
 * or a share that isn't a number
 */
export const setTactics = (memberId: string, tactics: Tactics): Result => {
  if (
    !game.party.some(member => member.id === memberId) ||
    !STANCES.includes(tactics.stance) ||
    !Number.isFinite(tactics.healBelow)
  )
    return { ok: false, reason: 'none' };
  const healBelow = Math.min(
    90,
    Math.max(0, Math.round(tactics.healBelow / 10) * 10),
  );
  set({
    ...game,
    party: game.party.map(member =>
      member.id === memberId
        ? { ...member, tactics: { stance: tactics.stance, healBelow } }
        : member,
    ),
  });
  return { ok: true };
};

/** Change one option; the volumes stay between 0 and 10 */
export const setOption = <K extends keyof Options>(
  key: K,
  value: Options[K],
) => {
  const next =
    typeof value === 'number' ? Math.min(10, Math.max(0, value)) : value;
  set({ ...game, options: { ...game.options, [key]: next } });
};

/** End the run: back to a new game */
export const leaveRun = () => set(copy(FIXTURES.empty));
