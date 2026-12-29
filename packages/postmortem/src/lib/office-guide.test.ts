import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DAY_ONE_FILE } from '../incidents/day-one';
import { FURNITURE, type Position } from './board';
import { NAMES, OBJECTS } from './cast';
import { checkPlacement } from './engine';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import {
  type CastId,
  CastIdSchema,
  type Clue,
  parseIncident,
} from './incident';
import { BLOCKED, RULES, SEATS, THINGS } from './office-guide';
import { draftStatement } from './phrases';
import { emptyBoard } from './play';
import { samePosition } from './position';
import { clueStatus, furnitureAt } from './rules';

const TEXTS = RULES.flatMap(({ rules }) => rules.map(({ text }) => text));

const dayOne = parseIncident(DAY_ONE_FILE);
if (!dayOne.ok) throw new Error(dayOne.errors.join('\n'));
const { incident: office } = dayOne;

/** The pictures of the one rule that starts like this, each with everyone in it placed by the rules */
const picturesOf = (start: string) => {
  const found = RULES.flatMap(({ rules }) => rules).filter(({ text }) =>
    text.startsWith(start),
  );
  assert.equal(found.length, 1, start);
  return (found[0]!.pictures ?? []).map(cut => {
    const placements = new Map<CastId, Position>();
    for (const [name, position] of Object.entries(cut.placed)) {
      const member = CastIdSchema.parse(name);
      const check = checkPlacement({
        incident: office,
        board: { ...emptyBoard(), placements },
        member,
        position,
      });
      assert.ok(check.ok, `${start} ${name}`);
      placements.set(member, position);
    }
    return { cut, placements };
  });
};

describe('the office guide', () => {
  it('shows with each picture what its rule says', () => {
    const [full] = picturesOf('Every row and every column');
    assert.equal(full!.placements.size, office.board.size);

    const [where] = picturesOf('People and Leni, the dog, can be');
    const pieceAt = (position: Position) =>
      furnitureAt(office.board, position)?.type;
    const at = [...where!.placements.values()].map(pieceAt);
    assert.deepEqual(at, ['sofa', undefined]);

    const [cross] = picturesOf('An X is');
    assert.equal(cross!.cut.crossed?.length, 1);

    const isTrue = (type: string, { placements }: typeof where & {}) => {
      const [subject] = placements.keys();
      const clue = { type, subject, furniture: 'plant', text: '' };
      return (
        clueStatus(office, clue as unknown as Clue, placements) === 'holds'
      );
    };
    const beside = picturesOf('“Beside”');
    assert.deepEqual(
      beside.map(picture => isTrue('besideFurniture', picture)),
      beside.map(({ cut }) => cut.caption === 'Beside'),
    );
    assert.equal(beside.length, 3);
    const [window] = picturesOf('“By a window”');
    assert.ok(isTrue('byWindow', window!));
  });

  it('gives nothing of Day One’s solution away', () => {
    for (const { rules } of RULES)
      for (const { pictures = [] } of rules)
        for (const { placed } of pictures)
          assert.ok(
            Object.entries(placed).filter(([name, position]) =>
              samePosition(
                office.solution.get(CastIdSchema.parse(name))!,
                position,
              ),
            ).length <= 1,
          );
  });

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
    const quoted = TEXTS.join(' ').toLowerCase();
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
