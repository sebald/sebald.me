import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { rate, solve } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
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

  it('rates by the easiest solve, whatever order the statements are in', () => {
    const clues = [
      { subject: 'intern', type: 'notBesideFurniture', furniture: 'fridge' },
      { subject: 'jo', type: 'notInRoom', room: 'K' },
      {
        subject: 'intern',
        type: 'relativePosition',
        other: 'jo',
        direction: 'right',
      },
      { subject: 'intern', type: 'notBesideFurniture', furniture: 'plant' },
      { subject: 'jo', type: 'inRoom', room: 'R' },
      { subject: 'laptop', type: 'rowOrColumn', axis: 'row', index: 4 },
    ].map(clue => ({ ...clue, text: '.' }));
    const ratingOf = (order: typeof clues) => {
      const result = parseIncident({
        ...structuredClone(inc000),
        clues: order,
      });
      assert.ok(result.ok);
      const inc = result.incident;
      return rate(inc, solve({ incident: inc, board: emptyBoard() }));
    };
    const filed = ratingOf(clues);
    const tierThreeLast = ratingOf([
      ...clues.filter(clue => clue.type !== 'relativePosition'),
      clues[2]!,
    ]);
    assert.deepEqual(filed, tierThreeLast);
    assert.equal(filed.tier, 2);
  });

  it('refuses to rate a solve that got stuck', () => {
    assert.throws(() => rate(incident(), { steps: [], solved: false }));
  });
});
