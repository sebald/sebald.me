import '../lib/readable-errors';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PEOPLE } from '../lib/cast';
import inc000 from '../lib/fixtures/four-by-four.json' with { type: 'json' };
import { type Clue, parseIncident } from '../lib/incident';
import { TAILS_FILE, TEMPLATE_FILES } from './index';
import {
  type Tail,
  type Template,
  parseTails,
  parseTemplate,
  tailFits,
} from './template';
import inc001 from './templates/inc-001.json' with { type: 'json' };

const parsed = (json: unknown): Template => {
  const result = parseTemplate(json);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
  return result.template;
};

const errorsOf = (json: unknown): string => {
  const result = parseTemplate(json);
  assert.equal(result.ok, false);
  return result.ok ? '' : result.errors.join('\n');
};

const edit = (change: (file: typeof inc001) => void) => {
  const file = structuredClone(inc001);
  change(file);
  return file;
};

describe('parseTemplate', () => {
  it('reads one template per incident, numbered without a gap', () => {
    assert.deepEqual(
      TEMPLATE_FILES.map(file => parsed(file).id),
      Array.from(
        { length: TEMPLATE_FILES.length },
        (_, i) => `INC-${String(i + 1).padStart(3, '0')}`,
      ),
    );
  });

  it('names rows and columns with the words of the glossary', () => {
    const between = ['second', 'third', 'fourth', 'fifth'];
    const names = {
      rowNames: ['top', ...between, 'bottom'].map(row => `the ${row} row`),
      columnNames: ['first', ...between, 'last'].map(
        column => `in the ${column} column`,
      ),
    };
    for (const file of TEMPLATE_FILES) {
      const { id, board } = parsed(file);
      assert.deepEqual(
        { rowNames: board.rowNames, columnNames: board.columnNames },
        names,
        id,
      );
    }
  });

  it('builds the board an incident would get', () => {
    const { board, crimeRoom, target, culprit } = parsed(inc001);
    assert.equal(board.size, 6);
    assert.equal(crimeRoom, 'K');
    assert.deepEqual([target, culprit], ['yoghurt', 'leni']);
    assert.equal(board.rooms.find(room => room.id === 'K')?.name, 'kitchen');
  });

  it('names each board fault the way an incident does', () => {
    const board = structuredClone(inc000.board);
    board.rooms = ['KIKI', 'KKII', 'RRRR', 'RRRR'];
    const incident = parseIncident({ ...inc000, board });
    assert.equal(incident.ok, false);
    const template = errorsOf({
      ...edit(file => {
        file.board = board as never;
        file.cast = file.cast.slice(2) as never;
      }),
      crimeRoom: 'K',
      target: 'yoghurt',
      culprit: 'bo',
    });
    for (const error of incident.ok ? [] : incident.errors)
      assert.ok(template.includes(error), template);
  });

  it('checks the cast like an incident', () => {
    assert.match(
      errorsOf(edit(file => void file.cast.pop())),
      /cast: 5 members, expected 6/,
    );
    assert.match(
      errorsOf(
        edit(file => {
          file.target = 'leni';
          file.culprit = 'nadia';
        }),
      ),
      /Leni is never the target/,
    );
  });

  it('refuses what an incident has and a template does not', () => {
    assert.match(errorsOf({ ...inc001, solution: {} }), /solution/);
    assert.match(errorsOf({ ...inc001, crimeRoom: undefined }), /crimeRoom/);
  });

  it('refuses a crime room that is not on the board', () => {
    assert.match(
      errorsOf(edit(file => void (file.crimeRoom = 'Z'))),
      /crimeRoom: room "Z" is not on the board/,
    );
  });

  it('refuses a board the generator cannot fill', () => {
    assert.match(
      errorsOf(
        edit(file => {
          file.board.furniture[1] = 'cccccc';
          file.board.furniture[0] = 'FKcBmm';
        }),
      ),
      /no placement puts Nadia’s yoghurt and Leni alone in the kitchen/,
    );
    assert.match(
      errorsOf(edit(file => void (file.crimeRoom = 'S'))),
      /no placement/,
    );
  });

  it('checks the tails for this incident', () => {
    assert.match(
      errorsOf(
        edit(file => {
          file.tails = {
            ...file.tails,
            piet: [{ text: 'deploying' }],
          } as never;
        }),
      ),
      /tails: "piet" is not in the cast/,
    );
    assert.match(
      errorsOf(
        edit(file => {
          file.tails.yoghurt = [{ text: 'lid still on.' }];
        }),
      ),
      /is not a tail[\s\S]*tails\.yoghurt\[0\]\.text/,
    );
  });
});

describe('parseTails', () => {
  it('gives every person a tail', () => {
    const result = parseTails(TAILS_FILE);
    assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
    for (const person of PEOPLE)
      assert.ok((result.tails[person]?.length ?? 0) > 0, person);
  });

  it('refuses a tail that starts with a comma or ends a sentence', () => {
    for (const text of [', as always', 'as always.', ' as always', ''])
      assert.equal(parseTails({ 'dev-bo': [{ text }] }).ok, false, text);
  });

  it('refuses a condition that names no real clue, room or furniture', () => {
    assert.equal(
      parseTails({
        'dev-bo': [{ text: 'as always', when: { types: ['nearSnacks'] } }],
      }).ok,
      false,
    );
    assert.equal(
      parseTails({
        'dev-bo': [{ text: 'as always', when: { rooms: ['kitchen'] } }],
      }).ok,
      true,
    );
  });
});

describe('tailFits', () => {
  const { board } = parsed(inc001);
  const clue = (fields: object) =>
    ({ subject: 'bo', text: 'x', ...fields }) as Clue;

  it('keeps a tail without a condition off negations and room counts', () => {
    const tail: Tail = { text: 'a biscuit in each hand' };
    assert.equal(
      tailFits(tail, clue({ type: 'inRoom', room: 'M' }), board),
      true,
    );
    for (const negation of [
      { type: 'notInRoom', room: 'K' },
      { type: 'notBesideFurniture', furniture: 'fridge' },
      { type: 'differentRoomFrom', other: 'jo' },
      { type: 'roomCount', room: 'K', count: 2 },
    ])
      assert.equal(tailFits(tail, clue(negation), board), false);
  });

  it('keeps a tail with only a furniture filter off the negations', () => {
    const tail: Tail = {
      text: 'labelling the labels',
      when: { furniture: ['fridge'] },
    };
    assert.equal(
      tailFits(
        tail,
        clue({ type: 'besideFurniture', furniture: 'fridge' }),
        board,
      ),
      true,
    );
    assert.equal(
      tailFits(
        tail,
        clue({ type: 'notBesideFurniture', furniture: 'fridge' }),
        board,
      ),
      false,
    );
    assert.equal(
      tailFits(
        tail,
        clue({ type: 'besideFurniture', furniture: 'plant' }),
        board,
      ),
      false,
    );
  });

  it('puts a tail on a negation its types name, in the rooms it names', () => {
    const tail: Tail = {
      text: 'for once',
      when: { types: ['notInRoom'], rooms: ['kitchen'] },
    };
    assert.equal(
      tailFits(tail, clue({ type: 'notInRoom', room: 'K' }), board),
      true,
    );
    assert.equal(
      tailFits(tail, clue({ type: 'notInRoom', room: 'M' }), board),
      false,
    );
    assert.equal(
      tailFits(tail, clue({ type: 'inRoom', room: 'K' }), board),
      false,
    );
  });
});
