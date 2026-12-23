// Four-arm's two checks (docs/blip-harness/tasks/four-arm.md, "The checks"),
// computed from the runs and the owner's answers alone, so nothing is decided
// by hand after the runs but the answers themselves. Each check asks whether
// wrong verdicts could have made a comparison: the rate of wrong verdicts that
// would stop it winning (its tipping rate, at the level it is read at) against
// an upper bound on the rate found

import { against } from './compare.mjs';

/** P(X <= k) for X ~ Binomial(n, p) */
const atMost = (k, n, p) => {
  if (p <= 0 || k >= n) return 1;
  if (p >= 1) return 0;
  // In logs: (1 - p)^n underflows to 0 for a large n
  const logs = [];
  let log = n * Math.log1p(-p);
  for (let i = 0; i <= k; i++) {
    logs.push(log);
    log += Math.log((n - i) / (i + 1)) + Math.log(p / (1 - p));
  }
  const top = Math.max(...logs);
  return Math.min(
    1,
    Math.exp(top) * logs.reduce((s, l) => s + Math.exp(l - top), 0),
  );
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

/** The exact one-sided 95% upper bound on a rate seen `k` times in `n` (1 when n is 0) */
export const upper = (k, n) =>
  n === 0 ? 1 : bisect(p => atMost(k, n, p) > 0.05);

/** The exact one-sided 95% lower bound (0 when k is 0) */
export const lower = (k, n) =>
  k === 0 || n === 0 ? 0 : bisect(p => 1 - atMost(k - 1, n, p) < 0.05);

// The counts a run's measures read, each redone once a verdict is turned
const GROUP = {
  kit: s => s.kind === 'kit',
  feature: s => s.kind === 'feature',
  stated: s => !s.unstated,
  unstated: s => s.unstated === true,
};

const byCode = s => s.decidedBy === 'code';

/** The run with `turn(statement, index)` deciding each pass or fail, its counts redone */
export const withVerdicts = (run, turn) => {
  if (!run.judge?.statements) return run;
  const statements = run.judge.statements.map((s, i) =>
    s.verdict === 'pass' || s.verdict === 'fail'
      ? { ...s, verdict: turn(s, i) }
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

/** A fixed number in [0, 1) for a statement in a draw, the same at every rate */
const uniform = (...parts) => {
  let h = 2166136261;
  for (const c of parts.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = (h + 0x6d2b79f5) | 0;
  let t = Math.imul(h ^ (h >>> 15), 1 | h);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Which verdicts a cell holds: who decided them, in which setup, which way */
const inCell = (cell, run, s) =>
  run.config === cell.config &&
  s.verdict === cell.verdict &&
  (cell.by === 'code' ? byCode(s) : !byCode(s));

/**
 * The share of a cell's verdicts that, turned the other way, stops the
 * comparison winning at its level and bar: the mean difference and lower end
 * over `draws` draws of which verdicts turn, each statement's draw the same at
 * every rate, so a higher rate only turns more. 0 when it doesn't win as it
 * is, 1 when turning them all doesn't stop it
 */
export const tippingRate = (
  runs,
  {
    measure,
    config,
    baseline,
    level,
    minDiff,
    cell,
    draws = 10,
    samples = 2000,
  },
) => {
  // Only the two setups compared; each statement's number drawn once
  const two = runs.filter(r => r.config === config || r.config === baseline);
  const numbers = Array.from({ length: draws }, (_, d) =>
    two.map(run =>
      (run.judge?.statements ?? []).map(s =>
        inCell(cell, run, s) ? uniform(d, run.id, s.id) : 2,
      ),
    ),
  );
  const wins = rate => {
    let diff = 0;
    let low = 0;
    for (let d = 0; d < draws; d++) {
      const set = two.map((run, r) => {
        if (!numbers[d][r].some(u => u < rate)) return run;
        return withVerdicts(run, (s, i) =>
          numbers[d][r][i] < rate
            ? s.verdict === 'pass'
              ? 'fail'
              : 'pass'
            : s.verdict,
        );
      });
      const a = against(set, measure, { config, baseline, level, samples });
      if (!a) return false;
      diff += a.diff / draws;
      low += a.low / draws;
    }
    return low > 0 && diff >= minDiff;
  };
  if (!wins(0)) return 0;
  if (wins(1)) return 1;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 10; i++) {
    const mid = (low + high) / 2;
    if (wins(mid)) low = mid;
    else high = mid;
  }
  return high;
};

const pc = n => `${(100 * n).toFixed(1)}%`;

/**
 * Code's verdicts: of the two cells whose wrong verdicts could make the lead
 * (code's passes in `config`, code's fails in `baseline`), the one that tips
 * at the lower rate; it stands when the upper bound on code's wrong rate
 * there, by the owner's answers (`[{ run, id, pass }]`), stays below that rate.
 * Null answers: the round isn't done
 */
export const codeCheck = (runs, answers, comparison) => {
  if (!answers) return { stands: false, why: 'the code round is not done' };
  const verdictOf = new Map();
  for (const run of runs)
    for (const s of run.judge?.statements ?? [])
      if (byCode(s)) verdictOf.set(`${run.id}|${s.id}`, s.verdict);
  const cells = [
    { by: 'code', config: comparison.config, verdict: 'pass' },
    { by: 'code', config: comparison.baseline, verdict: 'fail' },
  ].map(cell => {
    const picks = answers.filter(
      a =>
        a.run.split('/')[0] === cell.config &&
        verdictOf.get(`${a.run}|${a.id}`) === cell.verdict,
    );
    const wrong = picks.filter(
      a => (cell.verdict === 'pass') !== a.pass,
    ).length;
    return {
      ...cell,
      rate: tippingRate(runs, { ...comparison, cell }),
      wrong,
      n: picks.length,
      bound: upper(wrong, picks.length),
    };
  });
  const cell = cells[0].rate <= cells[1].rate ? cells[0] : cells[1];
  const stands = cell.n > 0 && cell.bound < cell.rate;
  const where = `code's ${cell.verdict === 'pass' ? 'passes' : 'fails'} in \`${cell.config}\``;
  return {
    stands,
    cell,
    cells,
    why: stands
      ? null
      : cell.n === 0
        ? `no answers on ${where}, which tips at ${pc(cell.rate)}`
        : `${cell.wrong} of ${cell.n} wrong on ${where}, at most ${pc(cell.bound)}, not below the ${pc(cell.rate)} that tips it`,
  };
};

/**
 * Code's verdicts read a second time (ladder): every code verdict in the two
 * cells is read by the second reader, the owner settles where they differ
 * (`settled`, `[{ run, id, pass }]`), and a verdict the second reading agreed
 * with counts as right. It stands when in each cell the upper bound on
 * code's wrong rate, over all its verdicts, stays below the cell's tipping
 * rate. `read` holds `run|id` of every statement read a second time; a
 * code verdict of a cell outside it leaves the check unfinished. Null: not done
 */
export const secondCodeCheck = (runs, answers, comparison) => {
  if (!answers)
    return { stands: false, why: 'the second reading is not settled' };
  const settled = new Map(
    answers.settled.map(a => [`${a.run}|${a.id}`, a.pass]),
  );
  const cells = [
    { by: 'code', config: comparison.config, verdict: 'pass' },
    { by: 'code', config: comparison.baseline, verdict: 'fail' },
  ].map(cell => {
    let n = 0;
    let wrong = 0;
    let unread = 0;
    for (const run of runs)
      for (const s of run.judge?.statements ?? [])
        if (inCell(cell, run, s)) {
          const key = `${run.id}|${s.id}`;
          if (!answers.read.has(key)) {
            unread++;
            continue;
          }
          n++;
          if (settled.has(key) && settled.get(key) !== (s.verdict === 'pass'))
            wrong++;
        }
    return {
      ...cell,
      rate: tippingRate(runs, { ...comparison, cell }),
      wrong,
      n,
      unread,
      bound: upper(wrong, n),
    };
  });
  const missed = cells.reduce((sum, c) => sum + c.unread, 0);
  if (missed)
    return {
      stands: false,
      cells,
      why: `the second reading missed ${missed} of code's verdicts`,
    };
  // Every verdict is read, so each cell must stand, not only the first to tip
  const cell = cells.find(c => !(c.n > 0 && c.bound < c.rate));
  if (!cell) return { stands: true, cells, why: null };
  const where = `code's ${cell.verdict === 'pass' ? 'passes' : 'fails'} in \`${cell.config}\``;
  return {
    stands: false,
    cell,
    cells,
    why:
      cell.n === 0
        ? `no verdicts on ${where}`
        : `${cell.wrong} of ${cell.n} wrong on ${where}, at most ${pc(cell.bound)}, not below the ${pc(cell.rate)} that tips it`,
  };
};

/**
 * The judge: how much more often it passes wrongly in `config` than in
 * `baseline`, by the owner's settle answers where the second reading
 * disagreed (`[{ run, id, pass }]`; every judge pass is read twice, so a pass
 * not settled against it counts as right). It stands when the upper bound on
 * that excess stays below the share of the judge's passes in `config` that,
 * turned, would stop the comparison winning. Null answers: not done
 */
export const judgeCheck = (runs, answers, comparison, read) => {
  if (!answers)
    return { stands: false, why: 'the second reading is not settled' };
  // Ladder's: every judge pass of the two setups must have been read again
  if (read) {
    const missed = runs
      .filter(
        run =>
          run.config === comparison.config ||
          run.config === comparison.baseline,
      )
      .flatMap(run =>
        (run.judge?.statements ?? []).filter(
          s =>
            !byCode(s) &&
            s.verdict === 'pass' &&
            !read.has(`${run.id}|${s.id}`),
        ),
      ).length;
    if (missed)
      return {
        stands: false,
        why: `the second reading missed ${missed} of the judge's passes`,
      };
  }
  const settledFail = new Set(
    answers.filter(a => a.pass === false).map(a => `${a.run}|${a.id}`),
  );
  const count = config => {
    let passes = 0;
    let wrong = 0;
    for (const run of runs)
      if (run.config === config)
        for (const s of run.judge?.statements ?? [])
          if (!byCode(s) && s.verdict === 'pass') {
            passes++;
            if (settledFail.has(`${run.id}|${s.id}`)) wrong++;
          }
    return { passes, wrong };
  };
  const mine = count(comparison.config);
  const base = count(comparison.baseline);
  const excess =
    upper(mine.wrong, mine.passes) - lower(base.wrong, base.passes);
  const rate = tippingRate(runs, {
    ...comparison,
    cell: { by: 'judge', config: comparison.config, verdict: 'pass' },
  });
  const stands = excess < rate;
  return {
    stands,
    mine,
    base,
    excess,
    rate,
    why: stands
      ? null
      : `the judge's wrong passes in \`${comparison.config}\` exceed \`${comparison.baseline}\`'s by at most ${pc(excess)}, not below the ${pc(rate)} that tips it`,
  };
};
