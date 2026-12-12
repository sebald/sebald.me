// The decision rule of `eval-power`, committed before its label runs
// (docs/blip-harness/tasks/eval-power.md). `summary.md` reads it for that
// label only, so what decides can't be picked once the numbers are in.

import { isResult, MEASURES } from './aggregate.mjs';
import { against, BASELINE } from './compare.mjs';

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

/**
 * Why the judge's agreement with the hand labels (`compareLabels`, null
 * when there are none) doesn't let the rule be read yet, or null when it does
 */
const unchecked = (agreement, rule) => {
  if (!agreement?.compared)
    return 'the judge is not checked against hand labels yet (`labels.mjs compare`)';
  const left = [
    agreement.unlabelled.length &&
      `${agreement.unlabelled.length} statements not labelled`,
    agreement.unjudged.length &&
      `${agreement.unjudged.length} not judged (\`labels.mjs judge\`)`,
  ].filter(Boolean);
  if (left.length) return `the judge's check is unfinished: ${left.join(', ')}`;
  return agreement.share < rule.agreement
    ? `the judge agrees with the hand labels on ${Math.floor(100 * agreement.share)}% of the statements, under ${100 * rule.agreement}%`
    : null;
};

/**
 * The rule read on a label's complete runs: `win`, `no win`, or `not read`
 * with why (a run missing, a judge error left, the judge not yet checked
 * against the hand labels or agreeing with them too rarely). A win needs the
 * interval's lower end above 0 and a difference of at least `minDiff`
 */
export const verdict = (
  runs,
  {
    agreement = null,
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
    missing.length && `runs missing: ${missing.join(', ')}`,
    unread.length && `not judged (judge again): ${unread.join(', ')}`,
    unchecked(agreement, rule),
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
