import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import { CastIdSchema, parseIncident } from './incident';
import { formatTime, rejectionText } from './verdict';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident = parsed.incident;

describe('rejectionText', () => {
  it('quotes the statement the board breaks', () => {
    assert.equal(
      rejectionText(incident, {
        kind: 'rejected',
        because: { kind: 'clue', clue: 2 },
      }),
      'Rejected: the board breaks “Jo was sitting on the sofa.”',
    );
  });

  it('names the suspect who was not alone with the target', () => {
    assert.equal(
      rejectionText(incident, {
        kind: 'rejected',
        because: { kind: 'culprit', suspect: CastIdSchema.parse('intern') },
      }),
      'Rejected: The Intern was not alone with the laptop.',
    );
  });

  it('says nothing when the postmortem holds', () => {
    assert.equal(rejectionText(incident, { kind: 'resolved' }), null);
  });
});

describe('formatTime', () => {
  it('shows minutes and seconds, hours once there are any', () => {
    assert.equal(formatTime(0), '0:00');
    assert.equal(formatTime(247_900), '4:07');
    assert.equal(formatTime(3_750_000), '1:02:30');
  });
});
