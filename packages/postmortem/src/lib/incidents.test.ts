import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENT_FILES, TEMPLATE_FILES } from '../incidents';
import { DRAFT_FILES } from '../incidents/drafts';
import { type TemplateFile, parseTemplate } from '../incidents/template';
import { countSolutions, rate, solve } from './engine';
import { type IncidentFile, parseIncident } from './incident';
import { emptyBoard } from './play';
import { validate } from './validate';

const templates = new Map(
  TEMPLATE_FILES.map(json => {
    const file = json as TemplateFile;
    return [file.id.toLowerCase(), file];
  }),
);
/** Played as drafts first; they leave this list when they ship */
const DRAFT_ONLY = ['inc-011'];

const generated = (INCIDENT_FILES as IncidentFile[]).filter(
  file => file.generator !== null,
);

describe('the shipped incidents, against the engine', () => {
  for (const json of INCIDENT_FILES) {
    const { id } = json as IncidentFile;
    it(`${id} is sound, solvable without guessing and rated as filed`, () => {
      const parsed = parseIncident(json);
      assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
      const { incident } = parsed;
      assert.deepEqual(validate(incident), []);
      assert.equal(countSolutions(incident), 1);
      const record = solve({ incident, board: emptyBoard() });
      assert.ok(record.solved, 'the step solver gets stuck');
      assert.equal(rate(incident, record).severity, incident.severity);
    });
  }
});

describe('the culprits', () => {
  it('do not all have the same place in the cast', () => {
    const files = [...INCIDENT_FILES, ...DRAFT_FILES] as IncidentFile[];
    const places = files.map(({ cast, culprit }) =>
      cast.findIndex(({ id }) => id === culprit),
    );
    assert.ok(new Set(places).size >= 3);
  });
});

describe('the game’s templates', () => {
  for (const json of TEMPLATE_FILES) {
    const { id } = json as TemplateFile;
    it(`${id} can be filled`, () => {
      const parsed = parseTemplate(json);
      assert.ok(parsed.ok, parsed.ok ? '' : parsed.errors.join('\n'));
    });
  }

  it('each has its generated incident, but for the ones still a draft', () => {
    const used = new Set(generated.map(file => file.generator?.template));
    assert.deepEqual(
      [...templates.keys()].filter(
        id => !used.has(id) && !DRAFT_ONLY.includes(id),
      ),
      [],
    );
    assert.deepEqual(
      DRAFT_ONLY.filter(id => used.has(id)),
      [],
    );
  });
});

describe('the generated incidents', () => {
  for (const file of generated) {
    it(`${file.id} still matches its template`, () => {
      const template = templates.get(file.generator?.template ?? '');
      assert.ok(template, `no template "${file.generator?.template}"`);
      // The templates get the new row and column names first; the shipped
      // files keep theirs until the redrafted incidents replace them
      const unnamed = ({ board }: IncidentFile | TemplateFile) => ({
        ...board,
        rowNames: null,
        columnNames: null,
      });
      assert.deepEqual(unnamed(file), unnamed(template), 'board');
      for (const key of [
        'id',
        'severity',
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
