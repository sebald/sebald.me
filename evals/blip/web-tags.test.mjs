import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  groupStatements,
  holds,
  readWebTags,
  webTagsMarkdown,
} from './lib/web-tags.mjs';

const RULES = [
  { id: 'C-FOCUS-1', web: 'contradicts', check: 'own-focus' },
  { id: 'F-TEXT-1', web: 'contradicts' },
  { id: 'A-ICON-BUTTON-1', web: 'aligns' },
  { id: 'C-LINE-1', web: 'neutral', check: 'line' },
  { id: 'C-LINE-2', web: 'neutral' },
];
const kit = (id, note) => ({ id, kind: 'kit', text: 'x', note });
const RUBRICS = ['one', 'two'].map(task => ({
  task,
  statements: [
    kit('focus', 'C-FOCUS-1, F-TEXT-1.'),
    kit('named', 'A-ICON-BUTTON-1.'),
    kit('both', 'C-LINE-1, A-ICON-BUTTON-1.'),
    kit('free', 'Not a rule.'),
    { id: 'works', kind: 'feature', text: 'x', note: 'C-LINE-1' },
  ],
}));
const run = (config, task, focus, byRule = {}) => ({
  id: `${config}/${task}`,
  config,
  task,
  status: 'complete',
  validate: { ran: true, byRule },
  judge: {
    statements: [
      { key: `${task}/focus`, verdict: focus },
      { key: `${task}/named`, verdict: 'pass' },
      { key: `${task}/both`, verdict: 'fail' },
    ],
  },
});
/** The habit breaks the rules without the CLI, and the CLI mends it */
const RUNS = ['one', 'two'].flatMap(task => [
  run('no-cli', task, 'fail', { 'C-FOCUS-1': 3 }),
  run('cli', task, 'pass'),
]);
const read = runs =>
  readWebTags({ runs, rules: RULES, rubrics: RUBRICS, samples: 200 });

describe('groupStatements', () => {
  it('groups a kit statement by the rules it names, the weakest deciding', () => {
    const tags = Object.fromEntries(RULES.map(r => [r.id, r.web]));
    const groups = Object.fromEntries(
      [...groupStatements(RUBRICS, tags)].map(([key, s]) => [key, s.group]),
    );
    assert.equal(groups['one/focus'], 'contradicts');
    assert.equal(groups['one/named'], 'aligns');
    assert.equal(groups['one/both'], 'neutral');
    assert.equal(groups['one/free'], 'none');
    assert.ok(!('one/works' in groups), 'a feature is no rule of the kit');
  });
});

describe('readWebTags', () => {
  it('finds the gap without the CLI and the larger gain', () => {
    const { statements, agreeing, checks } = read(RUNS);
    const [contradicts, aligns, neutral] = statements.rates;
    assert.deepEqual(contradicts.byConfig, [0, 1]);
    assert.deepEqual(aligns.byConfig, [1, 1]);
    assert.deepEqual(neutral.byConfig, [0, 0]);
    assert.equal(statements.gap.diff, -1);
    assert.equal(holds(statements.gap, -1), 'yes');
    assert.equal(statements.gapGains[0].diff, 1);
    assert.equal(holds(statements.gapGains[0], 1), 'yes');
    assert.deepEqual(agreeing.rates[2].byConfig, [null, null]);
    assert.deepEqual(checks.rates[0].byConfig, [0, 1]);
  });

  it('says when the gap goes the other way, or is not there', () => {
    assert.equal(holds({ low: 0.1, high: 0.3 }, -1), 'no, the other way');
    assert.equal(holds({ low: -0.1, high: 0.3 }, 1), 'not shown');
    assert.equal(holds(null, 1), 'not read');
  });

  it('leaves a run without answers out of the statements, not counted as a fail', () => {
    const late = {
      ...run('no-cli', 'one', 'fail'),
      status: 'incomplete',
      runStatus: 'timeout',
      judge: undefined,
    };
    assert.equal(read([...RUNS, late]).statements.rates[1].byConfig[0], 1);
  });

  it('names the rules nothing reads', () => {
    const { unread } = read(RUNS);
    assert.deepEqual(unread.neutral, ['C-LINE-2']);
    assert.deepEqual(unread.contradicts, []);
    const text = webTagsMarkdown('made-up', read(RUNS));
    assert.match(text, /neutral: `C-LINE-2`/);
    assert.match(text, /\| `no-cli` passes fewer \| −100 pp .*\| yes \|/);
  });
});
