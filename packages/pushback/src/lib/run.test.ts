import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { RULES, bossIndex } from './characters';
import { type DuelState, createDuel, reduce } from './duel';
import { closersOf, deckPool, isPairId, poolPairs } from './lines';
import {
  attemptFor,
  bossUnlocked,
  canPlay,
  createRunState,
  duelSetupFor,
  endingsFor,
  nextSlot,
  recordDuel,
} from './run';

const playSlot = (
  run: ReturnType<typeof createRunState>,
  index: number,
  win: boolean,
) => {
  let s: DuelState = createDuel(
    duelSetupFor(run, index, { seed: index + 1, silence: false }),
  );
  s = reduce(s, { type: 'begin' });
  for (let guard = 0; guard < 100 && s.phase !== 'end'; guard++) {
    if (s.phase === 'defend') {
      const answer = s.exchange!.answer;
      s = reduce(s, {
        type: 'counter',
        phrase: win ? answer : s.menu.find(id => id !== answer)!,
      });
    } else if (s.phase === 'attack') {
      s = reduce(s, { type: 'throw', phrase: s.hand[0]! });
    } else {
      s = reduce(s, { type: 'continue' });
    }
  }
  return recordDuel(run, index, s);
};

describe('a run', () => {
  it('starts with exactly the own pool and closers collected and the first slot up', () => {
    const run = createRunState('dev', 'a', 3);
    assert.deepEqual(run.collected, [
      ...deckPool(run.run.deck, 'dev'),
      ...closersOf('dev').map(p => p.id),
    ]);
    assert.equal(poolPairs(run.collected).length, 8);
    assert.equal(nextSlot(run), 0);
    assert.ok(!bossUnlocked(run));
    assert.ok(!canPlay(run, bossIndex(run.run)));
    assert.ok(canPlay(run, 0));
    assert.ok(!canPlay(run, 1));
    assert.equal(attemptFor(run, 0), 'first');
    assert.ok(duelSetupFor(run, 0, { seed: 1, silence: true }).tutorial);
  });

  it('marks a lost slot for a retry and a beaten one for a replay', () => {
    let run = createRunState('pm', 'a', 5);
    run = playSlot(run, 0, false);
    assert.equal(attemptFor(run, 0), 'retry');
    assert.ok(!duelSetupFor(run, 0, { seed: 1, silence: true }).tutorial);
    assert.equal(nextSlot(run), 0);
    run = playSlot(run, 0, true);
    assert.equal(attemptFor(run, 0), 'replay');
    assert.ok(run.beaten[0]);
    assert.equal(nextSlot(run), 1);
    assert.ok(canPlay(run, 0));
    assert.ok(canPlay(run, 1));
    assert.ok(!canPlay(run, 2));
  });

  it("goes on with a colleague's fumbles in a rematch, and never collects one", () => {
    let run = createRunState('pm', 'a', 5);
    const turn = () =>
      duelSetupFor(run, 0, { seed: 1, silence: false }).fumbleTurn!;
    const start = turn();
    run = playSlot(run, 0, true);
    const heard = Object.values(run.fumbles!).reduce((a, b) => a + b, 0);
    assert.ok(heard > 0);
    assert.equal(turn(), start + heard);
    assert.ok(run.collected.every(isPairId));
  });

  it('plays on from a save without fumbles', () => {
    const { fumbles: _, ...old } = createRunState('pm', 'a', 5);
    assert.ok(playSlot(old, 0, true).fumbles);
  });

  it('keeps what the duel collected and adds up the stats', () => {
    let run = createRunState('designer', 'a', 8);
    run = playSlot(run, 0, true);
    assert.ok(poolPairs(run.collected).length <= 8 + 2);
    assert.ok(run.stats.exchangesWon >= RULES.reach);
    run = playSlot(run, 2, true);
    assert.ok(poolPairs(run.collected).length > 8);
    const { exchangesLost } = run.stats;
    run = playSlot(run, 1, false);
    assert.ok(run.stats.exchangesLost >= exchangesLost + RULES.reach);
  });

  it('unlocks the boss after three ticks and finishes on a boss win', () => {
    let run = createRunState('pm', 'a', 2);
    for (let index = 0; index < bossIndex(run.run); index++) {
      run = playSlot(run, index, true);
    }
    assert.ok(bossUnlocked(run));
    assert.ok(canPlay(run, bossIndex(run.run)));
    assert.ok(!run.finished);
    run = playSlot(run, bossIndex(run.run), true);
    assert.ok(run.finished);
    assert.equal(run.beaten[bossIndex(run.run)]?.flawless, true);
  });
});

describe('what a finished duel offers', () => {
  const kinds = (
    run: ReturnType<typeof createRunState>,
    index: number,
    won: boolean,
  ) => endingsFor(run, index, won).map(ending => ending.kind);

  it('goes on to the next colleague, then to the Stakeholder', () => {
    let run = createRunState('pm', 'a', 2);
    const boss = bossIndex(run.run);
    for (let index = 0; index < boss; index++) {
      run = playSlot(run, index, true);
      assert.deepEqual(endingsFor(run, index, true), [
        { kind: 'next', index: index + 1 },
        { kind: 'roster' },
      ]);
    }
    run = playSlot(run, boss, true);
    assert.deepEqual(kinds(run, boss, true), ['result']);
    // Everyone beaten: a replay has nobody to go on to
    assert.deepEqual(kinds(run, 0, true), ['roster']);
  });

  it('goes on to who is still to beat after a replay', () => {
    let run = createRunState('pm', 'a', 2);
    run = playSlot(run, 0, true);
    run = playSlot(run, 1, true);
    run = playSlot(run, 0, true);
    assert.deepEqual(endingsFor(run, 0, true)[0], { kind: 'next', index: 2 });
  });

  it('offers another try after a loss, and the result after the last', () => {
    let run = createRunState('pm', 'a', 2);
    run = playSlot(run, 0, false);
    assert.deepEqual(kinds(run, 0, false), ['retry', 'roster']);
    const boss = bossIndex(run.run);
    assert.deepEqual(kinds(run, boss, false), ['retry', 'result', 'roster']);
  });
});

describe('recordDuel', () => {
  const ended = (
    run: ReturnType<typeof createRunState>,
    winner: 'player' | 'opponent',
    {
      buddy = false,
      stats = {},
      fumbles = 0,
    }: {
      buddy?: boolean;
      stats?: Partial<DuelState['stats']>;
      fumbles?: number;
    } = {},
  ): DuelState => {
    const duel = createDuel(
      duelSetupFor(run, 0, { seed: 1, silence: false, buddy }),
    );
    return {
      ...duel,
      phase: 'end',
      winner,
      fumbles,
      stats: { ...duel.stats, ...stats },
    };
  };
  const start = () => createRunState('pm', 'a', 5);

  it('gives no flawless star with Buddy mode on', () => {
    const run = start();
    const flawless = (buddy: boolean) =>
      recordDuel(run, 0, ended(run, 'player', { buddy })).beaten[0]?.flawless;
    assert.equal(flawless(false), true);
    assert.equal(flawless(true), false);
  });

  it('keeps the star and the best score when a replay goes worse', () => {
    const run = start();
    const best = recordDuel(
      run,
      0,
      ended(run, 'player', { stats: { exchangesWon: 9 } }),
    );
    const again = recordDuel(
      best,
      0,
      ended(best, 'player', { stats: { exchangesWon: 3, exchangesLost: 2 } }),
    );
    assert.deepEqual(again.beaten, best.beaten);
  });

  it('lists a lost slot once, and a won one never', () => {
    let run = start();
    assert.deepEqual(recordDuel(run, 0, ended(run, 'player')).lost, []);
    run = recordDuel(run, 0, ended(run, 'opponent'));
    run = recordDuel(run, 0, ended(run, 'opponent'));
    assert.deepEqual(run.lost, [0]);
  });

  it('adds up every stat, the misses by pool', () => {
    const stats = {
      exchangesWon: 1,
      exchangesLost: 2,
      micDrops: 3,
      missesByPool: { pm: 4, dev: 5, designer: 6 },
      speed: 7,
    };
    let run = start();
    run = recordDuel(run, 0, ended(run, 'player', { stats }));
    run = recordDuel(run, 0, ended(run, 'player', { stats }));
    assert.deepEqual(run.stats, {
      exchangesWon: 2,
      exchangesLost: 4,
      micDrops: 6,
      missesByPool: { pm: 8, dev: 10, designer: 12 },
      speed: 14,
    });
  });

  it("counts a colleague's fumbles on, and leaves the other roles' alone", () => {
    const before = { pm: 1, dev: 2, designer: 3 };
    const run = { ...start(), fumbles: before };
    const duel = ended(run, 'player', { fumbles: 4 });
    const { role } = duel.setup.character;
    assert.ok(role !== 'boss');
    assert.deepEqual(recordDuel(run, 0, duel).fumbles, {
      ...before,
      [role]: before[role] + 4,
    });
  });
});

describe('the tutorial', () => {
  const isTutorial = (run: ReturnType<typeof createRunState>, index: number) =>
    duelSetupFor(run, index, { seed: 1, silence: false }).tutorial;

  it('is the first duel until it was played once, and no other', () => {
    const run = createRunState('pm', 'a', 5);
    assert.equal(isTutorial(run, 0), true);
    assert.equal(isTutorial(run, 1), false);
    assert.equal(isTutorial(playSlot(run, 0, true), 0), false);
    assert.equal(isTutorial(playSlot(run, 0, false), 0), false);
  });
});
