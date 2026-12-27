import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CHARACTERS, SCENE_OF, bossIndex, characterById } from './characters';
import { createDuel } from './duel';
import { MAX_LINE_LENGTH, ROLES } from './lines';
import { openingFor } from './opening';
import { type RunState, createRunState, duelSetupFor } from './run';
import { holdFor, scriptFor } from './stage';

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
      const asks = [0, 1, 2].map(
        n => openingFor(beat(state, n), n).turns[0]?.text,
      );
      assert.equal(new Set(asks).size, 3);
    }
  });

  it('lets the Stakeholder start, on every first visit to them', () => {
    for (const role of ROLES)
      for (let seed = 0; seed < 6; seed++) {
        const state = run(role, seed);
        const boss = bossIndex(state.run);
        const first = beat(state, boss);
        assert.deepEqual(
          openingFor(first, boss).turns.map(({ by, text }) => [by, text]),
          [
            ['opponent', 'Here is my new user story for you.'],
            ['opponent', 'As a stakeholder, I want one more tiny change.'],
            ['player', 'So that...?'],
            ['opponent', 'So that your boss is happy.'],
            ['player', 'My boss is never happy.'],
            ['opponent', "I know. I'm your boss."],
            ['player', 'Can I make a tiny change to my last sentence?'],
          ],
        );
      }
  });

  it('keeps who the final boss is for that visit', () => {
    for (let seed = 0; seed < 6; seed++) {
      const state = run('pm', seed);
      const boss = bossIndex(state.run);
      const first = beat(state, boss);
      const others = [0, 1, 2].map(n => openingFor(beat(state, n), n));
      const again = { ...first, lost: [boss], attempts: boss + 1 };
      const after = openingFor(again, boss);
      assert.deepEqual(
        after.turns.map(({ by }) => by),
        ['player'],
      );
      for (const { turns } of [...others, after])
        for (const { text } of turns) assert.doesNotMatch(text, /boss/);
    }
  });

  it('gives the punch line a beat before it and after it', () => {
    const state = run();
    const boss = bossIndex(state.run);
    const lines = stepsOf(beat(state, boss), boss).filter(
      step => step.kind === 'line',
    );
    const holds = lines.map(line => holdFor(line.text, line.hold));
    const punch = lines.findIndex(({ text }) =>
      text.endsWith("I'm your boss."),
    );
    const usual = Math.max(...holds.slice(0, punch - 1));
    assert.ok(holds[punch - 1]! > usual);
    assert.ok(holds[punch]! > usual);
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
          const { turns, want } = openingFor(beat(state, n), n);
          const said = turns.map(({ text }) => text);
          for (const line of [...said, ...(want?.lines ?? [])])
            assert.ok(line.length <= MAX_LINE_LENGTH, line);
        }
      }
  });
});
