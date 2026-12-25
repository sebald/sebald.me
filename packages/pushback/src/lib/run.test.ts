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
