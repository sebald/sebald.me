import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import { TOO_ALIKE, likeness, traitsOf } from './alike';
import { type IncidentFile, parseIncident } from './incident';
import { DAY_ONE } from './progress';

const files = [...INCIDENT_FILES, ...DRAFT_FILES] as readonly IncidentFile[];

const read = (file: unknown) => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
  return parsed.incident;
};

const traits = files
  .filter(({ id }) => id !== DAY_ONE)
  .map(file => ({ id: file.id, own: traitsOf(read(file)) }));

const [one, other] = traits.map(({ own }) => own);

describe('likeness', () => {
  it('is 1 for an incident and itself, and the same both ways', () => {
    assert.equal(likeness(one!, one!).all, 1);
    const there = likeness(one!, other!);
    const back = likeness(other!, one!);
    assert.ok(there.all < 1);
    assert.ok(Math.abs(there.all - back.all) < 1e-9);
  });

  it('knows a plan that was turned over', () => {
    const [, leftToRight, backToFront, both] = one!.walls;
    for (const plan of [leftToRight!, backToFront!, both!])
      assert.equal(likeness({ ...one!, walls: [plan] }, one!).walls, 1);
  });

  it('counts a type of statement as often as both have it', () => {
    const a = { ...one!, statements: ['alone', 'alone', 'inRoom', 'byWindow'] };
    const b = { ...one!, statements: ['inRoom', 'alone', 'onFurniture'] };
    assert.equal(likeness(a, b).statements, 0.5);
  });

  it('reads the techniques in order', () => {
    const a = { ...one!, techniques: ['lineLock', 'place', 'relation'] };
    const b = { ...one!, techniques: ['relation', 'place', 'lineLock'] };
    assert.equal(likeness(a, a).techniques, 1);
    assert.ok(Math.abs(likeness(a, b).techniques - 1 / 3) < 1e-9);
  });
});

/** Shipped before anyone compared them */
const KNOWN = ['INC-003 INC-014', 'INC-005 INC-017', 'INC-013 INC-014'];

describe('the incidents', () => {
  it('are no two of them too much alike, but for the known pairs', () => {
    const pairs = traits.flatMap((a, i) =>
      traits.slice(i + 1).flatMap(b => {
        const { all } = likeness(a.own, b.own);
        return all > TOO_ALIKE ? [`${a.id} ${b.id}`] : [];
      }),
    );
    assert.deepEqual(pairs, KNOWN);
  });
});
