#!/usr/bin/env node
/**
 * How much of the sweep's lead wrong verdicts of code (the kit checks,
 * `decidedBy: 'code'`) could make, from the committed results alone: `node <this file>`.
 * Written before any answer of the code check's round (`labels/sweep/code-check/`),
 * so its tipping values are set in advance. Only code's verdicts are turned; the
 * judge's stay. Exploratory, like the judge's (`../2026-12-18-judge-check/tipping.mjs`).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MEASURES } from '../../lib/aggregate.mjs';
import { against } from '../../lib/compare.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const runs = JSON.parse(
  readFileSync(join(HERE, '..', '2026-12-17-sweep', 'results.json'), 'utf8'),
).runs;
const measures = ['kitShare', 'usedRight'].map(id =>
  MEASURES.find(m => m.id === id),
);
// The counts a run's measures read, each redone once a verdict is turned
const GROUP = {
  kit: s => s.kind === 'kit',
  feature: s => s.kind === 'feature',
  stated: s => !s.unstated,
  unstated: s => s.unstated === true,
};

/** The run with `turn(statement, run)` deciding each of code's verdicts */
const withVerdicts = (run, turn) => {
  if (!run.judge?.statements) return run;
  const statements = run.judge.statements.map(s =>
    s.decidedBy === 'code' && (s.verdict === 'pass' || s.verdict === 'fail')
      ? { ...s, verdict: turn(s, run) }
      : s,
  );
  const judge = { ...run.judge, statements };
  for (const [kind, of] of Object.entries(GROUP)) {
    if (!run.judge[kind]) continue;
    const mine = statements.filter(of);
    judge[kind] = {
      ...run.judge[kind],
      pass: mine.filter(s => s.verdict === 'pass').length,
      fail: mine.filter(s => s.verdict === 'fail').length,
    };
  }
  return { ...run, judge };
};

const pp = n => (100 * n).toFixed(1).padStart(5);
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const mean = (label, draw) => {
  const draws = 20;
  const sums = measures.map(() => ({ diff: 0, low: 0, high: 0 }));
  for (let d = 0; d < draws; d++) {
    const set = draw(d);
    measures.forEach((m, i) => {
      const a = against(set, m, { config: 'full', level: 0.95, samples: 2000 });
      for (const k of ['diff', 'low', 'high']) sums[i][k] += a[k] / draws;
    });
  }
  console.log(
    `${label.padEnd(34)} ${measures.map((m, i) => `${m.id} ${pp(sums[i].diff)} (${pp(sums[i].low)} to ${pp(sums[i].high)})`).join('   ')}`,
  );
};

const count = { full: { pass: 0, fail: 0 }, 'no-cli': { pass: 0, fail: 0 } };
for (const run of runs)
  for (const s of run.judge?.statements ?? [])
    if (s.decidedBy === 'code' && s.verdict in count[run.config])
      count[run.config][s.verdict]++;
console.log(
  `Code's verdicts: full ${count.full.pass} passes, ${count.full.fail} fails; no-cli ${count['no-cli'].pass} passes, ${count['no-cli'].fail} fails\n`,
);
mean('as decided', () => runs);
// The two ways code can make the lead, each a share e of its verdicts there
// wrong (mean of 20 draws of which ones)
for (const [what, config, verdict, to] of [
  ['wrong fails in no-cli', 'no-cli', 'fail', 'pass'],
  ['wrong passes in full', 'full', 'pass', 'fail'],
]) {
  console.log(
    `\n${what}, at a rate e of code's ${verdict === 'pass' ? 'passes' : 'fails'} there:`,
  );
  for (const e of [0.1, 0.2, 0.3, 0.4, 0.5]) {
    mean(`  e = ${String(e * 100)}%`, d => {
      const rand = random(
        Math.round(1000 * e) + d + (to === 'pass' ? 0 : 7919),
      );
      return runs.map(r =>
        withVerdicts(r, (s, run) =>
          run.config === config && s.verdict === verdict && rand() < e
            ? to
            : s.verdict,
        ),
      );
    });
  }
}
