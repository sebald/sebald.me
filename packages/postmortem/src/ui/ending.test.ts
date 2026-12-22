import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ATLAS_BOXES } from '../assets/atlas';
import { isPerson } from '../lib/cast';
import { duckOnDoubt } from './ending';
import { INCIDENTS } from './incidents';

describe('everyone ducks when the board does not fit', () => {
  for (const incident of INCIDENTS)
    it(`${incident.id}: every suspect, the culprit too, each with a picture for it`, () => {
      const { members } = duckOnDoubt(incident);
      const suspects = incident.cast.filter(({ id }) => id !== incident.target);
      assert.deepEqual(new Set(members), new Set(suspects.map(({ id }) => id)));
      assert.ok(members.includes(incident.culprit));
      const drawn = new Set(
        Object.values(ATLAS_BOXES).flatMap(boxes => Object.keys(boxes)),
      );
      for (const { character } of suspects) {
        assert.ok(isPerson(character));
        for (const pose of ['standing', 'sitting'])
          assert.ok(drawn.has(`landing/${character}/${pose}/1`), character);
      }
    });
});
