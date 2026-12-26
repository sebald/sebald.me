import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type Tails, type TemplateFile } from '../incidents/template';
import lastCoffee from '../incidents/templates/inc-006.json' with { type: 'json' };
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { candidateClues, generate } from './generator';
import { parseIncident } from './incident';
import { playability } from './playable';
import { soundness } from './validate';

const {
  clues: _clues,
  solution: _solution,
  generator: _generator,
  ...brief
} = inc000;

// Day One's own crime room is the IT corner, which is too small for a
// draft that needs only the onboarding techniques: that one is written by hand
const dayOne = { ...brief, crimeRoom: 'R' } as unknown as TemplateFile;

/** Enough for the 4×4 board, and quick */
const tries = 12;

describe('generate', () => {
  it('drafts a sound incident from a brief', () => {
    const result = generate(dayOne, { seed: 1, template: 'day-one', tries });
    assert.ok(result.ok, result.ok ? '' : result.reason);
    const parsed = parseIncident(result.file);
    assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
    assert.deepEqual(soundness(parsed.incident), []);
    assert.deepEqual(playability(parsed.incident).faults, []);
    assert.equal(result.file.culprit, 'it');
    assert.equal(result.file.generator?.template, 'day-one');
  });

  it('gives the same draft for the same seed', () => {
    const a = generate(dayOne, { seed: 5, template: 'day-one', tries });
    const b = generate(dayOne, { seed: 5, template: 'day-one', tries });
    assert.deepEqual(a, b);
  });

  it('names the seed that reproduces its draft', () => {
    const first = generate(dayOne, { seed: 40, template: 'day-one', tries });
    assert.ok(first.ok);
    const seed = first.file.generator!.seed;
    assert.deepEqual(
      generate(dayOne, { seed, template: 'day-one', tries: 1 }),
      first,
    );
  });

  it('gives up with a reason when no seed works', () => {
    const seated = {
      ...dayOne,
      crimeRoom: 'I',
      board: { ...dayOne.board, furniture: ['F.cc', '.ccc', '....', 'sp..'] },
    } as unknown as TemplateFile;
    const result = generate(seated, { seed: 1, template: 'day-one', tries });
    assert.equal(result.ok, false);
    assert.match(
      !result.ok ? result.reason : '',
      /^no draft in \d+ seeds from 1, last: room I cannot hold/,
    );
  });

  it('says nothing a player cannot use or would misread', () => {
    // Office chairs and plain chairs on one floor plan
    const twoKinds = lastCoffee as unknown as TemplateFile;
    for (const seed of [16, 18, 38]) {
      const result = generate(twoKinds, {
        seed,
        template: 'inc-006',
        tries: 1,
      });
      assert.ok(result.ok, result.ok ? '' : result.reason);
      const { clues } = result.file;
      assert.ok(!clues.some(c => 'furniture' in c && c.furniture === 'chair'));
      assert.ok(!clues.some(c => c.type === 'roomCount' && c.count > 0));
      assert.ok(clues.filter(c => c.type.startsWith('not')).length <= 1);
    }
  });

  it('puts the culprit alone with the target', () => {
    for (const seed of [2, 3, 4]) {
      const result = generate(dayOne, { seed, template: 'day-one', tries });
      assert.ok(result.ok);
      const parsed = parseIncident(result.file);
      assert.ok(parsed.ok);
      assert.deepEqual(playability(parsed.incident).faults, [], `seed ${seed}`);
    }
  });
});

describe('generate, the brief’s extras', () => {
  it('puts target and culprit in the crime room', () => {
    for (const seed of [1, 2, 3]) {
      const result = generate(dayOne, {
        seed,
        tries,
        template: 'day-one',
      });
      assert.ok(result.ok, result.ok ? '' : result.reason);
      const solution: Record<string, readonly number[]> = result.file.solution;
      for (const id of ['laptop', 'it'] as const)
        assert.ok(solution[id]![0] >= 3, `${id} in reception`);
    }
  });

  it('adds one of a character’s running-gag tails where it fits, never to a "not" or a count', () => {
    const tails: Tails = {
      'pm-jo': [{ text: 'as always' }],
      intern: [{ text: 'thanking everyone', when: { types: ['inRoom'] } }],
    };
    let tailed = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const result = generate(dayOne, {
        seed,
        template: 'day-one',
        tries,
        tails,
      });
      assert.ok(result.ok);
      const parsed = parseIncident(result.file);
      assert.ok(parsed.ok);
      assert.deepEqual(soundness(parsed.incident), []);
      assert.deepEqual(playability(parsed.incident).faults, []);
      const jo = result.file.clues.filter(
        clue => clue.subject === 'jo' && clue.text.endsWith(', as always.'),
      );
      assert.ok(
        jo.length <= 1,
        'one tail per character, so the gag never repeats',
      );
      tailed += jo.length;
      for (const clue of jo)
        assert.doesNotMatch(
          clue.type,
          /^(notInRoom|notBesideFurniture|differentRoomFrom|roomCount)$/,
        );
      for (const clue of result.file.clues)
        if (clue.subject === 'intern' && /thanking everyone/.test(clue.text))
          assert.equal(clue.type, 'inRoom', clue.text);
    }
    assert.ok(tailed > 0);
  });

  it('adds the template’s own tails for a cast member too', () => {
    const own = {
      ...dayOne,
      tails: { laptop: [{ text: 'still in its box' }] },
    };
    const tailed = [1, 2, 3, 4].flatMap(seed => {
      const result = generate(own, { seed, template: 'day-one', tries });
      assert.ok(result.ok);
      assert.equal('tails' in result.file, false);
      assert.equal('crimeRoom' in result.file, false);
      return result.file.clues.filter(clue =>
        clue.text.endsWith(', still in its box.'),
      );
    });
    assert.ok(tailed.length > 0);
    assert.ok(tailed.every(clue => clue.subject === 'laptop'));
  });
});

describe('candidateClues', () => {
  it('lists only true, fair clues with drafted statements', () => {
    const parsed = parseIncident(inc000);
    assert.ok(parsed.ok);
    const clues = candidateClues(parsed.incident);
    assert.ok(clues.length > 10);
    const check = parseIncident({ ...inc000, clues });
    assert.ok(check.ok);
    assert.deepEqual(
      soundness(check.incident).filter(
        fault => !/statements, at most 2/.test(fault),
      ),
      [],
    );
  });
});
