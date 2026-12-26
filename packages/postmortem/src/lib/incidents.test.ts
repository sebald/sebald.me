import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';

import { INCIDENT_FILES, TEMPLATE_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import { LISTED } from '../incidents/listed';
import { type TemplateFile, parseTemplate } from '../incidents/template';
import { type IncidentFile, parseIncident } from './incident';
import { playability } from './playable';
import { DAY_ONE, FIRST, listed } from './progress';
import { soundness } from './validate';

/**
 * All statements of a case together: INC-007's 379 characters only just fit
 * a window of 1280 by 800 without one dropping out of sight
 */
const MOST_CHARACTERS = 380;

const shipped = INCIDENT_FILES as readonly IncidentFile[];
const drafts = DRAFT_FILES as readonly IncidentFile[];
const templates = TEMPLATE_FILES as readonly TemplateFile[];
const everyFile = [...shipped, ...drafts];
const cases = everyFile.filter(({ severity }) => severity !== 'onboarding');

const read = (file: IncidentFile) => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
  return parsed.incident;
};

describe('every incident, shipped or a draft', () => {
  for (const file of everyFile)
    it(`${file.id} is sound and solved at its severity by looking and marking`, () => {
      const incident = read(file);
      assert.deepEqual(soundness(incident), []);
      assert.deepEqual(playability(incident).faults, []);
    });

  for (const file of cases) {
    it(`${file.id} has statements short enough to show all at once`, () => {
      const length = file.clues.reduce((sum, { text }) => sum + text.length, 0);
      assert.ok(length <= MOST_CHARACTERS, `${length} characters`);
    });

    it(`${file.id} has its statements in the order of the cast`, () => {
      const order = file.cast.map(({ id }) => id);
      const said = file.clues.map(({ subject }) => order.indexOf(subject));
      assert.deepEqual(
        said,
        said.toSorted((a, b) => a - b),
      );
    });

    it(`${file.id} still matches its template`, () => {
      const template = templates.find(({ id }) => id === file.id);
      assert.ok(template, 'no template');
      const { crimeRoom, tails: _tails, ...brief } = template;
      for (const [key, value] of Object.entries(brief))
        assert.deepEqual(file[key as keyof IncidentFile], value, key);
      const [row, column] = file.solution[file.target];
      assert.equal(file.board.rooms[row - 1][column - 1], crimeRoom);
    });
  }

  it('is a case of its own, with a number and a template of its own', () => {
    const ids = cases.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual(
      ids,
      templates.map(({ id }) => id),
    );
    const stories = cases.map(({ target, culprit }) => `${target} ${culprit}`);
    assert.equal(new Set(stories).size, stories.length);
  });

  it('has its culprit in no fixed place in the cast', () => {
    const places = everyFile.map(({ cast, culprit }) =>
      cast.findIndex(({ id }) => id === culprit),
    );
    assert.ok(new Set(places).size >= 3);
  });
});

describe('the shipped incidents', () => {
  // Not by severity: a case keeps its number, since progress is kept by it
  it('are numbered without a gap, in the order they shipped', () => {
    assert.deepEqual(
      shipped.map(({ id }) => id),
      shipped.map((_, i) => `INC-${String(i).padStart(3, '0')}`),
    );
  });

  it('start with Day One and the easiest severity in the list', () => {
    const [dayOne, first] = listed(shipped.map(read));
    assert.deepEqual([dayOne?.id, first?.id], [DAY_ONE, FIRST]);
  });

  it('come without the drafts', () => {
    const src = new URL('../', import.meta.url);
    const modules = readdirSync(src, {
      recursive: true,
      encoding: 'utf8',
    }).filter(
      name =>
        /\.tsx?$/.test(name) &&
        !/\.test\.tsx?$/.test(name) &&
        !name.startsWith('incidents/drafts/'),
    );
    assert.ok(modules.includes('incidents/index.ts'));
    // A dynamic import() is a chunk of its own, fetched only when it runs
    const loads = modules.filter(name =>
      /(from|^import)\s+['"][^'"]*\/drafts(\/[^'"]*)?['"]/m.test(
        readFileSync(new URL(name, src), 'utf8'),
      ),
    );
    assert.deepEqual(loads, []);
  });
});

describe('the game’s templates', () => {
  for (const file of templates)
    it(`${file.id} can be filled`, () => {
      const parsed = parseTemplate(file);
      assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
    });
});

describe('what the title knows of the incidents', () => {
  it('is the number and severity of every shipped one', () => {
    assert.deepEqual(
      listed(LISTED),
      listed(shipped.map(({ id, severity }) => ({ id, severity }))),
    );
  });
});
