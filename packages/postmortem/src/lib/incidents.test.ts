import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES, TEMPLATE_FILES } from '../incidents';
import { type TemplateFile, parseTemplate } from '../incidents/template';
import type { IncidentFile } from './incident';

const templates = new Map(
  TEMPLATE_FILES.map(json => {
    const file = json as TemplateFile;
    return [file.id.toLowerCase(), file];
  }),
);
const generated = (INCIDENT_FILES as IncidentFile[]).filter(
  file => file.generator !== null,
);

describe('the game’s templates', () => {
  for (const json of TEMPLATE_FILES) {
    const { id } = json as TemplateFile;
    it(`${id} can be filled`, () => {
      const parsed = parseTemplate(json);
      assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
    });
  }

  it('each has its generated incident', () => {
    const used = new Set(generated.map(file => file.generator?.template));
    assert.deepEqual(
      [...templates.keys()].filter(id => !used.has(id)),
      [],
    );
  });
});

describe('the generated incidents', () => {
  for (const file of generated) {
    it(`${file.id} still matches its template`, () => {
      const template = templates.get(file.generator?.template ?? '');
      assert.ok(template, `no template "${file.generator?.template}"`);
      for (const key of [
        'id',
        'severity',
        'board',
        'cast',
        'target',
        'culprit',
      ] as const)
        assert.deepEqual(file[key], template[key], key);
      const [row, column] = file.solution[file.target];
      assert.equal(
        file.board.rooms[row - 1][column - 1],
        template.crimeRoom,
        'the target lies in the crime room',
      );
    });
  }
});
