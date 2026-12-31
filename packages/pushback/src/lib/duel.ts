/**
 * One duel as a pure state machine: `reduce(state, action)` returns the
 * next state and never touches the DOM or a timer. The opponent's moves
 * happen inside the reducer (seeded), so the UI only dispatches what the
 * player does and the ticks of the silence bar.
 *
 * Phases: intro → attack ⇄ defend → resolve → (attack | defend | end).
 * Against the Stakeholder the opponent keeps the initiative; the only
 * attack phase the player gets is the interrupt at full momentum.
 */
import {
  type Attempt,
  aiAnswers,
  aiCloser,
  aiDropsMic,
  aiPick,
  answerTo,
  buildMenu,
  drawHand,
} from './ai';
import {
  type Character,
  type Mode,
  RULES,
  type Rules,
  type Slot,
} from './characters';
import {
  BOSS_PAIRS,
  type BossPairId,
  type FumbleId,
  type PairId,
  type Role,
  closersOf,
  fumbleInTurn,
  inTurn,
  isBossPairId,
  pairById,
  poolOfPhrase,
} from './lines';
import type { Opening } from './opening';
import { Rng, seedRng } from './random';

export type Side = 'player' | 'opponent';
type Phase = 'intro' | 'attack' | 'defend' | 'resolve' | 'end';

export interface DuelSetup {
  role: Role;
  character: Character;
  slot: Slot;
  attempt: Attempt;
  deck: readonly PairId[];
  repertoire: readonly PairId[];
  collected: readonly PairId[];
  seed: number;
  /**
   * Moves on with every duel of a run, from the run's seed: the intro and
   * the barks are picked in turn by it (`inTurn`)
   */
  encounter?: number;
  /** What it opens with; without one (the demo) only their intro */
  opening?: Opening;
  /**
   * Where the opponent's fumbles go on from, so a rematch doesn't start
   * with the ones just heard
   */
  fumbleTurn?: number;
  silence: boolean;
  tutorial?: boolean;
  /** Buddy mode is on: presentation only, but no flawless star */
  buddy?: boolean;
  rules?: Rules;
  mode?: Mode;
}

export interface Exchange {
  by: Side;
  phrase: PairId | BossPairId;
  micDrop: boolean;
  answer: PairId;
}

export interface Outcome {
  winner: Side;
  picked: PairId | FumbleId | 'fallback' | null;
  fast: boolean;
  worth: number;
  offline: boolean;
}

export interface DuelStats {
  exchangesWon: number;
  exchangesLost: number;
  micDrops: number;
  missesByPool: Record<Role, number>;
  speed: number;
}

export interface DuelState {
  setup: DuelSetup;
  rules: Rules;
  boss: boolean;
  phase: Phase;
  scale: number;
  momentum: Record<Side, number>;
  collected: PairId[];
  /** The comeback the last exchange added to `collected`, if it was new */
  learned: PairId | null;
  spent: PairId[];
  hand: PairId[];
  closer: PairId | null;
  exchange: Exchange | null;
  menu: PairId[];
  silence: { elapsed: number; limit: number } | null;
  answerMs: number;
  outcome: Outcome | null;
  thrown: PairId[];
  bossQueue: BossPairId[];
  turn: number;
  exchanges: number;
  /** Exchanges the player has lost since the last one won */
  lostInARow: number;
  fumbles: number;
  winner: Side | null;
  lastMissPool: Role | null;
  stats: DuelStats;
  rng: number;
}

export type DuelAction =
  | { type: 'begin' }
  | { type: 'throw'; phrase: PairId }
  | { type: 'counter'; phrase: PairId }
  | { type: 'tick'; ms: number }
  | { type: 'continue' };

export const emptyStats = (): DuelStats => ({
  exchangesWon: 0,
  exchangesLost: 0,
  micDrops: 0,
  missesByPool: { pm: 0, dev: 0, designer: 0 },
  speed: 0,
});

const other = (side: Side): Side => (side === 'player' ? 'opponent' : 'player');

export const createDuel = (setup: DuelSetup): DuelState => {
  const rules = setup.rules ?? RULES;
  const boss = setup.character.role === 'boss';
  const rng = new Rng(seedRng(setup.seed));
  const bossQueue = boss ? rng.shuffle(bossPhrasesIn(setup.deck)) : [];
  return {
    setup,
    rules,
    boss,
    phase: 'intro',
    scale: 0,
    momentum: { player: 0, opponent: 0 },
    collected: [...setup.collected],
    learned: null,
    spent: [],
    hand: [],
    closer: null,
    exchange: null,
    menu: [],
    silence: null,
    answerMs: 0,
    outcome: null,
    thrown: [],
    bossQueue,
    turn: 0,
    exchanges: 0,
    lostInARow: 0,
    fumbles: 0,
    winner: null,
    lastMissPool: null,
    stats: emptyStats(),
    rng: rng.state,
  };
};

export const bossPhrasesIn = (deck: readonly PairId[]): BossPairId[] => {
  const inDeck = BOSS_PAIRS.filter(p => deck.includes(p.answeredBy));
  return (inDeck.length > 0 ? inDeck : BOSS_PAIRS).map(p => p.id);
};

export const toWin = (state: DuelState): number =>
  state.boss ? state.rules.bossReach : state.rules.reach;

export const toLose = (state: DuelState): number =>
  state.boss ? state.rules.bossMisses : state.rules.reach;

export const showsHint = (state: DuelState): boolean =>
  state.setup.tutorial === true &&
  state.exchanges === 0 &&
  state.phase === 'defend';

export const SCORE = {
  exchange: 100,
  speed: 100,
  micDrop: 200,
  win: 500,
  flawless: 500,
  boss: 1000,
} as const;

const menuWords = (menu: readonly PairId[]): number =>
  menu.reduce((n, id) => n + wordCount(pairById(id).counter), 0);

/**
 * The time a median reader needs for a menu's counters, in ms: the
 * yardstick for speed points, the same in every mode, timer or not
 */
export const readingMs = (menu: readonly PairId[]): number =>
  (menuWords(menu) / RULES.reading.wordsPerSecond) * 1000;

export const speedPoints = (answerMs: number, reading: number): number =>
  reading <= 0
    ? 0
    : Math.round(SCORE.speed * Math.max(0, 1 - answerMs / reading));

export const wordCount = (text: string): number =>
  text.trim().split(/\s+/).filter(Boolean).length;

export const silenceLimit = (
  rules: Rules,
  menu: readonly PairId[],
  micDrop: boolean,
): number => {
  const seconds =
    (menuWords(menu) / rules.reading.wordsPerSecond) *
    rules.reading.share *
    (micDrop ? rules.micDrop.silence : 1);
  return Math.round(seconds * 8) * 125;
};

const silenceFor = (
  state: DuelState,
  menu: readonly PairId[],
  micDrop: boolean,
) =>
  state.setup.silence && state.setup.slot.silence && state.rules.timer
    ? { elapsed: 0, limit: silenceLimit(state.rules, menu, micDrop) }
    : null;

const opponentThrows = (state: DuelState): DuelState => {
  const rng = new Rng(state.rng);
  const { slot } = state.setup;
  let phrase: PairId | BossPairId;
  let micDrop = false;
  let bossQueue = state.bossQueue;
  if (state.boss) {
    // A long barrage goes round again, never repeating the last phrase
    if (bossQueue.length === 0) {
      const last = state.exchange?.phrase;
      bossQueue = rng.shuffle(
        bossPhrasesIn(state.setup.deck).filter(id => id !== last),
      );
    }
    [phrase, ...bossQueue] = bossQueue as [BossPairId, ...BossPairId[]];
  } else {
    micDrop = aiDropsMic(slot.tier, {
      momentumFull: state.momentum.opponent >= state.rules.momentum,
      remaining: toLose(state) + state.scale,
      worth: state.rules.micDrop.worth,
    });
    phrase = micDrop
      ? aiCloser(state.setup.character.role as Role, state.thrown, rng)
      : aiPick(
          state.setup.repertoire,
          {
            collected: state.collected,
            thrown: state.thrown,
            attempt: state.setup.attempt,
            turn: state.turn,
          },
          rng,
        );
  }
  const size =
    (micDrop ? state.rules.micDrop.menu : slot.menu) + state.rules.menuExtra;
  const menu = buildMenu(phrase, slot.decoys, size, rng, state.setup.deck);
  return {
    ...state,
    phase: 'defend',
    exchange: { by: 'opponent', phrase, micDrop, answer: answerTo(phrase) },
    menu,
    silence: silenceFor(state, menu, micDrop),
    answerMs: 0,
    outcome: null,
    thrown: isBossPairId(phrase) ? state.thrown : [...state.thrown, phrase],
    bossQueue,
    turn: state.turn + 1,
    momentum: micDrop ? { ...state.momentum, opponent: 0 } : state.momentum,
    rng: rng.state,
  };
};

/**
 * The closer the player is offered at full momentum: their role's three
 * in turn, from a start set by the duel's seed, moving on with every
 * mic drop thrown, so the one on offer stays until it is used.
 */
const closerFor = (state: DuelState): PairId =>
  inTurn(
    closersOf(state.setup.role),
    Math.abs(state.setup.seed) + state.stats.micDrops,
  ).id;

/**
 * The player gets the initiative: a hand, and a closer if full, which
 * takes one of the hand's places, so the menu is never longer
 */
const playerAttacks = (state: DuelState): DuelState => {
  const rng = new Rng(state.rng);
  const closer =
    state.momentum.player >= state.rules.momentum ? closerFor(state) : null;
  const size = closer ? state.rules.hand - 1 : state.rules.hand;
  const hand = drawHand(state.collected, state.spent, size, rng);
  return {
    ...state,
    phase: 'attack',
    hand,
    closer,
    exchange: null,
    menu: [],
    silence: null,
    outcome: null,
    rng: rng.state,
  };
};

const nextExchange = (state: DuelState): DuelState =>
  (
    state.boss
      ? state.momentum.player >= state.rules.momentum
      : state.outcome?.winner === 'player'
  )
    ? playerAttacks(state)
    : opponentThrows(state);

const worthOf = (rules: Rules, exchange: Exchange): number =>
  exchange.micDrop ? rules.micDrop.worth : 1;

const resolve = (state: DuelState, outcome: Outcome): DuelState => {
  const { exchange } = state;
  if (!exchange) return state;
  const { winner } = outcome;
  const loser = other(winner);
  const step = winner === 'player' ? outcome.worth : -outcome.worth;
  const scale = Math.max(
    -toLose(state),
    Math.min(toWin(state), state.scale + step),
  );
  const momentum = {
    ...state.momentum,
    [loser]:
      state.rules.momentumLoss === 'all'
        ? 0
        : Math.max(0, state.momentum[loser] - state.rules.momentumLoss),
  };
  const winnerGains = winner === exchange.by || outcome.fast;
  if (winnerGains && !outcome.offline) {
    momentum[winner] = Math.min(momentum[winner] + 1, state.rules.momentum);
  }

  const stats: DuelStats = {
    ...state.stats,
    missesByPool: { ...state.stats.missesByPool },
  };
  let lastMissPool = state.lastMissPool;
  if (winner === 'player') stats.exchangesWon++;
  else stats.exchangesLost++;
  if (exchange.by === 'player' && exchange.micDrop) stats.micDrops++;
  const playerMissed = exchange.by === 'opponent' && winner === 'opponent';
  if (playerMissed) {
    const pool = poolOfPhrase(exchange.phrase);
    stats.missesByPool[pool]++;
    lastMissPool = pool;
  }

  // The comeback to what the player defended against is collected, met or
  // missed; the Stakeholder's phrases are his own, their comebacks are not
  const learned =
    exchange.by === 'opponent' && !state.collected.includes(exchange.answer)
      ? exchange.answer
      : null;

  let duelWinner: Side | null = null;
  if (scale >= toWin(state)) duelWinner = 'player';
  else if (scale <= -toLose(state)) duelWinner = 'opponent';

  return {
    ...state,
    phase: 'resolve',
    scale,
    momentum,
    collected: learned ? [...state.collected, learned] : state.collected,
    learned,
    outcome,
    silence: null,
    stats,
    lastMissPool,
    exchanges: state.exchanges + 1,
    lostInARow: winner === 'opponent' ? state.lostInARow + 1 : 0,
    winner: duelWinner,
  };
};

const playerCounters = (
  state: DuelState,
  picked: PairId | 'fallback',
): DuelState => {
  const { exchange, silence } = state;
  if (!exchange) return state;
  const right = picked === exchange.answer;
  const fast = silence === null || silence.elapsed < silence.limit / 2;
  const speed = right ? speedPoints(state.answerMs, readingMs(state.menu)) : 0;
  const scored = {
    ...state,
    stats: { ...state.stats, speed: state.stats.speed + speed },
  };
  return resolve(scored, {
    winner: right ? 'player' : 'opponent',
    picked,
    fast: right && fast,
    worth: worthOf(state.rules, exchange),
    offline: false,
  });
};

const playerThrows = (state: DuelState, phrase: PairId): DuelState => {
  const rng = new Rng(state.rng);
  // Throwing the closer is the mic drop; at the boss every throw is the
  // interrupt, which is one too
  const exchange: Exchange = {
    by: 'player',
    phrase,
    micDrop: phrase === state.closer || state.boss,
    answer: phrase,
  };
  const spent = [...state.spent, phrase];
  const momentum = exchange.micDrop
    ? { ...state.momentum, player: 0 }
    : state.momentum;
  const thrown: DuelState = {
    ...state,
    exchange,
    spent,
    hand: [],
    closer: null,
    momentum,
  };
  if (state.boss) {
    return {
      ...resolve(thrown, {
        winner: 'player',
        picked: null,
        fast: true,
        worth: state.rules.micDrop.worth,
        offline: true,
      }),
      rng: rng.state,
    };
  }
  const { slot, repertoire, character, fumbleTurn = 0 } = state.setup;
  const answered = aiAnswers(
    phrase,
    repertoire,
    slot.accuracy,
    rng,
    state.rules.fatigue * state.exchanges,
    slot.sure,
  );
  const picked = answered
    ? phrase
    : fumbleInTurn(character.role as Role, fumbleTurn + state.fumbles);
  return {
    ...resolve(thrown, {
      winner: answered ? 'opponent' : 'player',
      picked,
      fast: true,
      worth: worthOf(state.rules, exchange),
      offline: false,
    }),
    fumbles: state.fumbles + (answered ? 0 : 1),
    rng: rng.state,
  };
};

export const reduce = (state: DuelState, action: DuelAction): DuelState => {
  switch (action.type) {
    case 'begin':
      return state.phase === 'intro' ? nextExchange(state) : state;
    case 'throw': {
      const offered =
        state.hand.includes(action.phrase) || action.phrase === state.closer;
      if (state.phase !== 'attack' || !offered) return state;
      return playerThrows(state, action.phrase);
    }
    case 'counter':
      if (state.phase !== 'defend' || !state.menu.includes(action.phrase)) {
        return state;
      }
      return playerCounters(state, action.phrase);
    case 'tick': {
      if (state.phase !== 'defend') return state;
      const answerMs = state.answerMs + action.ms;
      if (!state.silence) return { ...state, answerMs };
      const elapsed = state.silence.elapsed + action.ms;
      const silence = { ...state.silence, elapsed };
      const ticked = { ...state, answerMs, silence };
      return elapsed >= silence.limit
        ? playerCounters(ticked, 'fallback')
        : ticked;
    }
    case 'continue':
      if (state.phase !== 'resolve') return state;
      if (state.winner) {
        return { ...state, phase: 'end', menu: [], hand: [] };
      }
      return nextExchange(state);
  }
};

export const isFlawless = (state: DuelState): boolean =>
  state.winner === 'player' && state.stats.exchangesLost === 0;

/** Flawless stars, call and bonus are only earned without buddy mode */
export const earnedFlawless = (state: DuelState): boolean =>
  isFlawless(state) && state.setup.buddy !== true;

export const duelScore = (state: DuelState): number => {
  if (state.winner !== 'player') return 0;
  const { stats } = state;
  const points =
    stats.exchangesWon * SCORE.exchange +
    stats.speed +
    stats.micDrops * SCORE.micDrop +
    SCORE.win +
    (earnedFlawless(state) ? SCORE.flawless : 0) +
    (state.boss ? SCORE.boss : 0);
  return Math.round((points * state.rules.score) / 10) * 10;
};
