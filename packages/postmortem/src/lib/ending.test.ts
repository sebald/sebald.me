import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import {
  answerBy,
  checkBoard,
  crimeRoom,
  deniedText,
  goalText,
  lastLine,
  namedText,
  outcomeText,
  questionText,
  solvedText,
  wrongText,
} from './ending';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { CastIdSchema, IncidentIdSchema, parseIncident } from './incident';
import { act, emptyBoard } from './play';
import { samePosition } from './rules';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident = parsed.incident;

const id = (name: string) => CastIdSchema.parse(name);

const boardWith = (places: Record<string, Position>) =>
  Object.entries(places).reduce(
    (board, [member, position]) =>
      act(board, { kind: 'place', member: id(member), position }),
    emptyBoard(),
  );

const SOLVED = Object.fromEntries(incident.solution) as Record<
  string,
  Position
>;

describe('checkBoard', () => {
  it('waits until everyone has a place', () => {
    const { laptop: _laptop, ...three } = SOLVED;
    assert.equal(checkBoard(incident, emptyBoard()), 'open');
    assert.equal(checkBoard(incident, boardWith(three)), 'open');
  });

  it('finds a full board that breaks a statement wrong', () => {
    const swapped = { ...SOLVED, jo: [3, 2], intern: [4, 1] } as Record<
      string,
      Position
    >;
    assert.equal(checkBoard(incident, boardWith(swapped)), 'wrong');
  });

  it('knows the solution', () => {
    assert.equal(checkBoard(incident, boardWith(SOLVED)), 'fits');
  });
});

describe('answerBy', () => {
  const board = boardWith(SOLVED);

  it('is right for the culprit alone', () => {
    for (const suspect of incident.suspects)
      assert.equal(
        answerBy(incident, board, suspect.id),
        suspect.id === incident.culprit ? 'right' : 'wrong',
      );
  });

  it('takes the target for no answer', () => {
    assert.equal(answerBy(incident, board, incident.target), null);
  });
});

describe('crimeRoom', () => {
  it('is the room of the target and the culprit, and of nobody else', () => {
    const room = crimeRoom(incident, boardWith(SOLVED));
    const inside = incident.cast
      .filter(member =>
        room.some(at => samePosition(at, incident.solution.get(member.id)!)),
      )
      .map(member => member.id);
    assert.deepEqual(
      new Set(inside),
      new Set([incident.culprit, incident.target]),
    );
  });
});

describe('what the ghost says', () => {
  it('asks and answers with the names of the incident', () => {
    assert.equal(goalText(incident), 'Who was alone with the laptop?');
    assert.equal(
      wrongText(incident),
      'Everyone has a place, but something doesn’t fit yet.',
    );
    assert.match(
      wrongText({ ...incident, id: 'INC-003' }),
      / I’ve noted it on the card\.$/,
    );
    assert.equal(
      questionText(incident),
      'Everything fits! So who was alone with the laptop?',
    );
    assert.equal(
      deniedText(incident, id('intern')),
      'Not the Intern. The laptop was in another room. Look again!',
    );
    assert.equal(
      namedText(incident, id('it')),
      'IT! Alone with the laptop the whole time.',
    );
  });
});

describe('what the result says', () => {
  it('names who it was, the target and the room', () => {
    assert.equal(
      solvedText(incident),
      'It was IT, alone with the laptop in the IT corner.',
    );
  });

  it('quotes the culprit, unless they cannot talk', () => {
    assert.equal(lastLine(incident), `“${incident.reveal}”`);
    const cast = incident.cast.map(member =>
      member.id === incident.culprit
        ? { ...member, character: 'leni' as const }
        : member,
    );
    assert.equal(lastLine({ ...incident, cast }), incident.reveal);
  });

  it('is a first try with nobody wrong named and no wrong board, whatever the hints', () => {
    const later = { id: IncidentIdSchema.parse('INC-003') };
    const first = 'Solved first try!';
    assert.equal(outcomeText(later, { rejected: 0, misses: 0 }), first);
    assert.equal(outcomeText(later, { rejected: 1, misses: 0 }), 'Solved!');
    assert.equal(outcomeText(later, { rejected: 0, misses: 1 }), 'Solved!');
    assert.equal(outcomeText(incident, { rejected: 0, misses: 0 }), 'Solved!');
  });
});
