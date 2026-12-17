import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { compareReplay, goodEnough } from './lib/replay.mjs';

const run = (verdicts, { config = 'reviewer', builds = true } = {}) => {
  const count = v => Object.values(verdicts).filter(x => x === v).length;
  const kit = {
    pass: count('pass'),
    fail: count('fail'),
    error: 0,
    skipped: 0,
  };
  return {
    config,
    task: 'talk',
    rep: 1,
    status: 'complete',
    runStatus: 'done',
    kit: [],
    judge: {
      stated: kit,
      unstated: { pass: 0, fail: 0, error: 0, skipped: 0 },
      feature: { pass: 0, fail: 0 },
      kit,
      statements: Object.entries(verdicts).map(([id, verdict]) => ({
        id,
        key: `talk/${id}`,
        verdict,
      })),
    },
    transcript: { costUsd: 0.2 },
    tree: {
      tsc: { ran: true, ok: builds },
      build: { ran: true, ok: builds },
      rawTags: { controls: 0 },
      components: { blip: 1 },
      screensChanged: false,
    },
    validate: { ran: true, errors: 0, warnings: 0, colours: 0 },
    rendered: {
      ran: true,
      totals: {
        wide: { pages: 1, rendered: 1, escapes: 0, cut: 0, cursors: 0 },
        phone: { pages: 1, rendered: 1, escapes: 0, cut: 0, small: 0 },
      },
    },
  };
};
const results = (runs, version = 'v') => ({ collector: { version }, runs });
const compare = (before, after, options) =>
  compareReplay(
    results([run(before, { config: 'cli-hook' })]),
    results([run(after, options)]),
    'cli-hook',
  );

describe('what a replayed reviewer changed', () => {
  it('names the statements it fixed and broke', () => {
    const result = compare(
      { a: 'fail', b: 'pass', c: 'fail', d: 'pass' },
      { a: 'pass', b: 'fail', c: 'pass', d: 'pass' },
    );
    assert.deepEqual(result.rows[0].fixed, ['talk/a', 'talk/c']);
    assert.deepEqual(result.rows[0].broken, ['talk/b']);
    assert.deepEqual([result.before, result.after], [50, 75]);
    assert.equal(goodEnough(result), true);
  });

  it('a run that no longer builds is zeroed, and never good enough', () => {
    const result = compare({ a: 'pass' }, { a: 'pass' }, { builds: false });
    assert.deepEqual(
      result.zeroed.map(row => row.run),
      ['talk-1'],
    );
    assert.equal(goodEnough(result), false);
  });

  it('a run not judged on one side is in no mean, and leaves the bar unmet', () => {
    const result = compare({ a: 'fail', b: 'pass' }, { a: 'error', b: 'pass' });
    const unread = compareReplay(
      results([run({ a: 'fail' }, { config: 'cli-hook' })]),
      results([{ ...run({ a: 'pass' }), judge: undefined }]),
      'cli-hook',
    );
    assert.deepEqual(result.rows[0].fixed, []);
    assert.equal(unread.scored, 0);
    assert.equal(goodEnough(unread), false);
  });

  it('refuses two collectors and a run without a start', () => {
    const start = results([run({ a: 'pass' }, { config: 'cli-hook' })]);
    assert.throws(
      () =>
        compareReplay(start, results([run({ a: 'pass' })], 'w'), 'cli-hook'),
      /two collectors/,
    );
    assert.throws(
      () => compareReplay(start, results([run({ a: 'pass' })]), 'cli'),
      /no cli run talk-1/,
    );
  });
});
