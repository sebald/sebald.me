import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Effect, Voice } from './effect';
import { KIT_SOUNDS, KIT_VOICE, soundFor, voiceFor } from './kit';

const GONG: Effect = {
  notes: [{ channel: 'triangle', at: 0, midi: 40, seconds: 1, volume: 0.5 }],
};
const BOSS: Voice = {
  notes: [
    {
      channel: 'pulse',
      at: 0,
      duty: 0.125,
      midi: 96,
      seconds: 0.015,
      volume: 0.06,
    },
  ],
};

describe('the kit’s sounds', () => {
  it('play for every event without the game bringing any', () => {
    for (const event of Object.keys(KIT_SOUNDS) as (keyof typeof KIT_SOUNDS)[])
      assert.equal(soundFor(event), KIT_SOUNDS[event]);
    assert.equal(voiceFor(undefined), KIT_VOICE);
  });

  it('give way to the game’s, one at a time', () => {
    const overrides = { stamp: GONG, open: null };
    assert.equal(soundFor('stamp', overrides), GONG);
    assert.equal(soundFor('open', overrides), null);
    assert.equal(soundFor('close', overrides), KIT_SOUNDS.close);
  });

  it('let a line’s own voice speak over the game’s', () => {
    assert.equal(voiceFor(undefined, { type: BOSS }), BOSS);
    assert.equal(voiceFor(undefined, { type: null }), null);
    assert.equal(voiceFor(KIT_VOICE, { type: null }), KIT_VOICE);
  });

  it('are notes on the chip’s three channels, each one heard', () => {
    for (const effect of [...Object.values(KIT_SOUNDS), KIT_VOICE])
      for (const note of effect.notes) {
        assert.ok(note.seconds > 0 && note.volume > 0 && note.volume <= 1);
        assert.ok(note.at >= 0);
      }
  });
});
