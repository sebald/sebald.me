import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';

import { INCIDENT_FILES, TEMPLATE_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import type { TemplateFile } from '../incidents/template';
import { type IncidentFile, parseIncident } from './incident';
import { playability } from './playable';
import { soundness } from './validate';

const templates = TEMPLATE_FILES as readonly TemplateFile[];

describe('the drafts', () => {
  it('there is one for every template', () => {
    assert.deepEqual(
      (DRAFT_FILES as IncidentFile[]).map(file => file.id),
      templates.map(template => template.id),
    );
  });

  it('the shipped game does not load them', () => {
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
    for (const draft of DRAFT_FILES) assert.ok(!INCIDENT_FILES.includes(draft));
  });

  for (const json of DRAFT_FILES) {
    const file = json as IncidentFile;
    it(`${file.id} is sound and can be solved by looking and marking`, () => {
      const parsed = parseIncident(json);
      assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
      assert.deepEqual(soundness(parsed.incident), []);
      assert.deepEqual(playability(parsed.incident).faults, []);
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
      const template = templates.find(({ id }) => id === file.id)!;
      const { crimeRoom, tails: _tails, ...brief } = template;
      for (const [key, value] of Object.entries(brief))
        assert.deepEqual(file[key as keyof IncidentFile], value, key);
      const [row, column] = file.solution[file.target];
      assert.equal(file.board.rooms[row - 1][column - 1], crimeRoom);
    });
  }
});
