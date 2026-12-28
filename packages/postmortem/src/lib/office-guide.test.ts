import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FURNITURE } from './board';
import { NAMES, OBJECTS } from './cast';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Clue, parseIncident } from './incident';
import { BLOCKED, RULES, SEATS, THINGS } from './office-guide';
import { draftStatement } from './phrases';

describe('the office guide', () => {
  it('shows every piece of furniture once, by whether it can be sat on', () => {
    const seats = SEATS.pieces.map(({ type }) => type);
    const blocked = BLOCKED.pieces.map(({ type }) => type);
    assert.deepEqual(seats, ['chair', 'officeChair', 'sofa', 'beanbag']);
    assert.deepEqual(
      [...seats, ...blocked].toSorted(),
      Object.keys(FURNITURE).toSorted(),
    );
    assert.ok(blocked.every(type => !FURNITURE[type].seat));
  });

  it('names every thing as the statements do', () => {
    assert.deepEqual(
      THINGS.pieces.map(({ id }) => id),
      [...OBJECTS],
    );
    assert.equal(THINGS.pieces[0]!.caption, 'The laptop');
    assert.equal(SEATS.pieces[1]!.caption, 'Office chair');
  });

  it('explains every wording of being alone that a statement can have', () => {
    const parsed = parseIncident(inc000);
    assert.ok(parsed.ok);
    const incident = {
      ...parsed.incident,
      cast: parsed.incident.cast.map(member =>
        member.id === 'it' ? { ...member, name: NAMES.boss } : member,
      ),
    };
    const quoted = RULES.join(' ').toLowerCase();
    const wordings: [object, string][] = [
      [{ type: 'alone', room: null }, 'alone'],
      [{ type: 'alone', room: 'K' }, 'had the kitchen to themselves'],
      [{ type: 'aloneWith', other: 'it' }, 'alone with walter'],
    ];
    for (const [fields, wording] of wordings) {
      const clue = { text: '.', subject: 'jo', ...fields } as unknown as Clue;
      const statement = draftStatement(incident, clue).toLowerCase();
      assert.ok(statement.includes(wording), statement);
      assert.ok(quoted.includes(`“${wording}”`), wording);
    }
  });
});
