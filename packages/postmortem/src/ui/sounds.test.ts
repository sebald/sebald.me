import { compile, fitsChip } from '@sebald/blip-ui/sound';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { OFFICE_LOOP, SOUNDS } from './sounds';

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
});
