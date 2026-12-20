import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import { rate, solve } from './engine';
import { parseIncident } from './incident';
import { emptyBoard } from './play';
import { severityOf } from './rating';

const incident = () => {
  const result = parseIncident(inc000);
  assert.ok(result.ok);
  return result.incident;
};

describe('rate', () => {
  it('rates INC-000 as onboarding', () => {
    const inc = incident();
    const record = solve({ incident: inc, board: emptyBoard() });
    const rating = rate(inc, record);
    assert.equal(rating.severity, 'onboarding');
    assert.equal(rating.tier, 1);
    assert.equal(rating.hardest, 'lastCell');
    assert.equal(rating.steps, record.steps.length);
    assert.ok(rating.narrow > 0 && rating.narrow <= rating.steps);
  });

  it('follows the severity table: hardest technique, then clue tier', () => {
    const cases = [
      [4, 'lastCell', 1, 'onboarding'],
      [4, 'lastCell', 2, 'SEV-4'],
      [4, 'combinedClue', 1, 'SEV-4'],
      [6, 'directClue', 1, 'SEV-4'],
      [6, 'lastCell', 1, 'SEV-4'],
      [6, 'combinedClue', 2, 'SEV-4'],
      [6, 'combinedClue', 3, 'SEV-3'],
      [6, 'lastCell', 3, 'SEV-3'],
      [6, 'lockedPair', 1, 'SEV-2'],
      [6, 'lockedPair', 3, 'SEV-2'],
      [6, 'whatIf', 1, 'SEV-1'],
    ] as const;
    for (const [size, hardest, tier, severity] of cases)
      assert.equal(
        severityOf(size, hardest, tier),
        severity,
        `${size} ${hardest} ${tier}`,
      );
  });
});
