#!/usr/bin/env node
/**
 * How much of the sweep's lead the judge can move, from the committed
 * results alone (nothing run, nothing judged): `node <this file>`.
 * Only the judge's own verdicts are turned; what code decides stays. Exploratory.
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
// The counts a run's measures read: by kind, and stated against unstated
// (usedRight's); each redone from the statements once a verdict is turned
const GROUP = {
  kit: s => s.kind === 'kit',
  feature: s => s.kind === 'feature',
  stated: s => !s.unstated,
  unstated: s => s.unstated === true,
};
const KINDS = Object.keys(GROUP);
const byJudge = s => s.decidedBy !== 'code';

/** The run with `turn(statement)` deciding each of the judge's verdicts, its counts by kind redone */
const withVerdicts = (run, turn) => {
  if (!run.judge?.statements) return run;
  const statements = run.judge.statements.map(s =>
    byJudge(s) && (s.verdict === 'pass' || s.verdict === 'fail')
      ? { ...s, verdict: turn(s, run) }
      : s,
  );
  const judge = { ...run.judge, statements };
  for (const kind of KINDS) {
    if (!run.judge[kind]) continue;
    const of = statements.filter(GROUP[kind]);
    judge[kind] = {
      ...run.judge[kind],
      pass: of.filter(s => s.verdict === 'pass').length,
      fail: of.filter(s => s.verdict === 'fail').length,
    };
  }
  return { ...run, judge };
};

const pp = n => (100 * n).toFixed(1).padStart(5);
const read = (label, set) => {
  const cells = measures.map(m => {
    const { diff, low, high } = against(set, m, {
      config: 'full',
      level: 0.95,
    });
    return `${m.id} ${pp(diff)} (${pp(low)} to ${pp(high)})`;
  });
  console.log(`${label.padEnd(44)} ${cells.join('   ')}`);
};

const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

console.log(
  'The lead of full over no-cli, 95% interval, judge verdicts turned:\n',
);
read('as judged', runs);
read(
  'every judge verdict a pass',
  runs.map(r => withVerdicts(r, () => 'pass')),
);
read(
  'every judge verdict a fail',
  runs.map(r => withVerdicts(r, () => 'fail')),
);
read(
  'judge verdicts in full only fail, no-cli pass',
  runs.map(r =>
    withVerdicts(r, (s, run) => (run.config === 'full' ? 'fail' : 'pass')),
  ),
);

// A judge softer on full: a share `e` of its passes in full are wrong (true
// fails), its no-cli verdicts right. Mean over 20 draws of which ones
console.log(
  '\nA judge that passes wrongly in full only, at a rate e of its passes there (mean of 20 draws):\n',
);
for (const e of [0.05, 0.1, 0.15, 0.2, 0.3]) {
  const sums = measures.map(() => ({ diff: 0, low: 0, high: 0 }));
  const draws = 20;
  for (let d = 0; d < draws; d++) {
    const rand = random(1000 * e + d);
    const set = runs.map(r =>
      withVerdicts(r, (s, run) =>
        run.config === 'full' && s.verdict === 'pass' && rand() < e
          ? 'fail'
          : s.verdict,
      ),
    );
    measures.forEach((m, i) => {
      const a = against(set, m, { config: 'full', level: 0.95, samples: 2000 });
      for (const k of ['diff', 'low', 'high']) sums[i][k] += a[k] / draws;
    });
  }
  console.log(
    `e = ${String(e * 100).padStart(2)}%`.padEnd(44) +
      ' ' +
      measures
        .map(
          (m, i) =>
            `${m.id} ${pp(sums[i].diff)} (${pp(sums[i].low)} to ${pp(sums[i].high)})`,
        )
        .join('   '),
  );
}

// The other way the judge can make the lead: wrong fails in no-cli. At most
// every one of them, full as judged
console.log('');
read(
  'every no-cli judge fail a pass, full as judged',
  runs.map(r =>
    withVerdicts(r, (s, run) => (run.config === 'no-cli' ? 'pass' : s.verdict)),
  ),
);
for (const config of ['full', 'no-cli']) {
  const of = runs.filter(r => r.config === config);
  const m = measures[1];
  const share = set =>
    set.filter(m.of).filter(m.value).length / set.filter(m.of).length;
  console.log(
    `usedRight in ${config}: ${pp(share(of))} as judged, ${pp(share(of.map(r => withVerdicts(r, () => 'pass'))))} with every judge verdict a pass`,
  );
}
