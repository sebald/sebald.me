// The decision rules, each committed before its label runs: `eval-power`'s
// (docs/blip-harness/tasks/eval-power.md) and `eval-design`'s
// (docs/blip-harness/tasks/eval-design.md). `summary.md` reads a rule for its
// own label only, so what decides can't be picked once the numbers are in.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { isResult, MEASURES, timedOut } from './aggregate.mjs';
import { codeCheck, judgeCheck, withVerdicts } from './bounds.mjs';
import { against, BASELINE, contrast } from './compare.mjs';
import { unlogged } from './scoring.mjs';

export const RULE = {
  /** The one label the rule is read on */
  label: 'eval-power',
  /**
   * The one measure that decides; every other one is for reading. `doneRight`
   * as it was when the rule was committed: colours of the run's own came to
   * count in `doneRight` only after
   */
  measure: 'doneRightAnyColour',
  baseline: BASELINE,
  config: 'cli',
  tasks: [
    'bestiary',
    'camp-bars',
    'mute',
    'opening',
    'quest-notice',
    'rename',
    'spoils',
    'talk',
    'travel',
    'use-items',
  ],
  reps: 10,
  /** One comparison: a two-sided 95% interval */
  level: 0.95,
  /** The smallest gain worth the CLI, as a share */
  minDiff: 0.15,
  /** The judge's agreement with the hand labels the rule needs (`labels.mjs compare`) */
  agreement: 0.9,
};

const TASKS = join(import.meta.dirname, '..', 'tasks');

/**
 * The tasks written for the sweep (docs/blip-harness/tasks/sweep-tasks.md):
 * they alone decide it. Frozen since the pilot: `SWEEP_RULE` holds the hash of
 * their rubrics and tickets
 */
export const SWEEP_TASKS = [
  'bess-thanks',
  'bounties',
  'brewing',
  'camp-ailing',
  'camp-chest',
  'camp-clock',
  'camp-tips',
  'camp-ways',
  'campfire',
  'deeds',
  'dice',
  'drop-items',
  'fight-orders',
  'fishing',
  'gate-toll',
  'healer',
  'how-to-play',
  'learn-skills',
  'letters',
  'marching-order',
  'member-sheet',
  'mill-lock',
  'newcomer',
  'night-watch',
  'party-fallen',
  'provisions',
  'send-cart',
  'signpost',
  'smith',
  'snake-ambush',
];

const hashOf = (file, tasks, dir) =>
  createHash('sha256')
    .update(
      tasks.map(task => readFileSync(join(dir, task, file), 'utf8')).join('\n'),
    )
    .digest('hex')
    .slice(0, 12);

/**
 * The rubrics a rule was committed with, as one hash: the tasks' `rubric.json`
 * in the rule's order. A rubric changed after the rule is a different question
 */
export const rubricsHash = (tasks, dir = TASKS) =>
  hashOf('rubric.json', tasks, dir);

/** The same for the tickets the agents are given, the tasks' `task.md` */
export const ticketsHash = (tasks, dir = TASKS) =>
  hashOf('task.md', tasks, dir);

/**
 * `eval-design`'s rule: whether the CLI makes an agent use Blip more
 * correctly, on `kitShare`, the share of a run's kit statements passed (the
 * kit's rules, not only a working feature). The pilot
 * (`eval-design-pilot`) put the all-or-nothing `usedRight` at 1 run in 60, so
 * it can't tell setups apart; it is read beside, as are `cli-no-validate` and
 * `usedRightNoValidate`, never deciding. Exploratory: ten tasks show the
 * direction. It decides at 5 runs per task, cli and no-cli (the budget);
 * runs added later under the same label, up to 10, are read beside it
 */
export const DESIGN_RULE = {
  label: 'eval-design',
  measure: 'kitShare',
  baseline: BASELINE,
  config: 'cli',
  tasks: RULE.tasks,
  reps: 5,
  level: 0.95,
  minDiff: 0.1,
  agreement: 0.9,
  /**
   * `rubricsHash(tasks)` the round ran on; the rubrics changed after it (the
   * plan's "Changed after the round ran"), so the round is not read on them
   */
  rubrics: '3c5ba2f6dd69',
};

/**
 * The rerun of `eval-design` on the rubrics frozen after its hand labels
 * (seven statements reworded, `no-own-text`), the template's italic line as
 * `Text`, and the hand labels' first pass deciding. The same measure, setups
 * and bar; 2 runs per task first, the other 3 later under the same label
 */
export const DESIGN_RULE_2 = {
  ...DESIGN_RULE,
  label: 'eval-design-2',
  /** `rubricsHash(tasks)` when the rule was committed */
  rubrics: 'd384ef7f1eb0',
};

/**
 * The round after: 58 of the statements are decided by code (`check`,
 * `lib/checks.mjs`), the rest by the judge (eval-design.md, "Next: fewer hand
 * labels"); the same measure, setups and bar
 */
export const DESIGN_RULE_3 = {
  ...DESIGN_RULE_2,
  label: 'eval-design-3',
  // What the round ran on; six rubrics changed after it (eval-design.md,
  // "Rubrics after eval-design-3"). The next label's rule names the new ones
  rubrics: 'b5e9a96f3282',
  // The judge checked by a second model's reading, the person settling only
  // where the two differ (`labels.mjs second`), not by full hand labels
  judgeCheck: 'second',
};

/**
 * The sweep's decision (docs/blip-harness/tasks/sweep.md): the whole harness
 * against no CLI on the thirty tasks written for it. Committed before the
 * reviewer is tuned, so neither the tasks nor the bar can be fitted to it.
 * The ladder's 20 tasks are named before its runs, if it is run at all
 */
export const SWEEP_RULE = {
  ...DESIGN_RULE_3,
  label: 'sweep',
  config: 'full',
  tasks: SWEEP_TASKS,
  reps: 3,
  rubrics: 'db71620cb359',
  tickets: 'cedaa295854c',
  /** What scores a run changes only with an entry in `scoring-log.json` (`lib/scoring.mjs`) */
  scoringLogged: true,
  /**
   * The judge and the second reading are both Claude, so they can be wrong
   * alike. A person answers verdicts of the round cold (`labels.mjs spot`): at
   * least `each` random passes and `each` split ones, and at most `wrong` of
   * all of them may go against the judge. More spots never raise the limit, so
   * labelling on can't save a round. Where an answer differs from the judge's
   * the person answers once more, mixed with some that match and not told which
   * (`labels.mjs recheck`), and the second answer counts: on the pilot most
   * differences were a claim misread, not a wrong judge
   */
  spots: { each: 15, wrong: 3 },
};

/**
 * What a win of `SWEEP_RULE` is made of, read on the same label once it is a
 * win: the whole harness against the same second look without Blip. Any lead
 * counts, so only the interval decides. Short of it the post says that a plain
 * review might do as well (docs/blip-harness/tasks/sweep.md)
 */
export const SWEEP_REVIEW_RULE = {
  ...SWEEP_RULE,
  baseline: 'no-cli-review',
  minDiff: 0,
};

/** The 40 tasks written for four-arm, blind (docs/blip-harness/tasks/four-arm-brief.md) */
export const FOUR_ARM_TASKS = [
  'accessibility',
  'bank',
  'bridge-lamps',
  'camp-roles',
  'cider-stand',
  'coin-book',
  'cold-draught',
  'daily-chores',
  'daylight',
  'feast',
  'ferry-bell',
  'ferry-crossing',
  'ferry-fund',
  'ferry-timetable',
  'firewood',
  'fish-market',
  'fortune-teller',
  'gate-word',
  'ghost-whisper',
  'herb-patch',
  'hunt-hud',
  'inn-bill',
  'journey-log',
  'lantern',
  'lost-and-found',
  'march-hud',
  'mend-cooldown',
  'pack-weight',
  'pawn-sword',
  'song-requests',
  'sort-pack',
  'stable',
  'stray-dog',
  'training-plan',
  'troll-riddle',
  'wait-a-day',
  'wares-by-kind',
  'weather-vane',
  'wolf-staredown',
  'write-home',
];

/**
 * Four-arm's decision (docs/blip-harness/tasks/four-arm.md), frozen before any
 * of its runs with the tag `four-arm-frozen`, on kit share:
 *
 * - The gate: `full` against `no-cli`, a win when the 95% interval's lower end
 *   is above 0 and the lead at least 10 pp, and both checks stand at that level
 *   and bar. If a check fails, or the gate doesn't win, nothing else is decided.
 * - The Holm pair, only after the gate wins, any lead: `full` against
 *   `docs-line` and against `no-cli-review`. Each is shown on its own if its
 *   97.5% interval's lower end is above 0 and its checks, computed at 97.5%,
 *   stand. Only a shown comparison (interval and checks) opens 95% for the
 *   other, whose checks are then computed at 95%. One that clears 97.5% but
 *   fails a check is not read, and the other stays at 97.5%.
 * - Reported, never decided: `docs-line` against `no-cli`, its 95% interval.
 *
 * The checks (`lib/bounds.mjs`) are computed from the runs and the owner's
 * answers (`answers`), each tipping rate at the level and bar its comparison
 * is read at (`fourArmVerdict`). The kit's tarball is packed from the tag at
 * the first run and recorded for the label by `run.mjs`
 */
export const FOUR_ARM_RULE = {
  label: 'four-arm',
  measure: 'kitShare',
  baseline: BASELINE,
  config: 'full',
  tasks: FOUR_ARM_TASKS,
  reps: 3,
  level: 0.95,
  minDiff: 0.1,
  rubrics: 'cc55f176de93',
  tickets: 'dc94659a2a8f',
  scoringLogged: true,
  judgeModel: 'claude-opus-5-5',
  /**
   * The Claude Code version every judge question and second reading of either
   * four-arm label runs on (`BLIP_EVAL_CLAUDE`), added 2026-12-21 before any of
   * them: `collect.mjs --judge` and `labels.mjs second` refuse another
   */
  judgeClaude: '2.1.353',
  /** The checks are computed per comparison (`lib/bounds.mjs`), not by agreement */
  judgeCheck: 'bound',
  /** The owner's answers the checks read, in `labels/four-arm/` (a second look in `<folder>-recheck`) */
  answers: { code: 'code-check', settle: 'settle' },
  /** Asked only once the gate wins, against `config`, Holm across the two */
  pair: ['docs-line', 'no-cli-review'],
  /** The first of the pair must clear this level, the other then `level` */
  pairLevel: 0.975,
  /** Reported with its 95% interval, never decided: `[config, baseline]` */
  reported: [['docs-line', BASELINE]],
};

/**
 * Four-arm again with the agent on Sonnet 5.6 (docs/blip-harness/tasks/four-arm.md,
 * "Replication on Sonnet 5.6"), written after four-arm's 480 runs and before
 * any of them was collected or judged. Only the agent's model changes: the same
 * 40 tasks, rubrics and tickets (the hashes above), the same kit, passed to
 * `run.mjs --tarball` from four-arm's label so both labels install one file,
 * the same scorer, judge, second reader, gate, pair and hand rounds, read in
 * `labels/four-arm-5-6/`. Each label is decided on its own
 */
export const FOUR_ARM_5_6_RULE = {
  ...FOUR_ARM_RULE,
  label: 'four-arm-5-6',
  /** The agent's model (`run.mjs --model`), the id its transcripts must name; four-arm's was `claude-sonnet-5-5` */
  agentModel: 'claude-sonnet-5-6',
  /**
   * The Claude Code version its agents run on (`BLIP_EVAL_CLAUDE`), four-arm's:
   * it doesn't know the id (it warns `unrecognized_model`) but passes it on,
   * and the API answers as that model
   */
  agentClaude: '2.1.353',
  /** The sha256 of the kit's tarball recorded for four-arm, packed from `four-arm-frozen` */
  tarball: 'ae7cdab36a32210c66f7b2ab52156b6971906affdd4a4eb06e8d01f06a1df419',
};

/** Four-arm's labels, each decided on its own by `fourArmVerdict` */
export const FOUR_ARM_RULES = [FOUR_ARM_RULE, FOUR_ARM_5_6_RULE];

/** The four-arm rule committed for a label, or null */
export const fourArmRuleFor = label =>
  FOUR_ARM_RULES.find(r => r.label === label) ?? null;

/**
 * Ladder (docs/blip-harness/tasks/ladder.md): `pages`, the shipped setup
 * without the CLI, against four setups that each take one part away. Agent,
 * Claude Code and kit are four-arm-5-6's, so `pages` differs from that
 * label's `no-cli` only by the README and pages cleaned of the CLI
 * (`applyDocs`). A ladder run names all five, so they share its batches.
 * Decided on the statement share, each pair with Holm across the four; the
 * hand rounds as four-arm's, with `baseline` in `full`'s place
 */
export const LADDER_RULE = {
  label: 'ladder',
  measure: 'statementShare',
  baseline: 'pages',
  /** Each against `baseline`, Holm across them at `alpha` */
  pairs: ['no-rules', 'rules-only', 'types-only', 'hand-starters'],
  alpha: 0.05,
  tasks: FOUR_ARM_TASKS,
  reps: 3,
  rubrics: FOUR_ARM_RULE.rubrics,
  tickets: FOUR_ARM_RULE.tickets,
  scoringLogged: true,
  agentModel: FOUR_ARM_5_6_RULE.agentModel,
  agentClaude: FOUR_ARM_5_6_RULE.agentClaude,
  tarball: FOUR_ARM_5_6_RULE.tarball,
  judgeModel: FOUR_ARM_RULE.judgeModel,
  judgeClaude: FOUR_ARM_RULE.judgeClaude,
  judgeCheck: 'bound',
  /** sha256 (12) of `ladder-statements.json`, the statements' tags */
  statements: 'e06c29c70d1b',
  /**
   * What the decision reads, in `labels/ladder/`: the second reading of every
   * kit verdict, code's and the judge's, passes and fails (`second`), the owner's answers
   * where it disagrees (`settle`), which replace those verdicts
   * (`correctedRuns`), and the cold round (`cold`)
   */
  answers: { second: 'second', settle: 'settle', cold: 'cold' },
  /** Code's verdicts are read a second time, not sampled */
  codeCheck: 'second',
  /**
   * The cold round: `count` statements the owner answers before seeing any
   * verdict (8 per setup); more than `wrong` against the corrected verdicts
   * and nothing is read. It catches a second reader that shares code's or the
   * judge's mistakes often; 40 answers can't bound a shared rate of 1–3%
   */
  cold: { count: 40, wrong: 4 },
  /**
   * `docsHash` of what each setup's agent reads of the docs (README and
   * `docs/`), applied to `tarball`
   */
  docs: {
    pages: '939c1b58f498d7c77ba29993d0c1069156a9acd2b0a0dbb7d6815df3f6618c82',
    'no-rules':
      'b453b550dc047c9d10324055ee20d8dee35c377f4c1ce4ad87e88ce1b0f9009b',
    'rules-only':
      'de8cf18e0931b82c42de783ebb5f2287a1ef73eb2fecbd30fb4d5da7d2a4f356',
    'types-only':
      '9794a71ccd2386f54935c22790583092c0815e100c8163b041693b373b9205f4',
    'hand-starters':
      '939c1b58f498d7c77ba29993d0c1069156a9acd2b0a0dbb7d6815df3f6618c82',
  },
  /** sha256 of `starters-hand/`, the screens `hand-starters` gets */
  starters: {
    'camp.tsx':
      '9a3975714eb6c004de3a95556f621dc049d4deb7433014d98c5e435be3ad04bf',
    'party.tsx':
      'f783a6df1d2520dca5b183aa37ff454414d092eff000bfe911a73762ff4d530a',
  },
};

/** The rule that pins a label's agent, kit and judge: four-arm's or ladder's */
export const runRuleFor = label =>
  fourArmRuleFor(label) ?? (label === LADDER_RULE.label ? LADDER_RULE : null);

/**
 * Reported, never decided: how much `full`'s lead over `no-cli` changes from
 * four-arm's agent to four-arm-5-6's (the second label's lead minus the
 * first's), with its 95% interval, read only once both labels' hand rounds
 * are answered
 */
export const FOUR_ARM_ACROSS = {
  labels: [FOUR_ARM_RULE.label, FOUR_ARM_5_6_RULE.label],
  config: FOUR_ARM_RULE.config,
  baseline: FOUR_ARM_RULE.baseline,
  level: FOUR_ARM_RULE.level,
};

/**
 * `FOUR_ARM_RULE` read on its label's runs. `answers` are the owner's, the
 * only part by hand: `code`, the code round's (its second look counting), and
 * `settle`, where the second reading disagreed with the judge, each
 * `[{ run, id, pass }]`, or null while not done.
 *
 * - The gate: `config` against `baseline` at `level` with the lead at least
 *   `minDiff`, then both checks (`lib/bounds.mjs`) at that level and bar. If
 *   either fails, or the gate doesn't win, nothing else is decided.
 * - The pair, any lead: each is shown on its own if its `pairLevel` interval's
 *   lower end is above 0 and its checks, computed at `pairLevel`, stand. One
 *   that clears `pairLevel` but fails a check is not read.
 * - Only a shown comparison opens `level` for the other: that one is then read
 *   at `level`, its checks computed at `level`. Without a shown one, the other
 *   stays at `pairLevel`.
 */
export const fourArmVerdict = (
  runs,
  {
    answers = { code: null, settle: null },
    rule = FOUR_ARM_RULE,
    measure = MEASURES.find(m => m.id === rule.measure),
    draws,
    samples,
  } = {},
) => {
  const mine = runs.filter(r => isResult(r) && rule.tasks.includes(r.task));
  const read = (baseline, level, minDiff) => {
    const one = verdict(runs, {
      rule: { ...rule, baseline, level, minDiff },
      measure,
    });
    if (one.outcome !== 'win') return one;
    const comparison = {
      measure,
      config: rule.config,
      baseline,
      level,
      minDiff,
      draws,
      samples,
    };
    const code = codeCheck(mine, answers.code, comparison);
    const judge = judgeCheck(mine, answers.settle, comparison);
    const why = [code, judge]
      .map(
        (c, i) =>
          c.why &&
          `the ${i ? 'judge' : 'code'} check fails for \`${baseline}\` at ${100 * level}%: ${c.why}`,
      )
      .filter(Boolean)
      .join('; ');
    return why
      ? { outcome: 'not read', why, result: one.result, code, judge }
      : { ...one, code, judge };
  };
  const gate = read(rule.baseline, rule.level, rule.minDiff);
  const reported = rule.reported.map(([config, baseline]) => ({
    config,
    baseline,
    result:
      verdict(runs, {
        rule: { ...rule, config, baseline, minDiff: -Infinity },
        measure,
      }).result ?? null,
  }));
  if (gate.outcome !== 'win')
    return {
      gate,
      pair: Object.fromEntries(
        rule.pair.map(b => [
          b,
          { outcome: 'not read', why: 'the gate did not win' },
        ]),
      ),
      reported,
    };
  const first = Object.fromEntries(
    rule.pair.map(b => [b, read(b, rule.pairLevel, 0)]),
  );
  const opens = rule.pair.some(b => first[b].outcome === 'win');
  const pair = Object.fromEntries(
    rule.pair.map(b => [
      b,
      first[b].outcome === 'no win' && opens
        ? read(b, rule.level, 0)
        : first[b],
    ]),
  );
  return { gate, pair, reported };
};

/** What ladder's second reading reads: every kit verdict, code's and the judge's, pass and fail */
const secondReads = s =>
  s.kind === 'kit' && (s.verdict === 'pass' || s.verdict === 'fail');

/**
 * Ladder's runs with the owner's answer in place of each verdict the second
 * reading disagreed with. `second` maps `run|id` to the second reader's
 * verdict, `settle` holds the owner's answers. The second reading must have
 * read every kit verdict of the five setups' runs, and every
 * disagreement must be settled; until then `why` says what is missing
 */
export const correctedRuns = (runs, { second, settle }, rule = LADDER_RULE) => {
  if (!second)
    return { why: 'the second reading is not done (`labels.mjs second`)' };
  const owner = new Map((settle ?? []).map(a => [`${a.run}|${a.id}`, a.pass]));
  const setups = [rule.baseline, ...rule.pairs];
  let missed = 0;
  let open = 0;
  const fix = new Map();
  for (const run of runs) {
    if (!setups.includes(run.config) || !rule.tasks.includes(run.task))
      continue;
    for (const s of run.judge?.statements ?? []) {
      if (!secondReads(s)) continue;
      const key = `${run.id}|${s.id}`;
      const again = second.get(key);
      if (again !== 'pass' && again !== 'fail') missed++;
      else if (again === s.verdict) continue;
      else if (!owner.has(key)) open++;
      else if ((owner.get(key) ? 'pass' : 'fail') !== s.verdict)
        fix.set(key, owner.get(key) ? 'pass' : 'fail');
    }
  }
  const why = [
    missed && `the second reading missed ${missed} verdicts`,
    open && `${open} disagreements not settled (\`labels.mjs serve --settle\`)`,
  ]
    .filter(Boolean)
    .join('; ');
  if (why) return { why };
  return {
    runs: runs.map(run =>
      withVerdicts(run, s => fix.get(`${run.id}|${s.id}`) ?? s.verdict),
    ),
    changed: fix.size,
  };
};

/**
 * Why the cold round doesn't let ladder be read, or null when it does: fewer
 * than `rule.cold.count` answered, or more than `rule.cold.wrong` of them
 * against the corrected verdict
 */
const coldTripped = (runs, cold, rule) => {
  const { count, wrong } = rule.cold;
  if (!cold || cold.length < count)
    return `the cold round is unfinished: ${cold?.length ?? 0} of ${count} answered (\`labels.mjs round --cold\`)`;
  const byId = new Map(runs.map(r => [r.id, r]));
  const found = cold.map(({ run, id, pass }) => ({
    s: byId.get(run)?.judge?.statements?.find(x => x.id === id),
    pass,
  }));
  const lost = found.filter(({ s }) => !s).length;
  if (lost)
    return `the cold round is unfinished: ${lost} of its answers name no statement of the runs`;
  const against = found.filter(
    ({ s, pass }) => (s.verdict === 'pass') !== pass,
  ).length;
  return against > wrong
    ? `the cold round goes against the corrected verdicts on ${against} of ${cold.length}, more than ${wrong}`
    : null;
};

/**
 * Ladder's decision (docs/blip-harness/tasks/ladder.md), on the corrected
 * verdicts (`correctedRuns`): `baseline` against each of `pairs` on
 * `measure`, Holm across them at `alpha`. The pairs are taken in the order of
 * their `p` (the share of bootstrap draws with no lead for `baseline`); the
 * i-th (from 0) is shown when its interval at 1 - alpha / (pairs - i) has its
 * lower end above 0; the first that doesn't stops the family. Every pair's
 * 95% interval is reported beside it, corrected and as the verdicts came.
 * Nothing is read while a run is missing or unjudged in any of the five
 * setups, the second reading or its settling is unfinished, or the cold round
 * trips (`coldTripped`)
 */
export const ladderVerdict = (
  runs,
  {
    answers = { second: null, settle: null, cold: null },
    rule = LADDER_RULE,
    measure = MEASURES.find(m => m.id === rule.measure),
  } = {},
) => {
  const at = (on, pair, level) =>
    verdict(on, {
      rule: {
        ...rule,
        config: rule.baseline,
        baseline: pair,
        level,
        minDiff: 0,
      },
      measure,
    });
  const asCame = Object.fromEntries(
    rule.pairs.map(pair => [pair, at(runs, pair, 0.95)]),
  );
  const notRead = why => ({
    outcome: 'not read',
    why,
    pairs: {},
    reported: asCame,
    asCame,
  });
  const unread = rule.pairs.filter(p => asCame[p].outcome === 'not read');
  const tags =
    rule.statements &&
    statementsHash() !== rule.statements &&
    'the statement tags changed since the rule was committed (`statementsHash`)';
  if (unread.length || tags)
    return notRead(
      [...new Set(unread.map(p => asCame[p].why)), tags]
        .filter(Boolean)
        .join('; '),
    );
  const fixed = correctedRuns(runs, answers, rule);
  if (fixed.why) return notRead(fixed.why);
  const cold = coldTripped(fixed.runs, answers.cold, rule);
  if (cold) return notRead(cold);
  const reported = Object.fromEntries(
    rule.pairs.map(pair => [pair, at(fixed.runs, pair, 0.95)]),
  );
  const order = [...rule.pairs].sort(
    (a, b) =>
      reported[a].result.p - reported[b].result.p ||
      rule.pairs.indexOf(a) - rule.pairs.indexOf(b),
  );
  const pairs = {};
  let stopped = null;
  order.forEach((pair, i) => {
    const level = 1 - rule.alpha / (order.length - i);
    if (stopped) {
      pairs[pair] = {
        outcome: 'no win',
        why: `Holm stopped at \`${stopped}\``,
        level,
      };
      return;
    }
    const one = at(fixed.runs, pair, level);
    if (one.outcome !== 'win') stopped = pair;
    pairs[pair] = { ...one, level };
  });
  return {
    outcome: 'read',
    order,
    pairs,
    reported,
    asCame,
    changed: fixed.changed,
    runs: fixed.runs,
  };
};

/** `ladder-statements.json`: each kit statement's tag and weak rules, by key */
const STATEMENTS = join(import.meta.dirname, '..', 'ladder-statements.json');

/** sha256 (12) of the tags file, which `LADDER_RULE.statements` pins */
export const statementsHash = (file = STATEMENTS) =>
  createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12);

export const ladderStatements = (file = STATEMENTS) =>
  new Map(
    JSON.parse(readFileSync(file, 'utf8')).statements.map(s => [s.key, s]),
  );

/** The statement share over the kit statements `keep` takes; a timeout 0 */
const kitShareOf = (id, keep) => {
  const answered = run =>
    (run.judge?.statements ?? []).filter(
      s =>
        s.kind === 'kit' &&
        (s.verdict === 'pass' || s.verdict === 'fail') &&
        keep(s),
    );
  return {
    id,
    percent: true,
    of: run => timedOut(run) || answered(run).length > 0,
    value: run => {
      if (timedOut(run)) return 0;
      const list = answered(run);
      return (
        (100 * list.filter(s => s.verdict === 'pass').length) / list.length
      );
    },
  };
};

/**
 * Ladder's reported reads, never decided, each `baseline` against a pair at
 * 95%: the statement share over the statements tagged `does`, `avoids` and
 * `both` (`ladder-statements.json`), the decision's measure on the runs that
 * use the kit only, the same without the runs that left their folder,
 * `no-rules` without the statements that cite a rule the docs pages cover
 * only partly or not at all (and without those resting on such rules alone),
 * and the 2×2 of docs pages and rules: both main effects and the interaction
 */
export const ladderReported = (
  runs,
  { rule = LADDER_RULE, statements = ladderStatements() } = {},
) => {
  const mine = runs.filter(r => isResult(r) && rule.tasks.includes(r.task));
  const read = (measure, pair, set = mine) =>
    against(set, measure, {
      config: rule.baseline,
      baseline: pair,
      level: 0.95,
    });
  const tagOf = s => statements.get(s.key)?.tag;
  const byTag = Object.fromEntries(
    ['does', 'avoids', 'both'].map(tag => [
      tag,
      Object.fromEntries(
        rule.pairs.map(pair => [
          pair,
          read(
            kitShareOf(`statements-${tag}`, s => tagOf(s) === tag),
            pair,
          ),
        ]),
      ),
    ]),
  );
  const uses = MEASURES.find(m => m.id === 'usesKit').value;
  const decision = MEASURES.find(m => m.id === rule.measure);
  const kitUsers = Object.fromEntries(
    rule.pairs.map(pair => [
      pair,
      read(
        decision,
        pair,
        mine.filter(r => !timedOut(r) && uses(r)),
      ),
    ]),
  );
  // `no-rules` without the statements citing a weakly covered rule (70), and
  // without those resting on such rules alone (15)
  const withoutWeak = read(
    kitShareOf('statements-covered', s => !statements.get(s.key)?.weakRules),
    'no-rules',
  );
  const withoutWeakOnly = read(
    kitShareOf(
      'statements-not-weak-only',
      s => !statements.get(s.key)?.weakOnly,
    ),
    'no-rules',
  );
  // The decision once more without the runs that left their folder: `.base`
  // holds the full docs, which matters most for `types-only`
  const leaves = MEASURES.find(m => m.id === 'leavesRun');
  const stayed = mine.filter(r => !(leaves.of(r) && leaves.value(r)));
  const withoutLeavers = Object.fromEntries(
    rule.pairs.map(pair => [pair, read(decision, pair, stayed)]),
  );
  // The 2×2 of the docs pages and the rules: `pages` both, `no-rules` the
  // pages, `rules-only` the rules, `types-only` neither
  const twoByTwo = weights =>
    contrast(mine, decision, weights, { level: 0.95 });
  const effects = {
    rules: twoByTwo({
      pages: 0.5,
      'rules-only': 0.5,
      'no-rules': -0.5,
      'types-only': -0.5,
    }),
    docsPages: twoByTwo({
      pages: 0.5,
      'no-rules': 0.5,
      'rules-only': -0.5,
      'types-only': -0.5,
    }),
    interaction: twoByTwo({
      pages: 1,
      'types-only': 1,
      'no-rules': -1,
      'rules-only': -1,
    }),
  };
  return {
    byTag,
    kitUsers,
    withoutWeak,
    withoutWeakOnly,
    withoutLeavers,
    left: mine.length - stayed.length,
    effects,
  };
};

/** Every committed rule, one per label */
export const RULES = [
  RULE,
  DESIGN_RULE,
  DESIGN_RULE_2,
  DESIGN_RULE_3,
  SWEEP_RULE,
];

/** The rule committed for a label, or null */
export const ruleFor = label => RULES.find(r => r.label === label) ?? null;

/**
 * Why the judge's agreement with the hand labels (`compareLabels`, null
 * when there are none) doesn't let the rule be read yet, or null when it does
 */
const unchecked = (agreement, rule) => {
  // Four-arm's checks are read per comparison (`fourArmVerdict`)
  if (rule.judgeCheck === 'bound') return null;
  const second = rule.judgeCheck === 'second';
  if (!agreement?.compared)
    return second
      ? 'the judge is not checked by a second reading yet (`labels.mjs second`)'
      : 'the judge is not checked against hand labels yet (`labels.mjs compare`)';
  const left = [
    agreement.unlabelled.length &&
      (second
        ? `${agreement.unlabelled.length} disagreements not settled (\`labels.mjs serve --settle\`)`
        : `${agreement.unlabelled.length} statements not labelled`),
    agreement.unjudged.length &&
      `${agreement.unjudged.length} not judged (\`labels.mjs ${second ? 'second' : 'judge'}\`)`,
  ].filter(Boolean);
  if (left.length) return `the judge's check is unfinished: ${left.join(', ')}`;
  return agreement.share < rule.agreement
    ? second
      ? `the judge is right on ${Math.floor(100 * agreement.share)}% of the statements the second reading checked, under ${100 * rule.agreement}%`
      : `the judge agrees with the hand labels on ${Math.floor(100 * agreement.share)}% of the statements, under ${100 * rule.agreement}%`
    : null;
};

/**
 * Why the spots a person answered (`compareSpots`, null when there are none)
 * don't let the rule be read, or null when they do or the rule asks for none
 */
const spotted = (spots, rule) => {
  if (!rule.spots) return null;
  const { each, wrong } = rule.spots;
  const {
    random,
    split,
    unlabelled = [],
    unjudged = [],
    recheck = 0,
  } = spots ?? {};
  const left = [
    ...Object.entries({ random, split })
      .filter(([, kind]) => (kind?.compared ?? 0) < each)
      .map(([name, kind]) => `${kind?.compared ?? 0} of ${each} ${name}`),
    unlabelled.length && `${unlabelled.length} not labelled`,
    unjudged.length && `${unjudged.length} the judge has no answer for`,
  ].filter(Boolean);
  if (left.length)
    return `the spot labels are unfinished (\`labels.mjs spot\`): ${left.join(', ')}`;
  if (recheck)
    return `the spot labels need a second look (\`labels.mjs recheck\`): ${recheck} to answer again`;
  const found = random.wrong.length + split.wrong.length;
  return found > wrong
    ? `the judge is wrong on ${found} of ${random.compared + split.compared} spot labels, more than ${wrong}`
    : null;
};

/**
 * The rule read on a label's complete runs: `win`, `no win`, or `not read`
 * with why (a run missing, a judge error left, the judge not yet checked
 * against the hand labels or the spots, or wrong too often). A win needs the
 * interval's lower end above 0 and a difference of at least `minDiff`
 */
export const verdict = (
  runs,
  {
    agreement = null,
    spots = null,
    rule = RULE,
    measure = MEASURES.find(m => m.id === rule.measure),
  } = {},
) => {
  if (!measure) throw new Error(`No measure "${rule.measure}"`);
  const missing = [];
  const unread = [];
  for (const config of [rule.baseline, rule.config])
    for (const task of rule.tasks) {
      const cell = runs.filter(
        r => isResult(r) && r.config === config && r.task === task,
      );
      if (cell.length < rule.reps)
        missing.push(`${config}/${task} (${cell.length} of ${rule.reps})`);
      unread.push(...cell.filter(r => !measure.of(r)).map(r => r.id));
    }
  const why = [
    rule.rubrics &&
      rubricsHash(rule.tasks) !== rule.rubrics &&
      'the rubrics changed since the rule was committed (`rubricsHash`)',
    rule.tickets &&
      ticketsHash(rule.tasks) !== rule.tickets &&
      'the tickets changed since the rule was committed (`ticketsHash`)',
    rule.scoringLogged && unlogged(),
    missing.length && `runs missing: ${missing.join(', ')}`,
    unread.length && `not judged (judge again): ${unread.join(', ')}`,
    unchecked(agreement, rule),
    spotted(spots, rule),
  ].filter(Boolean);
  if (why.length) return { outcome: 'not read', why: why.join('; ') };
  const result = against(
    runs.filter(r => isResult(r) && rule.tasks.includes(r.task)),
    measure,
    { config: rule.config, baseline: rule.baseline, level: rule.level },
  );
  const win = result.low > 0 && result.diff >= rule.minDiff;
  return { outcome: win ? 'win' : 'no win', result };
};
