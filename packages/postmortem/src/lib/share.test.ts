import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc001 from '../incidents/inc-001.json' with { type: 'json' };
import slide97 from '../incidents/inc-005.json' with { type: 'json' };
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { parseIncident } from './incident';
import { shareText } from './share';

const FILES: Record<string, unknown> = {
  'INC-000': inc000,
  'INC-001': inc001,
  'INC-005': slide97,
};

const incident = (id: string) => {
  const parsed = parseIncident(FILES[id]);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  return parsed.incident;
};

const run = (hints: number) => ({
  timeMs: 372_000,
  hints,
  rejected: 2,
  misses: 3,
});

describe('shareText', () => {
  it('names the incident, its severity, the time and the hints, then the link', () => {
    const inc = incident('INC-005');
    assert.equal(
      shareText(inc, run(1)),
      `Postmortem INC-005 ${inc.title}, ${inc.severity}, resolved in 6:12 with 1 hint\nsebald.me/lab/postmortem`,
    );
  });

  it('counts hints in words', () => {
    const inc = incident('INC-005');
    assert.match(shareText(inc, run(0)), /with no hints\n/);
    assert.match(shareText(inc, run(3)), /with 3 hints\n/);
  });

  it('leaves the hints out where they are free', () => {
    assert.equal(
      shareText(incident('INC-000'), run(4)),
      'Postmortem INC-000 Day One, onboarding, resolved in 6:12\nsebald.me/lab/postmortem',
    );
    assert.doesNotMatch(shareText(incident('INC-001'), run(4)), /hint/);
  });

  it('gives nothing away: no culprit, no rejections', () => {
    const inc = incident('INC-005');
    const culprit = inc.cast.find(member => member.id === inc.culprit)!;
    const text = shareText(inc, run(1));
    assert.doesNotMatch(text, new RegExp(culprit.name));
    assert.doesNotMatch(text, /reject/i);
  });
});
