// What a reviewer changed: the same finished runs scored before and after it
// (`run.mjs --replay`), statement by statement. Both `results.json` must come
// from one collector, or a change in the scoring reads as the reviewer's.

import { MEASURES } from './aggregate.mjs';

const kitShare = MEASURES.find(measure => measure.id === 'kitShare');
const scoreOf = run => (kitShare.of(run) ? kitShare.value(run) : null);
const keyOf = run => `${run.task}-${run.rep}`;

/**
 * Each run of `after` beside the one it started from, `config` of `before`.
 * `fixed` and `broken` are statements that went from fail to pass and back; a
 * run without a score on either side counts in neither mean
 */
export const compareReplay = (before, after, config) => {
  if (before.collector.version !== after.collector.version)
    throw new Error(
      `scored by two collectors (${before.collector.version}, ${after.collector.version}): collect both again`,
    );
  const starts = new Map(
    before.runs
      .filter(run => run.config === config)
      .map(run => [keyOf(run), run]),
  );
  const rows = after.runs.map(run => {
    const start = starts.get(keyOf(run));
    if (!start) throw new Error(`no ${config} run ${keyOf(run)} before it`);
    const verdicts = new Map(
      start.judge?.statements.map(s => [s.id, s.verdict]) ?? [],
    );
    const turned = (from, to) =>
      (run.judge?.statements ?? [])
        .filter(s => verdicts.get(s.id) === from && s.verdict === to)
        .map(s => s.key);
    return {
      run: keyOf(run),
      before: scoreOf(start),
      after: scoreOf(run),
      fixed: turned('fail', 'pass'),
      broken: turned('pass', 'fail'),
      costUsd: run.transcript.costUsd,
    };
  });
  const scored = rows.filter(row => row.before !== null && row.after !== null);
  const mean = key =>
    scored.reduce((sum, row) => sum + row[key], 0) / (scored.length || 1);
  return {
    rows,
    scored: scored.length,
    before: mean('before'),
    after: mean('after'),
    fixed: rows.flatMap(row => row.fixed).length,
    broken: rows.flatMap(row => row.broken).length,
    /** Runs that scored and are 0 now: a requirement broken */
    zeroed: scored.filter(row => row.before > 0 && row.after === 0),
    costUsd: rows.reduce((sum, row) => sum + (row.costUsd ?? 0), 0),
  };
};

/** The bar fixed before the first replay (docs/blip-harness/tasks/reviewer.md) */
export const REPLAY_BAR = 10;

export const goodEnough = ({ rows, scored, before, after, zeroed }) =>
  scored === rows.length &&
  scored > 0 &&
  after - before >= REPLAY_BAR &&
  zeroed.length === 0;
