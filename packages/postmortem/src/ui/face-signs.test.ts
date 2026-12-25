import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CROSS } from './cross';
import { ENAMEL } from './enamel';
import { FACE_SIGNS } from './face-signs';

describe('what is drawn in enamel', () => {
  const drawings = {
    ...FACE_SIGNS,
    alone: CROSS.alone,
    beside: CROSS.beside,
  };
  for (const [name, rows] of Object.entries(drawings))
    it(`has a colour for each letter of ${name}, in rows of one length`, () => {
      for (const row of rows) {
        assert.equal(row.length, rows[0].length);
        for (const letter of row.replaceAll(' ', ''))
          assert.ok(letter in ENAMEL, `no colour for “${letter}”`);
      }
    });
});
