// The decision rules, each committed before its label runs: `eval-power`'s
// (docs/blip-harness/tasks/eval-power.md) and `eval-design`'s
// (docs/blip-harness/tasks/eval-design.md). `summary.md` reads a rule for its
// own label only, so what decides can't be picked once the numbers are in.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { isResult, MEASURES } from './aggregate.mjs';
import { against, BASELINE } from './compare.mjs';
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
