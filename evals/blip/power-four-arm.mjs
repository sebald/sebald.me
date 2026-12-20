#!/usr/bin/env node
// The four-arm rule's odds (docs/blip-harness/tasks/four-arm.md), from the
// sweep's committed results only, so it costs nothing:
//   node evals/blip/power-four-arm.mjs [rounds]   (500, about a minute)
//
// 40 tasks × 3 runs. The gate is `full` against `no-cli` (95% lower end above 0,
// lead at least +10 pp); if it wins, `full` against the docs line and against
// `no-cli-review` are read as a Holm pair (the stronger at 97.5%, then the
// other at 95%, lower end above 0 only). Every setup but `full` is drawn from
// `no-cli`'s runs, shifted to its assumed lead; `full`'s runs are shared by the
// three comparisons, so they move together as in a real round. Seeded, rough
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { MEASURES } from './lib/aggregate.mjs';

const W = join(import.meta.dirname, 'results/2026-12-17-sweep/results.json');
const { runs } = JSON.parse(readFileSync(W, 'utf8'));
const m = MEASURES.find(x => x.id === 'kitShare');
const vals = (c, t) =>
  runs
    .filter(r => r.config === c && r.task === t && (m.of ? m.of(r) : true))
    .map(r => m.value(r) / 100);
const tasks = [...new Set(runs.map(r => r.task))]
  .map(t => ({ full: vals('full', t), base: vals('no-cli', t) }))
  .filter(t => t.full.length && t.base.length);
let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = l => l[Math.floor(rnd() * l.length)];
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
const times = (n, f) => Array.from({ length: n }, f);
const obs = mean(tasks.map(t => mean(t.full) - mean(t.base)));
const N = 40,
  R = 3,
  ROUNDS = +process.argv[2] || 500,
  S = 1000;
// one comparison: full vs other, per task arrays; returns {lead, p (one-sided bootstrap share ≤ 0), low95}
const compare = (drawn, k) => {
  const d = times(S, () => {
    let s = 0;
    for (let i = 0; i < N; i++) {
      const t = pick(drawn);
      for (let j = 0; j < R; j++) s += pick(t.full) - pick(t[k]);
    }
    return s / (N * R);
  }).sort((a, b) => a - b);
  return {
    lead: mean(drawn.map(t => mean(t.full) - mean(t[k]))),
    p: d.filter(x => x <= 0).length / S,
    low: d[Math.floor(0.025 * S)],
  };
};
const run = (g, l2, l3) => {
  let gate = 0,
    s2 = 0,
    s3 = 0,
    both = 0,
    either = 0;
  for (let r = 0; r < ROUNDS; r++) {
    const drawn = times(N, () => {
      const t = pick(tasks);
      const sh = l => times(R, () => pick(t.base) + obs - l);
      return {
        full: times(R, () => pick(t.full)),
        nocli: sh(g),
        docs: sh(l2),
        review: sh(l3),
      };
    });
    const a = compare(drawn, 'nocli');
    if (!(a.low > 0 && a.lead >= 0.1)) continue;
    gate++;
    const b = compare(drawn, 'docs'),
      c = compare(drawn, 'review');
    const [first, second] =
      b.p <= c.p
        ? [
            ['b', b],
            ['c', c],
          ]
        : [
            ['c', c],
            ['b', b],
          ];
    const shown = new Set();
    if (first[1].p < 0.0125) {
      shown.add(first[0]);
      if (second[1].p < 0.025) shown.add(second[0]);
    }
    if (shown.has('b')) s2++;
    if (shown.has('c')) s3++;
    if (shown.size === 2) both++;
    if (shown.size) either++;
  }
  const pc = x => Math.round((100 * x) / ROUNDS) + '%';
  return `gate +${(g * 100) | 0} step2 +${Math.round(l2 * 100)} step3 +${Math.round(l3 * 100)}: gate ${pc(gate)}, step2 ${pc(s2)}, step3 ${pc(s3)}, both ${pc(both)}, either ${pc(either)}`;
};
for (const g of [0.17, 0.12])
  for (const l2 of [0.09, 0.12, 0.17].filter(x => x <= g + 1e-9))
    for (const l3 of [0.05, 0.08, 0.1, 0.14]) console.log(run(g, l2, l3));
