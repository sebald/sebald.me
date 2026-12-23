import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES, TEMPLATE_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import { roomsWithoutSign } from '../ui/room-signs';
import { type IncidentFile, parseBoard } from './incident';
import { samePosition } from './rules';

describe('floor plans', () => {
  for (const [kind, files] of [
    ['incident', INCIDENT_FILES],
    ['template', TEMPLATE_FILES],
    ['draft', DRAFT_FILES],
  ] as const)
    it(`every ${kind} has a place for each room’s name sign`, () => {
      assert.ok(files.length > 0);
      for (const file of files) {
        const { id, board } = file as Pick<IncidentFile, 'id' | 'board'>;
        const result = parseBoard(board);
        assert.ok(result.ok, id);
        assert.deepEqual(roomsWithoutSign(result.board), [], id);
      }
    });

  it('no window is where the entrance covers it', () => {
    for (const file of [...INCIDENT_FILES, ...TEMPLATE_FILES, ...DRAFT_FILES]) {
      const { id, board } = file as Pick<IncidentFile, 'id' | 'board'>;
      assert.ok(
        !board.windows.some(cell => samePosition(cell, board.entrance)),
        id,
      );
    }
  });
});
