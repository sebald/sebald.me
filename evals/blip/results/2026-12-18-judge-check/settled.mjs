#!/usr/bin/env node
/**
 * The sweep's lead with the owner's settle answers (`labels/sweep/round-2-settle/`,
 * where the judge and the second reading disagree) in place of the judge's verdicts,
 * and how often the judge passed wrongly in each configuration: `node <this file>`.
 * Only the judge's own verdicts are turned; what code decides stays. Exploratory.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MEASURES } from '../../lib/aggregate.mjs';
import { against } from '../../lib/compare.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const runs = readJson(
  join(HERE, '..', '2026-12-17-sweep', 'results.json'),
).runs;
const SETTLE = join(HERE, '..', '..', 'labels', 'sweep', 'round-2-settle');

// The counts a run's measures read: by kind, and stated against unstated
// (usedRight's); each redone from the statements once a verdict is turned
const GROUP = {
  kit: s => s.kind === 'kit',
  feature: s => s.kind === 'feature',
  stated: s => !s.unstated,
  unstated: s => s.unstated === true,
};
const KINDS = Object.keys(GROUP);

const owner = new Map();
for (const file of readdirSync(SETTLE)) {
  const { run, statements } = readJson(join(SETTLE, file));
  for (const s of statements)
    owner.set(`${run}|${s.id}`, s.pass ? 'pass' : 'fail');
}

const turned = { full: 0, 'no-cli': 0 };
const passes = { full: 0, 'no-cli': 0 };
const settled = runs.map(run => {
  if (!run.judge?.statements) return run;
  const config = run.id.split('/')[0];
  const statements = run.judge.statements.map(s => {
    if (s.decidedBy === 'code') return s;
    if (s.verdict === 'pass') passes[config]++;
    const answer = owner.get(`${run.id}|${s.id}`);
    if (!answer || answer === s.verdict) return s;
    if (s.verdict === 'pass') turned[config]++;
    return { ...s, verdict: answer };
  });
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
});

// Exact one-sided 95% binomial bounds
const atMost = (k, n, p) => {
  let sum = 0;
  let term = Math.pow(1 - p, n);
  for (let i = 0; i <= k; i++) {
    sum += term;
    term *= ((n - i) / (i + 1)) * (p / (1 - p));
  }
  return sum;
};
const bisect = below => {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (below(mid)) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};
const upper = (k, n) => bisect(p => atMost(k, n, p) > 0.05);
const lower = (k, n) => (k ? bisect(p => 1 - atMost(k - 1, n, p) < 0.05) : 0);

const pp = n => (100 * n).toFixed(1);
for (const config of ['full', 'no-cli'])
  console.log(
    `${config}: ${turned[config]} of ${passes[config]} judge passes wrong (${pp(turned[config] / passes[config])}%, ${pp(lower(turned[config], passes[config]))} to ${pp(upper(turned[config], passes[config]))})`,
  );
console.log(
  `full minus no-cli, upper 95%: ${pp(upper(turned.full, passes.full) - lower(turned['no-cli'], passes['no-cli']))} pp`,
);
for (const [label, set] of [
  ['as judged', runs],
  ['settled', settled],
])
  console.log(
    label.padEnd(10),
    ['kitShare', 'usedRight']
      .map(id => {
        const m = MEASURES.find(m => m.id === id);
        const { diff, low, high } = against(set, m, {
          config: 'full',
          level: 0.95,
        });
        return `${id} ${pp(diff)} (${pp(low)} to ${pp(high)})`;
      })
      .join('   '),
  );
