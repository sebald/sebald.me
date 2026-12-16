// The game's state and what can be done to it. Actions refuse what the state
// doesn't allow and say why; none of them asks the player anything, that is a
// screen's job.
import { useSyncExternalStore } from 'react';

import {
  FIXTURES,
  ITEMS,
  NAME_MAX,
  PLACES,
  REST_COST,
  type FixtureName,
  type GameState,
  type Options,
} from './data';

export type Refusal = {
  ok: false;
  reason: 'gold' | 'none' | 'full' | 'name' | 'points' | 'twice' | 'mp';
};
export type Result = { ok: true } | Refusal;

const copy = (state: GameState): GameState => structuredClone(state);

let game: GameState = copy(FIXTURES.start);
const listeners = new Set<() => void>();

/** Replace the game's state, telling every screen that reads it */
export const setGame = (next: GameState) => {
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
export const openFixture = (name: FixtureName) => setGame(copy(FIXTURES[name]));

const count = (id: string) =>
  game.pack.find(entry => entry.item === id)?.count ?? 0;

/** The pack (the game's, or the one given) with `change` more of an item */
export const withPack = (
  id: string,
  change: number,
  from: GameState['pack'] = game.pack,
): GameState['pack'] => {
  const held = from.find(entry => entry.item === id);
  const next = (held?.count ?? 0) + change;
  // Entries keep their place in the pack
  const pack = from.map(entry =>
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
  setGame({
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
  setGame({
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
  setGame({ ...game, slots });
  return { ok: true };
};

/**
 * Load a slot: the place and play time of the save come back. Refused for an
 * empty slot
 */
export const load = (slot: number): Result => {
  const saved = game.slots[slot];
  if (!saved) return { ok: false, reason: 'none' };
  setGame({
    ...game,
    place: saved.place,
    playtime: saved.playtime,
    fight: null,
  });
  return { ok: true };
};

/** Rest at camp: costs `REST_COST` gold, refused without it */
export const rest = (): Result => {
  if (game.gold < REST_COST) return { ok: false, reason: 'gold' };
  setGame({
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
  setGame({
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
  setGame({
    ...game,
    party: game.party.map(member =>
      member.id === memberId ? { ...member, name: next } : member,
    ),
  });
  return { ok: true };
};

/**
 * Travel to a place the party has been to, for its fare. Refused (`none`) for
 * a place unknown, not reached yet or where the party already is, and
 * (`gold`) without the fare
 */
export const travel = (place: string): Result => {
  const found = PLACES.find(p => p.name === place);
  if (!found || !game.reached.includes(place) || game.place === place)
    return { ok: false, reason: 'none' };
  if (game.gold < found.fare) return { ok: false, reason: 'gold' };
  setGame({ ...game, place, gold: game.gold - found.fare });
  return { ok: true };
};

/**
 * Add the last fight's spoils to the party: the gold, the items into the
 * pack, the experience to every member. A member whose experience reaches
 * `xpNext` goes up a level (what is over carries on, the next level needs
 * half as much again). Refused (`none`) when there is nothing to collect
 */
export const collectSpoils = (): Result => {
  const spoils = game.spoils;
  if (!spoils) return { ok: false, reason: 'none' };
  setGame({
    ...game,
    gold: game.gold + spoils.gold,
    pack: spoils.items.reduce(
      (pack, { item, count }) => withPack(item, count, pack),
      game.pack,
    ),
    spoils: null,
    party: game.party.map(member => {
      const xp = member.xp + spoils.xp;
      return xp >= member.xpNext
        ? {
            ...member,
            level: member.level + 1,
            xp: xp - member.xpNext,
            xpNext: Math.round(member.xpNext * 1.5),
          }
        : { ...member, xp };
    }),
  });
  return { ok: true };
};

/** The news has been told: it is cleared */
export const readNews = () => setGame({ ...game, news: [] });

/** Start over: a new game, with every save slot cleared */
export const newGame = () => setGame(copy(FIXTURES.empty));

/** Change one option; the volumes stay between 0 and 10 */
export const setOption = <K extends keyof Options>(
  key: K,
  value: Options[K],
) => {
  const next =
    typeof value === 'number' ? Math.min(10, Math.max(0, value)) : value;
  setGame({ ...game, options: { ...game.options, [key]: next } });
};

/** End the run: back to a new game */
export const leaveRun = newGame;
