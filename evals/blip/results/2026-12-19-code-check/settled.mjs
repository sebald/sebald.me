#!/usr/bin/env node
/**
 * The code check's result: how often code's verdicts (`decidedBy: 'code'`) are
 * wrong by the owner's answers (`labels/sweep/code-check/`, the second look in
 * `code-check-recheck/` counting), per configuration and verdict, and what those
 * rates do to the sweep's lead: `node <this file>`. Reported with and without the
 * picks whose verdict the owner may have known (the review named them) and the
 * close calls the owner noted. Exploratory; the judge's verdicts stay as they are.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MEASURES } from '../../lib/aggregate.mjs';
import { against } from '../../lib/compare.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const runs = readJson(
  join(HERE, '..', '2026-12-17-sweep', 'results.json'),
).runs;
const LABELS = join(HERE, '..', '..', 'labels', 'sweep');

// Named by the review of PR #186 before the round was answered
const REVIEW_NAMED = new Set([
  'drop-items.empty.46c727',
  'drop-items.items-picker.09f439',
  'night-watch.form.f7b11c',
  'night-watch.kit-focus.7667ad',
  'night-watch.kit-focus.bf482d',
  'snake-ambush.screen.f49cea',
  // code-check-2's in the same tasks, set apart before it was answered
  'drop-items.asks-first.f4c795',
  'night-watch.form-window.2f9637',
  'night-watch.form.7667ad',
  'snake-ambush.no-own-keys.17abda',
]);
// The owner's close calls (code-check-notes.md)
const CLOSE = new Set([
  'gate-toll.gold-readout.9721c6',
  'newcomer.bare-content.088407',
  'send-cart.form.2e4227',
  // code-check-2's, noted before its second look
  'bess-thanks.one-call.bbd900',
  'fight-orders.window-size.f263e7',
  'fishing.stepped.d19df4',
  'night-watch.form-window.2f9637',
]);

// Each round's answers, its second look counting; a round not answered yet is left out
const ROUNDS = ['code-check', 'code-check-2'];
const answers = new Map();
for (const round of ROUNDS)
  for (const folder of [round, `${round}-recheck`]) {
    if (!existsSync(join(LABELS, folder))) continue;
    for (const file of readdirSync(join(LABELS, folder))) {
      const { name, run, statements } = readJson(join(LABELS, folder, file));
      if (typeof statements[0].pass !== 'boolean') continue;
      answers.set(name, {
        round,
        run,
        id: statements[0].id,
        pass: statements[0].pass,
      });
    }
  }

const code = new Map();
for (const run of runs)
  for (const s of run.judge?.statements ?? [])
    if (s.decidedBy === 'code') code.set(`${run.id}|${s.id}`, s.verdict);

const picks = [...answers].map(([name, a]) => {
  const verdict = code.get(`${a.run}|${a.id}`);
  return {
    name,
    round: a.round,
    config: a.run.split('/')[0],
    verdict,
    wrong: (verdict === 'pass') !== a.pass,
  };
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

const CELLS = ['full pass', 'no-cli pass', 'full fail', 'no-cli fail'];
const rates = set => {
  const out = {};
  for (const cell of CELLS) {
    const of = set.filter(p => `${p.config} ${p.verdict}` === cell);
    out[cell] = { wrong: of.filter(p => p.wrong).length, n: of.length };
  }
  return out;
};
const report = (label, set) => {
  const r = rates(set);
  console.log(`${label} (${set.length} picks):`);
  for (const cell of CELLS) {
    const { wrong, n } = r[cell];
    console.log(
      `  ${cell.padEnd(12)} ${wrong} wrong of ${n}  (${pp(wrong / n)}%, at most ${pp(upper(wrong, n))}%)`,
    );
  }
  const f = r['full pass'];
  const c = r['no-cli pass'];
  console.log(
    `  wrong passes, full minus no-cli: ${pp(f.wrong / f.n - c.wrong / c.n)} pp, at most ${pp(upper(f.wrong, f.n) - lower(c.wrong, c.n))} pp\n`,
  );
  return r;
};

for (const round of ROUNDS) {
  const of = picks.filter(p => p.round === round);
  if (of.length) report(`Round ${round}`, of);
}
const all = report('All picks', picks);
report(
  'Without the review-named',
  picks.filter(p => !REVIEW_NAMED.has(p.name)),
);
report(
  'Without the review-named and the close calls',
  picks.filter(p => !REVIEW_NAMED.has(p.name) && !CLOSE.has(p.name)),
);
console.log(
  'Wrong:',
  picks
    .filter(p => p.wrong)
    .map(p => `${p.name} (${p.config} ${p.verdict})`)
    .join(', '),
  '\n',
);

// The lead with each of code's verdicts turned at its cell's rate (mean of 20
// draws of which), at the estimates and at the worst the bounds allow: full's
// passes wrong at their upper bound, the rest as code decided
const GROUP = {
  kit: s => s.kind === 'kit',
  feature: s => s.kind === 'feature',
  stated: s => !s.unstated,
  unstated: s => s.unstated === true,
};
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
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const measures = ['kitShare', 'usedRight'].map(id =>
  MEASURES.find(m => m.id === id),
);
const lead = (label, rateOf) => {
  const draws = 20;
  const sums = measures.map(() => ({ diff: 0, low: 0, high: 0 }));
  for (let d = 0; d < draws; d++) {
    const rand = random(d + 1);
    const set = runs.map(r =>
      withVerdicts(r, (s, run) =>
        rand() < rateOf(`${run.config} ${s.verdict}`)
          ? s.verdict === 'pass'
            ? 'fail'
            : 'pass'
          : s.verdict,
      ),
    );
    measures.forEach((m, i) => {
      const a = against(set, m, { config: 'full', level: 0.95, samples: 2000 });
      for (const k of ['diff', 'low', 'high']) sums[i][k] += a[k] / draws;
    });
  }
  console.log(
    `${label.padEnd(36)} ${measures.map((m, i) => `${m.id} ${pp(sums[i].diff)} (${pp(sums[i].low)} to ${pp(sums[i].high)})`).join('   ')}`,
  );
};
lead('as decided', () => 0);
lead('at the estimated rates', cell => all[cell].wrong / all[cell].n);
lead('full passes at their upper bound', cell =>
  cell === 'full pass' ? upper(all[cell].wrong, all[cell].n) : 0,
);
lead('same, no-cli passes at the estimate', cell =>
  cell === 'full pass'
    ? upper(all[cell].wrong, all[cell].n)
    : cell === 'no-cli pass'
      ? all[cell].wrong / all[cell].n
      : 0,
);
