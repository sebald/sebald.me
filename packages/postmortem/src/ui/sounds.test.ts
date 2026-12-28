import { compile, fitsChip } from '@sebald/blip-ui/sound';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PEOPLE } from '../lib/cast';
import { FLIGHT_MS, STEP_MS } from './ghost-moves';
import { OFFICE_LOOP, rollTick, SOUNDS } from './sounds';
import { voiceOf } from './voices';

describe('sounds', () => {
  it('fits the office loop on the chip', () => {
    assert.ok(fitsChip(compile(OFFICE_LOOP)));
  });

  it('ends every effect within two seconds', () => {
    for (const [name, effect] of Object.entries(SOUNDS)) {
      const end = Math.max(...effect.notes.map(note => note.at + note.seconds));
      assert.ok(end > 0 && end <= 2, name);
    }
  });

  it('rolls louder with every step of the flight, and never over the hit', () => {
    const loud = Array.from({ length: FLIGHT_MS / STEP_MS }, (_, step) =>
      Math.max(...rollTick(step).notes.map(({ volume }) => volume)),
    );
    assert.deepEqual(
      loud,
      loud.toSorted((a, b) => a - b),
    );
    assert.ok(loud.at(-1)! < SOUNDS.hit.notes[1].volume);
  });

  it('gives everyone who can talk a voice of their own', () => {
    const voices = PEOPLE.filter(person => person !== 'leni').map(voiceOf);
    assert.ok(voices.every(Boolean));
    assert.equal(
      new Set(voices.map(v => JSON.stringify(v))).size,
      voices.length,
    );
    assert.equal(voiceOf('leni'), undefined);
  });
});
