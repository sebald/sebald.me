import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CHARACTERS, SCENE_OF, bossIndex, characterById } from './characters';
import { createDuel } from './duel';
import { MAX_LINE_LENGTH, ROLES } from './lines';
import { openingFor } from './opening';
import { type RunState, createRunState, duelSetupFor } from './run';
import { scriptFor } from './stage';

const run = (role = ROLES[0]!, seed = 1): RunState =>
  createRunState(role, 'a', seed);

const beat = (state: RunState, count: number): RunState => ({
  ...state,
  attempts: count,
  beaten: Object.fromEntries(
    Array.from({ length: count }, (_, i) => [i, { flawless: false, score: 1 }]),
  ),
});

const stepsOf = (state: RunState, index: number, arena = true) =>
  scriptFor(
    createDuel(duelSetupFor(state, index, { seed: 1, silence: false })),
    arena,
  );

describe('the opening of a duel', () => {
  it('says once a run what it is about, before its first duel only', () => {
    assert.ok(openingFor(run(), 0).want);
    assert.equal(openingFor(beat(run(), 1), 1).want, undefined);
    const lost = { ...run(), lost: [0], attempts: 1 };
    assert.equal(openingFor(lost, 0).want, undefined);
  });

  it('is somewhere else than the first duel, whoever that is against', () => {
    for (const role of ROLES)
      for (let seed = 0; seed < 30; seed++) {
        const state = run(role, seed);
        const first = characterById(state.run.slots[0]!.character);
        const { want } = openingFor(state, 0);
        assert.notEqual(want?.room, SCENE_OF[first.role]);
        assert.notEqual(want?.room, 'office');
      }
  });

  it('knows how many have said yes', () => {
    for (let seed = 0; seed < 6; seed++) {
      const state = run('pm', seed);
      const asks = [0, 1, 2].map(n => openingFor(beat(state, n), n).ask);
      assert.equal(new Set(asks).size, 3);
    }
  });

  it('finds out who the final boss is, on every first visit to them', () => {
    for (const role of ROLES)
      for (let seed = 0; seed < 6; seed++) {
        const state = run(role, seed);
        const boss = bossIndex(state.run);
        const first = beat(state, boss);
        assert.equal(
          openingFor(first, boss).ask,
          'So the final boss is my actual boss.',
        );
        for (let before = 0; before < boss; before++)
          assert.doesNotMatch(
            openingFor(beat(state, before), before).ask,
            /boss/,
          );
        const again = { ...first, lost: [boss], attempts: boss + 1 };
        assert.doesNotMatch(openingFor(again, boss).ask, /boss/);
      }
  });

  it('is short the second time', () => {
    const lost = { ...run(), lost: [0], attempts: 1 };
    const steps = stepsOf(lost, 0);
    assert.deepEqual(
      steps.map(step => step.kind),
      ['line'],
    );
    assert.equal(steps[0]?.kind === 'line' && steps[0].speaker, 'player');
  });

  it('walks in on them, asks, and gets their intro as the answer', () => {
    const steps = stepsOf(beat(run(), 1), 1);
    assert.deepEqual(
      steps.map(step => (step.kind === 'line' ? step.speaker : step.kind)),
      ['enter', 'player', 'opponent'],
    );
  });

  it('has nobody walk in without the arena', () => {
    assert.ok(
      stepsOf(beat(run(), 1), 1, false).every(step => step.kind === 'line'),
    );
  });

  it('leaves the lines up to be read where they are not typed', () => {
    for (const step of stepsOf(run(), 0, false))
      assert.equal(step.kind === 'line' && step.hold, undefined);
  });

  it('fits two rows of the dialogue box, whoever is named', () => {
    for (const role of ROLES)
      for (let seed = 0; seed < CHARACTERS.length * 2; seed++) {
        const state = run(role, seed);
        for (const n of [0, 1, 2, 3]) {
          const { ask, want } = openingFor(beat(state, n), n);
          for (const line of [ask, ...(want?.lines ?? [])])
            assert.ok(line.length <= MAX_LINE_LENGTH, line);
        }
      }
  });
});
