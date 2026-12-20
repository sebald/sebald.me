import type { Slot, Tier } from './characters';
import {
  type BossPairId,
  type PairId,
  ROLES,
  type Role,
  bossPairById,
  closersOf,
  deckPool,
  isBossPairId,
  isCloserId,
  pairById,
  poolOf,
} from './lines';
import type { Rng } from './random';

export type Attempt = 'first' | 'retry' | 'replay';

export const answerTo = (phrase: PairId | BossPairId): PairId =>
  isBossPairId(phrase) ? bossPairById(phrase).answeredBy : phrase;

export const buildMenu = (
  phrase: PairId | BossPairId,
  decoys: Slot['decoys'],
  size: number,
  rng: Rng,
  deck: readonly PairId[],
): PairId[] => {
  const answer = answerTo(phrase);
  const own = pairById(answer).role;
  let candidates: PairId[];
  switch (decoys) {
    case 'same':
      candidates = deckPool(deck, own);
      break;
    case 'two': {
      const other = rng.pick(ROLES.filter(role => role !== own))!;
      candidates = [...deckPool(deck, own), ...deckPool(deck, other)];
      break;
    }
    default:
      candidates = [...deck];
  }
  const wrong = candidates.filter(id => id !== answer);
  return rng.shuffle([answer, ...rng.sample(wrong, size - 1)]);
};

/**
 * Whether the opponent answers a phrase correctly: what is in its
 * repertoire (its own pool and what it knows; the boss knows it all) it
 * answers every time (or with `sure`, a slot's `sure`), the rest with
 * the slot's accuracy, and `fatigue`
 * (the rules' rate times the exchanges so far) comes off both.
 */
export const aiAnswers = (
  phrase: PairId,
  repertoire: readonly PairId[] | 'all',
  accuracy: number,
  rng: Rng,
  fatigue = 0,
  sure = 1,
): boolean => {
  const known = repertoire === 'all' || repertoire.includes(phrase);
  return rng.chance((known ? sure : accuracy) - fatigue);
};

export const aiWrongCounter = (
  phrase: PairId,
  rng: Rng,
  deck: readonly PairId[],
): PairId => {
  const role = pairById(phrase).role;
  const inDeck = deckPool(deck, role).filter(id => id !== phrase);
  const pool = inDeck.length > 0 ? inDeck : poolOf(role).map(p => p.id);
  return rng.pick(pool.filter(id => id !== phrase))!;
};

/**
 * The opponent's next phrase. On a first attempt and a replay, pairs the
 * player has not collected come first (collecting). On a retry the
 * opponent alternates, collected first, so the first exchange is one the
 * player can win from memory (the earned retry). Within a group the pick
 * is random; nothing repeats within a duel until the pool is used up.
 */
export const aiPick = (
  pool: readonly PairId[],
  options: {
    collected: readonly PairId[];
    thrown: readonly PairId[];
    attempt: Attempt;
    turn: number;
  },
  rng: Rng,
): PairId => {
  const thrown = new Set(options.thrown);
  let unused = pool.filter(id => !thrown.has(id));
  if (unused.length === 0) unused = [...pool];
  const collected = new Set(options.collected);
  const known = unused.filter(id => collected.has(id));
  const unknown = unused.filter(id => !collected.has(id));
  const order =
    options.attempt === 'retry' && options.turn % 2 === 0
      ? [known, unknown]
      : [unknown, known];
  return rng.pick(order.find(group => group.length > 0) ?? unused)!;
};

/**
 * Whether the opponent drops the mic now: tier 1 never (the first
 * colleague is where the player learns the duel, a mic drop there is a
 * wall), tier 2 as soon as it can, tier 3 holds it until the hit would
 * end the duel.
 */
export const aiDropsMic = (
  tier: Tier,
  options: {
    momentumFull: boolean;
    remaining: number;
    worth: number;
  },
): boolean =>
  tier !== 1 &&
  options.momentumFull &&
  (tier !== 3 || options.worth >= options.remaining);

export const aiCloser = (
  role: Role,
  thrown: readonly PairId[],
  rng: Rng,
): PairId => {
  const all = closersOf(role).map(pair => pair.id);
  const fresh = all.filter(id => !thrown.includes(id));
  return rng.pick(fresh.length > 0 ? fresh : all)!;
};

export const drawHand = (
  collected: readonly PairId[],
  spent: readonly PairId[],
  size: number,
  rng: Rng,
): PairId[] => {
  const used = new Set(spent);
  const pool = collected.filter(id => !isCloserId(id));
  const available = pool.filter(id => !used.has(id));
  return rng.sample(available.length > 0 ? available : pool, size);
};
