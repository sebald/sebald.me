import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { saveErased } from './events';
import { resolveIncident, skipOnboarding, startIncident } from './progress';
import { emptySave } from './save';

describe('saveErased', () => {
  it('says how many incidents the save held, in progress and resolved', () => {
    const first = startIncident(skipOnboarding(emptySave()), 'INC-001');
    const { save } = resolveIncident(first, 'INC-001')!;
    assert.deepEqual(saveErased(startIncident(save, 'INC-002')), {
      type: 'save:erase',
      running: 1,
      resolved: 1,
    });
  });
});
