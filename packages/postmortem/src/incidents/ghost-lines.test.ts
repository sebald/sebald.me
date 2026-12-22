import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseIncident } from '../lib/incident';
import { GHOST_LINES } from './ghost-lines';
import { INCIDENT_FILES } from './index';

/** A phone 375 pixels wide; three lines of it, as in Day One */
const LINE_LENGTH = 30;
const BUBBLE_LENGTH = 3 * LINE_LENGTH;

const incidents = INCIDENT_FILES.map(file => {
  const parsed = parseIncident(file);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  return parsed.incident;
});

describe('the ghost’s lines after Day One', () => {
  // A save holds these: a changed id says its line again to everyone
  it('keep their ids', () => {
    assert.deepEqual(
      GHOST_LINES.map(({ id }) => id),
      ['first-incident', 'tick', 'hints-count', 'notes', 'mark'],
    );
  });

  it('fit a phone’s bubble', () => {
    for (const { say, how } of GHOST_LINES) {
      assert.ok(say.length < BUBBLE_LENGTH, `${say.length}: ${say}`);
      if (how) assert.ok(how.touch.length <= LINE_LENGTH, how.touch);
    }
  });

  it('wait for incidents the game has', () => {
    for (const { id, when } of GHOST_LINES) {
      if (when.kind === 'openedIncident')
        assert.ok(
          incidents.some(incident => incident.id === when.incident),
          id,
        );
      if (when.kind === 'openedSeverity')
        for (const severity of when.severities)
          assert.ok(
            incidents.some(incident => incident.severity === severity),
            `${id}: ${severity}`,
          );
    }
  });
});
