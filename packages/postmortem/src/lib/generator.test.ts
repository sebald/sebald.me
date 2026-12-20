import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { TAILS_FILE, TEMPLATE_FILES } from '../incidents';
import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import {
  type Tails,
  type TemplateFile,
  parseTails,
  parseTemplate,
} from '../incidents/template';
import { candidateClues, generate } from './generator';
import { parseIncident } from './incident';
import { validate } from './validate';

const {
  clues: _clues,
  solution: _solution,
  generator: _generator,
  ...brief
} = inc000;

const dayOne = { ...brief, crimeRoom: 'I' } as unknown as TemplateFile;

describe('generate', () => {
  it('drafts a sound incident from a brief', () => {
    const result = generate(dayOne, { seed: 1, template: 'day-one' });
    assert.ok(result.ok, result.ok ? '' : result.reason);
    const parsed = parseIncident(result.file);
    assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
    assert.deepEqual(validate(parsed.incident), []);
    assert.equal(result.file.culprit, 'it');
    assert.equal(result.file.generator?.template, 'day-one');
  });

  it('gives the same draft for the same seed', () => {
    const a = generate(dayOne, { seed: 5, template: 'day-one' });
    const b = generate(dayOne, { seed: 5, template: 'day-one' });
    assert.deepEqual(a, b);
  });

  it('puts the culprit alone with the target', () => {
    for (const seed of [2, 3, 4]) {
      const result = generate(dayOne, { seed, template: 'day-one' });
      assert.ok(result.ok);
      const parsed = parseIncident(result.file);
      assert.ok(parsed.ok);
      assert.deepEqual(validate(parsed.incident), [], `seed ${seed}`);
    }
  });
});

describe('generate, the brief’s extras', () => {
  it('puts target and culprit in the crime room', () => {
    for (const seed of [1, 2, 3]) {
      const result = generate({ ...dayOne, crimeRoom: 'R' } as TemplateFile, {
        seed,
        template: 'day-one',
      });
      assert.ok(result.ok, result.ok ? '' : result.reason);
      const solution: Record<string, readonly number[]> = result.file.solution;
      for (const id of ['laptop', 'it'] as const)
        assert.ok(solution[id]![0] >= 3, `${id} in reception`);
    }
  });

  it('adds a character’s running-gag tail where it fits, never to a "not" or a count', () => {
    const tails: Tails = {
      'pm-jo': [{ text: 'as always' }],
      intern: [{ text: 'thanking everyone', when: { types: ['inRoom'] } }],
    };
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const result = generate(dayOne, { seed, template: 'day-one', tails });
      assert.ok(result.ok);
      const parsed = parseIncident(result.file);
      assert.ok(parsed.ok);
      assert.deepEqual(validate(parsed.incident), []);
      for (const clue of result.file.clues) {
        if (clue.subject === 'jo')
          assert.equal(
            clue.text.endsWith(', as always.'),
            !/^(notInRoom|notBesideFurniture|differentRoomFrom|roomCount)$/.test(
              clue.type,
            ),
            clue.text,
          );
        if (clue.subject === 'intern')
          assert.equal(
            /thanking everyone/.test(clue.text),
            clue.type === 'inRoom',
            clue.text,
          );
      }
    }
  });

  it('adds the template’s own tails for a cast member too', () => {
    const own = {
      ...dayOne,
      tails: { laptop: [{ text: 'still in its box' }] },
    };
    const result = generate(own, { seed: 1, template: 'day-one' });
    assert.ok(result.ok);
    const laptop = result.file.clues.filter(
      clue => clue.subject === 'laptop' && clue.type !== 'roomCount',
    );
    assert.ok(laptop.length > 0);
    for (const clue of laptop)
      if (!/^not|^different/.test(clue.type))
        assert.match(clue.text, /, still in its box\.$/);
    assert.equal('tails' in result.file, false);
    assert.equal('crimeRoom' in result.file, false);
  });
});

describe('generate, the game’s templates', () => {
  const tails = parseTails(TAILS_FILE);
  assert.ok(tails.ok);
  for (const json of TEMPLATE_FILES) {
    const parsed = parseTemplate(json);
    assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
    const file = json as TemplateFile;
    it(`drafts ${file.id} at ${file.severity}`, () => {
      const result = generate(file, {
        seed: 1,
        template: file.id.toLowerCase(),
        tails: tails.tails,
      });
      assert.ok(result.ok, result.ok ? '' : result.reason);
      const incident = parseIncident(result.file);
      assert.ok(incident.ok, incident.ok ? '' : incident.errors.join('\n'));
      assert.deepEqual(validate(incident.incident), []);
      assert.equal(result.file.severity, file.severity);
    });
  }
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
      validate(check.incident).filter(
        fault => !/statements, at most 2/.test(fault),
      ),
      [],
    );
  });
});
