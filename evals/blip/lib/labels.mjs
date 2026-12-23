// Hand labels for the judge's agreement check (eval-judge's first criterion):
// which run of each task to label, the template the user fills in, and the
// comparison with what the judge said. Pure but for `readAgreement`, the CLI
// is `evals/blip/labels.mjs`.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The JSON files of a folder, by name; none when it doesn't exist */
export const readJsonFiles = dir =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter(name => name.endsWith('.json'))
        .sort()
        .map(name => JSON.parse(readFileSync(join(dir, name), 'utf8')))
    : [];

/**
 * The run to label for a task: of its runs (both configurations, every
 * repetition) sorted by the size of the diff of `src/`, the third smallest.
 * Not the smallest (barely any code to read) and not the outlier (one `pause`
 * run of `eval-tasks` was twice the others); with two configurations and six
 * tasks it landed on three runs of each. Ties go to the run's id.
 */
export const pickRun = sizes => {
  const sorted = [...sizes].sort(
    (a, b) => a.chars - b.chars || (a.id < b.id ? -1 : 1),
  );
  return sorted[Math.min(2, sorted.length - 1)]?.id ?? null;
};

/** What a person opens to answer a statement */
const whereToLook = (statement, { task, files, urls }) =>
  statement.from === 'screenshot'
    ? {
        screenshot: statement.screenshot,
        url: urls.find(u => u.id === statement.screenshot.split('@')[0])?.url,
      }
    : {
        diff: `node evals/blip/labels.mjs show ${task}`,
        files,
      };

/** The template a person fills in for one task: `pass` is theirs to set */
export const labelTemplate = ({ rubric, label, run, runDir, files, keep }) => ({
  task: rubric.task,
  label,
  run,
  runFolder: runDir,
  how: 'Set each `pass` to true or false: does the claim hold for this run? Answer from what `look` names (the diff of src/ that `show` prints, or the screenshot) and nothing else. A screenshot is `<name>.png` in ~/.cache/blip-eval/<label>/.screenshots/<run>/, written by a collect that renders (or open the URL on the built app of the run). Do not open the `judge/` folder beside this file before you are done.',
  // A statement code decides (`check`) needs no hand label, but for `keep`:
  // a check can hand a run to the judge
  statements: rubric.statements
    .filter(statement => !statement.check || statement.id === keep)
    .map(statement => ({
      id: statement.id,
      text: statement.text,
      ...(statement.note ? { note: statement.note } : {}),
      from: statement.from,
      look: whereToLook(statement, {
        task: rubric.task,
        files,
        urls: rubric.urls,
      }),
      pass: null,
    })),
});

/**
 * Agreement of the judge with the labels. Only statements the person
 * answered (`pass` true or false) and the judge answered (pass or fail) are
 * compared; the others are counted apart. `stampOf(task)` is today's judge
 * (`judgeStamp`), required, so no caller counts another judge's answers
 */
export const compareLabels = (labelFiles, judgeFiles, stampOf) => {
  if (typeof stampOf !== 'function')
    throw new TypeError("compareLabels needs stampOf, today's judge");
  const rows = [];
  const unlabelled = [];
  const unjudged = [];
  for (const labels of labelFiles) {
    // Only answers about the labelled run: a re-pick leaves the old ones behind
    const judge = judgeFiles.find(
      j => j.task === labels.task && j.run === labels.run,
    );
    // Only answers from today's judge (`judgeStamp`): another's agreement says nothing about it
    const stale = judge && judge.stamp !== stampOf(labels.task);
    for (const statement of labels.statements) {
      const key = `${labels.task}/${statement.id}`;
      // Decided by code, not by the judge: a hand label of it checks nothing of the judge's
      if (
        judge?.statements.find(s => s.id === statement.id)?.decidedBy === 'code'
      )
        continue;
      if (typeof statement.pass !== 'boolean') {
        unlabelled.push(key);
        continue;
      }
      if (stale) {
        unjudged.push(`${key} (judged by another judge: judge again)`);
        continue;
      }
      const answer = judge?.statements.find(s => s.id === statement.id);
      if (!answer || (answer.verdict !== 'pass' && answer.verdict !== 'fail')) {
        unjudged.push(
          `${key} (${answer ? answer.verdict : 'no judge answer'})`,
        );
        continue;
      }
      rows.push({
        key,
        run: labels.run,
        mine: statement.pass,
        judge: answer.verdict === 'pass',
        evidence: answer.evidence,
        agree: statement.pass === (answer.verdict === 'pass'),
      });
    }
  }
  const agreed = rows.filter(row => row.agree).length;
  return {
    compared: rows.length,
    agreed,
    share: rows.length ? agreed / rows.length : null,
    // "nine in ten": 90% of the statements that were compared
    // every statement labelled and judged, so a handful can't stand for all
    meetsCriterion:
      rows.length > 0 &&
      unlabelled.length === 0 &&
      unjudged.length === 0 &&
      agreed / rows.length >= 0.9,
    disagreements: rows.filter(row => !row.agree),
    unlabelled,
    unjudged,
  };
};

/**
 * A label's hand labels (`labels/<label>/`) against the judge's answers
 * on them (`labels/<label>/judge/`): what `labels.mjs compare` prints and
 * the decision rule reads
 */
export const readAgreement = (dir, stampOf) =>
  compareLabels(readJsonFiles(dir), readJsonFiles(join(dir, 'judge')), stampOf);

const hash = text => createHash('sha256').update(text).digest('hex');

/**
 * The runs where the judge passed a statement it passes in at least
 * `minPass` of the runs it answered (`failsByStatement`), never the
 * hand-labelled run of its task (`labelled`: `{ [task]: runId }`). Each
 * with `order`, a hash of the statement's key and the run's id: picking by
 * it gives the same picks from the same results, and a new statement or run
 * leaves the others' alone. `[{ key, id, run, config, order }]`
 */
const highPasses = (runs, fails, { labelled = {}, minPass = 0.9 }) =>
  fails
    .filter(
      ({ judged, failed }) =>
        judged > 0 && (judged - failed) / judged >= minPass,
    )
    .flatMap(({ key }) => {
      const [task, id] = key.split('/');
      return runs
        .filter(
          run =>
            run.task === task &&
            run.id !== labelled[task] &&
            run.judge?.statements?.some(
              s => s.key === key && s.verdict === 'pass',
            ),
        )
        .map(run => ({
          key,
          id,
          run: run.id,
          config: run.config,
          order: hash(`${key}|${run.id}`),
        }));
    })
    .sort((a, b) => (a.order < b.order ? -1 : 1));

/**
 * The judge's verdicts, pass and fail alike, on statements where its runs
 * split: passed in more than `low` and fewer than `high` of the runs it
 * answered. These are the statements that can tell one configuration from
 * another, and where a wrong fail counts as much as a wrong pass. Never the
 * hand-labelled run of its task. Ordered by `order` like `highPasses`
 */
const splitVerdicts = (runs, fails, { labelled = {}, low = 0.1, high = 0.9 }) =>
  fails
    .filter(({ judged, failed }) => {
      if (judged === 0) return false;
      const rate = (judged - failed) / judged;
      return rate > low && rate < high;
    })
    .flatMap(({ key }) => {
      const [task, id] = key.split('/');
      return runs
        .filter(
          run =>
            run.task === task &&
            run.id !== labelled[task] &&
            run.judge?.statements?.some(
              s =>
                s.key === key && (s.verdict === 'pass' || s.verdict === 'fail'),
            ),
        )
        .map(run => ({
          key,
          id,
          run: run.id,
          order: hash(`split|${key}|${run.id}`),
        }));
    })
    .sort((a, b) => (a.order < b.order ? -1 : 1));

const byKeyAndRun = (a, b) =>
  `${a.key}|${a.run}`.localeCompare(`${b.key}|${b.run}`);

/**
 * What the skeptic asks about: each statement of `highPasses`, on one run
 * per configuration. Returns `[{ key, id, run }]`, by key and run
 */
export const pickDoubts = (runs, fails, options = {}) => {
  const first = new Map();
  for (const p of highPasses(runs, fails, options))
    if (!first.has(`${p.key}|${p.config}`))
      first.set(`${p.key}|${p.config}`, { key: p.key, id: p.id, run: p.run });
  return [...first.values()].sort(byKeyAndRun);
};

/**
 * Random spots: the first `count` passes of `highPasses` by their hash that
 * no random spot in `spots` (the spot files written) has, so each round
 * picks the next ones. Every pass is as likely as every other, so a
 * statement with more passing runs is picked more often: their share of
 * wrong passes is the share of the judge's passes that are wrong, including
 * where it and the skeptic, the same model, don't know the kit alike
 */
export const pickRandomSpots = (
  runs,
  fails,
  { count = 6, spots = [], ...options } = {},
) => {
  const taken = new Set(
    spots
      .filter(f => f.random)
      .map(f => `${f.task}/${f.statements[0].id}|${f.run}`),
  );
  return highPasses(runs, fails, options)
    .filter(p => !taken.has(`${p.key}|${p.run}`))
    .slice(0, count)
    .map(({ key, id, run }) => ({ key, id, run }))
    .sort(byKeyAndRun);
};

/**
 * Split spots: the first `count` verdicts of `splitVerdicts` by their hash
 * that no split spot in `spots` has. Passes and fails alike, so it finds
 * wrong fails too, which the random spots, all passes, can't
 */
export const pickSplitSpots = (
  runs,
  fails,
  { count = 6, spots = [], ...options } = {},
) => {
  const taken = new Set(
    spots
      .filter(f => f.split)
      .map(f => `${f.task}/${f.statements[0].id}|${f.run}`),
  );
  return splitVerdicts(runs, fails, options)
    .filter(p => !taken.has(`${p.key}|${p.run}`))
    .slice(0, count)
    .map(({ key, id, run }) => ({ key, id, run }))
    .sort(byKeyAndRun);
};

/**
 * A round of its own (the sweep's second judge check, `labels.mjs round`):
 * per configuration in `configs`, `quota` passes of each kind (`kit`,
 * `feature`), and every fail in `failsIn`. Only what the judge decided in
 * the results (not `decidedBy: 'code'`; a rubric's `check` can hand a run to
 * the judge), never the hand-labelled
 * run of a task (`labelled`) nor a statement and run in `taken` (`key|run`,
 * the spots already written). Passes by a hash of `round|key|run`, at most
 * one per run, and per configuration and kind one per task until every task
 * has one. `[{ key, id, run, config, kind, verdict }]`, by key and run
 */
export const pickRound = (
  runs,
  {
    labelled = {},
    taken = new Set(),
    quota = { kit: 10, feature: 5 },
    configs = ['full', 'no-cli'],
    failsIn = 'no-cli',
  },
) => {
  const verdicts = runs.flatMap(run =>
    run.id === labelled[run.task]
      ? []
      : (run.judge?.statements ?? [])
          .filter(
            s =>
              s.decidedBy !== 'code' &&
              (s.verdict === 'pass' || s.verdict === 'fail') &&
              !taken.has(`${s.key}|${run.id}`),
          )
          .map(s => ({
            key: s.key,
            id: s.id,
            run: run.id,
            task: run.task,
            config: run.config,
            kind: s.kind,
            verdict: s.verdict,
            order: hash(`round|${s.key}|${run.id}`),
          })),
  );
  const fails = verdicts.filter(
    v => v.verdict === 'fail' && v.config === failsIn,
  );
  const usedRuns = new Set(fails.map(v => v.run));
  const passes = [];
  for (const config of configs)
    for (const [kind, count] of Object.entries(quota)) {
      const pool = verdicts
        .filter(
          v => v.verdict === 'pass' && v.config === config && v.kind === kind,
        )
        .sort((a, b) => (a.order < b.order ? -1 : 1));
      const tasks = new Set();
      const allTasks = new Set(pool.map(v => v.task));
      let picked = 0;
      while (picked < count) {
        const next = pool.find(
          v =>
            !usedRuns.has(v.run) &&
            (tasks.size >= allTasks.size || !tasks.has(v.task)),
        );
        if (!next) break;
        if (tasks.size >= allTasks.size) tasks.clear();
        tasks.add(next.task);
        usedRuns.add(next.run);
        passes.push(next);
        picked++;
      }
    }
  return [...passes, ...fails]
    .map(({ key, id, run, config, kind, verdict }) => ({
      key,
      id,
      run,
      config,
      kind,
      verdict,
    }))
    .sort(byKeyAndRun);
};

/**
 * A spot label's name, `<task>.<statement>.<hash>`: a hash of the run, and
 * of the kind for a random spot, so a random spot of a pass the skeptic
 * doubted is a file of its own, labelled cold. Neither the run's id nor a
 * count, whose order would follow the configurations
 */
/**
 * A round of code's verdicts (`labels.mjs round --code`): the statements
 * code decided (`decidedBy: 'code'`), a quota per configuration and verdict,
 * each cell spread over the tasks and, while it can be, one per run. The
 * cells that could make the lead (no-cli fails, full passes) and their
 * mirrors, so that a page's look doesn't tell its verdict. Same picks from
 * the same results (by a hash), never the hand-labelled run of a task nor
 * anything in `taken` (`<key>|<run>`)
 */
// Most where code could make the lead: about 10% wrong passes in full take
// kit share's lower end to 0, while half its no-cli fails wrong leave it above
// (results/2026-12-19-code-check/tipping.mjs); no-cli's passes to compare with
export const CODE_QUOTA = {
  'full pass': 35,
  'no-cli pass': 20,
  'no-cli fail': 15,
  'full fail': 10,
};
// A later round's own quota, by its folder; set before it is picked. code-check-2
// closes the first round's gap: its bound on wrong passes in `full` (at most 12.9%
// on 35) against the about 10% that tips the lead, so 30 more of those, the
// other cells there only so a page doesn't tell its verdict
export const CODE_QUOTAS = {
  'code-check-2': {
    'full pass': 30,
    'no-cli pass': 6,
    'no-cli fail': 5,
    'full fail': 4,
  },
};
// Four-arm's code round, both labels (set 2026-12-22, before any round was
// picked and before anything was looked at): for each comparison the check
// reads code's passes in `full` or its fails in the setup compared, whichever
// tips lower (`lib/bounds.mjs`), so every one of those cells gets answers; the
// other cells are there only so that a page's look doesn't tell its verdict
export const FOUR_ARM_CODE_QUOTA = {
  'full pass': 40,
  'no-cli fail': 15,
  'docs-line fail': 15,
  'no-cli-review fail': 15,
  'no-cli pass': 5,
  'docs-line pass': 4,
  'no-cli-review pass': 3,
  'full fail': 3,
};

// `seed` (the label, for four-arm's two) keeps two labels' rounds from picking
// the same statements on the same run ids; without one the hash is as before
const verdictsOf = (runs, { labelled, taken, salt, seed, decided }) =>
  runs.flatMap(run =>
    run.id === labelled[run.task]
      ? []
      : (run.judge?.statements ?? [])
          .filter(
            s =>
              decided(s) &&
              (s.verdict === 'pass' || s.verdict === 'fail') &&
              !taken.has(`${s.key}|${run.id}`),
          )
          .map(s => ({
            key: s.key,
            id: s.id,
            run: run.id,
            task: run.task,
            config: run.config,
            kind: s.kind,
            verdict: s.verdict,
            order: hash(`${salt}|${seed ? `${seed}|` : ''}${s.key}|${run.id}`),
          })),
  );

// Each cell's picks by the hash, spread over the tasks and, while it can be,
// one per run across all cells
const pickCells = (verdicts, cells) => {
  const usedRuns = new Set();
  const picks = [];
  for (const [inCell, count] of cells) {
    const pool = verdicts
      .filter(inCell)
      .sort((a, b) => (a.order < b.order ? -1 : 1));
    const allTasks = new Set(pool.map(v => v.task));
    const tasks = new Set();
    const chosen = new Set();
    while (chosen.size < Math.min(count, pool.length)) {
      if (tasks.size >= allTasks.size) tasks.clear();
      const open = pool.filter(v => !chosen.has(v) && !tasks.has(v.task));
      const next =
        open.find(v => !usedRuns.has(v.run)) ??
        open[0] ??
        pool.find(v => !chosen.has(v));
      chosen.add(next);
      tasks.add(next.task);
      usedRuns.add(next.run);
    }
    picks.push(...chosen);
  }
  return picks
    .map(({ key, id, run, config, kind, verdict }) => ({
      key,
      id,
      run,
      config,
      kind,
      verdict,
    }))
    .sort(byKeyAndRun);
};

export const pickCodeRound = (
  runs,
  { labelled = {}, taken = new Set(), quota = CODE_QUOTA, seed } = {},
) =>
  pickCells(
    verdictsOf(runs, {
      labelled,
      taken,
      salt: 'code',
      seed,
      decided: s => s.decidedBy === 'code',
    }),
    Object.entries(quota).map(([cell, count]) => {
      const [config, verdict] = cell.split(' ');
      return [v => v.config === config && v.verdict === verdict, count];
    }),
  );

/**
 * Four-arm's cold round (`labels.mjs round --cold`): `perConfig` statements
 * of each configuration, whoever decided them and whatever the verdict, by a
 * hash of `cold|key|run`, spread over the tasks and one per run while it can
 * be. Answered before either check, so agreement is measured on statements
 * not picked for a cell or a disagreement. Never the hand-labelled run of a
 * task nor anything in `taken`
 */
export const pickColdRound = (
  runs,
  {
    labelled = {},
    taken = new Set(),
    perConfig = 10,
    seed,
    kitOnly = false,
  } = {},
) =>
  pickCells(
    verdictsOf(runs, {
      labelled,
      taken,
      salt: 'cold',
      seed,
      decided: s => !kitOnly || s.kind === 'kit',
    }),
    [...new Set(runs.map(run => run.config))]
      .sort()
      .map(config => [v => v.config === config, perConfig]),
  );

/**
 * A served name for a file of one of several labels (`labels.mjs serve
 * --mix`): a hash of the label and the file's own name first, then its task
 * and statement. The page sorts by name, so the hash spreads them: the same
 * statement in two labels doesn't sit side by side, and neither name tells
 * which label it is
 */
export const mixName = (label, name) =>
  `${hash(`mix|${label}|${name}`).slice(0, 6)}.${name.split('.').slice(0, 2).join('.')}`;

export const spotName = (
  key,
  runId,
  { random = false, split = false, round = false } = {},
) =>
  `${key.replace('/', '.')}.${hash(round ? `round|${runId}` : split ? `split|${runId}` : random ? `random|${runId}` : runId).slice(0, 6)}`;

/**
 * A spot label: one statement on one run that the judge passed, for a
 * person to answer like a hand label. With `doubt`, the skeptic's; without
 * one, a random spot (`random: true`). `name` is its file's (`spotName`)
 */
export const spotTemplate = ({
  name,
  statementId,
  doubt,
  split = false,
  round = false,
  code = false,
  ...rest
}) => {
  const template = labelTemplate(round ? { ...rest, keep: statementId } : rest);
  const statement = template.statements.find(s => s.id === statementId);
  if (round)
    return {
      name,
      round: true,
      ...(code ? { code: true } : {}),
      ...template,
      statements: [statement],
    };
  if (split) return { name, split: true, ...template, statements: [statement] };
  if (!doubt)
    return { name, random: true, ...template, statements: [statement] };
  return {
    name,
    ...template,
    how: `${template.how} \`doubt\` is what a second, sceptical reading of the judge claimed; check it, don't take it.`,
    statements: [{ ...statement, doubt }],
  };
};

/** What the judge says on a spot's statement in `runs`, or null without a pass or a fail */
const judgedSpot = (spot, runs) => {
  const key = `${spot.task}/${spot.statements[0].id}`;
  const answer = runs
    .find(run => run.id === spot.run)
    ?.judge?.statements?.find(s => s.key === key);
  return answer?.verdict === 'pass' || answer?.verdict === 'fail'
    ? answer
    : null;
};

/** The answers that match the judge's mixed into a second look, at the least */
const MIXED = 5;

/**
 * The second look (`labels.mjs recheck`): the names of the random and split
 * spots to answer again. Each whose first answer differs from the judge's, and
 * as many that match it (`MIXED` at the least, by a hash), so that the list
 * doesn't say where they differ and a right answer can be lost as well as a
 * wrong one mended. Those in `recheckFiles` are not named again, so nothing is
 * left once it has been written
 */
export const pickRechecks = (spotFiles, runs, recheckFiles = []) => {
  const differ = [];
  const match = [];
  for (const spot of spotFiles) {
    const answer = judgedSpot(spot, runs);
    const { pass } = spot.statements[0];
    if (
      !(spot.random || spot.split || spot.round) ||
      !answer ||
      typeof pass !== 'boolean'
    )
      continue;
    (pass === (answer.verdict === 'pass') ? match : differ).push(spot.name);
  }
  if (!differ.length) return [];
  const again = new Set(
    recheckFiles.filter(f => f.recheck === true).map(f => f.name),
  );
  const mixed = match.filter(name => again.has(name)).length;
  const order = name => hash(`recheck|${name}`);
  return [
    ...differ.filter(name => !again.has(name)),
    ...match
      .filter(name => !again.has(name))
      .sort((a, b) => (order(a) < order(b) ? -1 : 1))
      .slice(0, Math.max(0, Math.max(MIXED, differ.length) - mixed)),
  ].sort();
};

/** A spot to answer again: the same question, without the first answer */
export const recheckTemplate = spot => ({
  ...spot,
  recheck: true,
  statements: spot.statements.map(s => ({ ...s, pass: null })),
});

/**
 * Spot labels against what the judge says about the same run and statement
 * in `runs` (the label's latest results), the skeptic's doubts and the
 * random spots apart. Both apart from `compareLabels`: the doubts are
 * picked where the judge may be wrong, so only the random ones are a sample
 * of its passes. A second look's answer (`recheckFiles`) counts in place of the
 * first, whichever way it went; `first` is how many first answers agreed, and
 * `recheck` how many are still to be looked at again
 */
export const compareSpots = (spotFiles, runs, recheckFiles = []) => {
  const tally = () => ({ compared: 0, agreed: 0, first: 0, wrong: [] });
  const again = new Map(
    recheckFiles
      .filter(f => f.recheck === true)
      .map(f => [f.name, f.statements[0].pass]),
  );
  const out = {
    doubted: tally(),
    random: tally(),
    split: tally(),
    round: tally(),
    // A round's spots by configuration and the judge's verdict (`full pass`)
    groups: {},
    unlabelled: [],
    unjudged: [],
    recheck:
      pickRechecks(spotFiles, runs, recheckFiles).length +
      [...again.values()].filter(pass => typeof pass !== 'boolean').length,
  };
  for (const spot of spotFiles) {
    const [statement] = spot.statements;
    const key = `${spot.task}/${statement.id}`;
    if (typeof statement.pass !== 'boolean') {
      out.unlabelled.push(spot.name);
      continue;
    }
    const answer = judgedSpot(spot, runs);
    if (!answer) {
      out.unjudged.push(spot.name);
      continue;
    }
    const judge = answer.verdict === 'pass';
    const kind =
      out[
        spot.round
          ? 'round'
          : spot.split
            ? 'split'
            : spot.random
              ? 'random'
              : 'doubted'
      ];
    const mine = again.get(spot.name) ?? statement.pass;
    const group = spot.round
      ? (out.groups[`${spot.run.split('/')[0]} ${answer.verdict}`] ??= tally())
      : null;
    for (const t of [kind, group].filter(Boolean)) {
      t.compared++;
      if (statement.pass === judge) t.first++;
      if (mine === judge) t.agreed++;
    }
    if (mine !== judge) {
      const wrong = {
        key,
        name: spot.name,
        mine,
        judge,
        evidence: answer.evidence,
        doubt: statement.doubt,
      };
      kind.wrong.push(wrong);
      group?.wrong.push(wrong);
    }
  }
  return out;
};

/**
 * How often the judge's passes could still be wrong, `wrong` of `n` random
 * spots found wrong: the one-sided 95% upper bound (exact,
 * Clopper-Pearson). 0 of 6 is still up to 39%, 0 of 60 up to 5%: a clean
 * round proves little, the count across rounds is what counts
 */
export const wrongRateBound = (wrong, n) => {
  if (wrong >= n) return 1;
  // P(at most `wrong` of `n` | rate p), falling as p grows. `(1 - p) ** n`
  // underflows past n of about 1000 at a high rate: far more spots than
  // anyone labels
  const atMost = p => {
    let term = (1 - p) ** n;
    let sum = term;
    for (let i = 0; i < wrong; i++) {
      term *= ((n - i) / (i + 1)) * (p / (1 - p));
      sum += term;
    }
    return sum;
  };
  let low = 0;
  let high = 1;
  for (let step = 0; step < 60; step++) {
    const mid = (low + high) / 2;
    if (atMost(mid) > 0.05) low = mid;
    else high = mid;
  }
  return high;
};

/**
 * `wrongRateBound` as the percent `compare` shows: rounded up, one decimal
 * below 10%, never a 0% that reads as proof
 */
export const wrongRatePercent = (wrong, n) => {
  const most = 100 * wrongRateBound(wrong, n);
  return most < 10 ? Math.ceil(most * 10) / 10 : Math.ceil(most);
};

// The second reading (`labels.mjs second`): a second model reads what the
// judge answered on a few runs, and a person settles only where they differ

/** A run's file name in `second/`: `cli/talk-2` → `cli-talk-2` */
const runPart = runId => runId.replace(/\//g, '-');

/**
 * A settle label's name: one statement on one run, the run by a hash, since
 * the page shows the name and the run's would tell the setup
 */
export const settleName = (key, runId) =>
  `${key.replace('/', '.')}.${hash(`settle|${runId}`).slice(0, 6)}`;

/** The file a run's second reading is kept in */
export const secondFileName = runId => `${runPart(runId)}.json`;

/**
 * The runs a second reading reads: per task and configuration, the one
 * `pickRun` picks of `runs` (`[{ id, task, config, chars }]`)
 */
export const pickSecondRuns = runs => {
  const groups = new Map();
  for (const run of runs) {
    const key = `${run.task}|${run.config}`;
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }
  return [...groups.keys()].sort().map(key => pickRun(groups.get(key)));
};

/**
 * A settle label: one statement on one run where the judge and the second
 * reading disagree, for a person to answer like a hand label. `readings`
 * are both answers, shuffled by the name's hash: which one is the judge's
 * is not shown
 */
export const settleTemplate = ({ name, statementId, readings, ...rest }) => {
  // Both readings answered it, so it is the judge's even with a `check`
  const template = labelTemplate({ ...rest, keep: statementId });
  const statement = template.statements.find(s => s.id === statementId);
  const order =
    Number.parseInt(hash(name).slice(0, 2), 16) % 2
      ? readings
      : [...readings].reverse();
  return {
    name,
    settle: true,
    ...template,
    how: `${template.how} Two readings disagree on this claim; \`readings\` are what each said, in no order. Check them, don't take either.`,
    statements: [{ ...statement, readings: order }],
  };
};

/**
 * The judge checked by a second reading: of the statements both answered,
 * how many the judge got right. Where both agree the judge counts as right;
 * where they differ, the person's settle label decides. `share` is the
 * judge's right answers of all compared; unsettled disagreements and
 * answers of another judge (`judgeStamp` against `stampOf(task)`) are
 * listed apart and leave the check unfinished. The same fields as
 * `compareLabels`, so the rule reads either
 */
export const compareSecond = (secondFiles, settleFiles, stampOf) => {
  if (typeof stampOf !== 'function')
    throw new Error('compareSecond needs stampOf: today’s judge of each task');
  let compared = 0;
  let readingsAgreed = 0;
  const judgeRight = [];
  const secondRight = [];
  const unlabelled = [];
  const unjudged = [];
  for (const file of secondFiles) {
    const stale = file.judgeStamp !== stampOf(file.task);
    for (const s of file.statements) {
      const key = `${file.task}/${s.id}`;
      if (stale) {
        unjudged.push(`${key} (${file.run}: judged by another judge)`);
        continue;
      }
      const judge = s.judge?.verdict;
      const second = s.second?.verdict;
      if (
        !['pass', 'fail'].includes(judge) ||
        !['pass', 'fail'].includes(second)
      ) {
        unjudged.push(
          `${key} (${file.run}: judge ${judge ?? 'none'}, second ${second ?? 'none'})`,
        );
        continue;
      }
      compared++;
      if (judge === second) {
        readingsAgreed++;
        continue;
      }
      // By what it is about, not by its name: names before 2026-12-19 held
      // the run, so the page told the setup
      const answer = settleFiles.find(
        f =>
          f.task === file.task &&
          f.run === file.run &&
          f.statements?.[0]?.id === s.id,
      );
      const name = answer?.name ?? settleName(key, file.run);
      const settled = answer?.statements?.[0]?.pass;
      if (typeof settled !== 'boolean') {
        unlabelled.push(name);
        continue;
      }
      const entry = {
        key,
        run: file.run,
        name,
        mine: settled,
        judge: judge === 'pass',
        evidence: s.judge.evidence,
        second: s.second.evidence,
      };
      (settled === (judge === 'pass') ? judgeRight : secondRight).push(entry);
    }
  }
  const agreed = readingsAgreed + judgeRight.length;
  const share = compared ? agreed / compared : null;
  return {
    by: 'second reading',
    compared,
    agreed,
    readingsAgreed,
    judgeRight,
    // The judge's mistakes the person found
    disagreements: secondRight,
    share,
    unlabelled,
    unjudged,
    meetsCriterion:
      share !== null && share >= 0.9 && !unlabelled.length && !unjudged.length,
  };
};

export const readSecondAgreement = (
  dir,
  stampOf,
  { second = 'second', settle = 'settle' } = {},
) =>
  compareSecond(
    readJsonFiles(join(dir, second)),
    readJsonFiles(join(dir, settle)),
    stampOf,
  );

/**
 * The statements a second reading asks: those of `ids`, without their
 * `check`. With it, `judgeRun` hands a statement back to code, which would
 * only repeat its own verdict
 */
export const secondStatements = (statements, ids) =>
  statements.filter(s => ids.has(s.id)).map(({ check, ...s }) => s);

/** The second reading's answers that code gave (`run statement`): none may */
export const codeAnswered = judged =>
  Object.entries(judged).flatMap(([run, j]) =>
    j.statements.filter(s => s.decidedBy === 'code').map(s => `${run} ${s.id}`),
  );

/**
 * The ids where the second reading's verdict and the results' differ, both a
 * pass or a fail: each is settled by hand
 */
export const secondDisagreements = (answered, second) =>
  second
    .filter(s => {
      const first = answered.find(a => a.id === s.id)?.verdict;
      const verdicts = [first, s.verdict];
      return (
        verdicts.every(v => v === 'pass' || v === 'fail') &&
        verdicts[0] !== verdicts[1]
      );
    })
    .map(s => s.id);
