// The decision rule of `eval-power`, committed before its label runs
// (docs/blip-harness/tasks/eval-power.md). `summary.md` reads it for that
// label only, so what decides can't be picked once the numbers are in.

import { isResult, MEASURES } from './aggregate.mjs';
import { against } from './compare.mjs';

export const RULE = {
  /** The one label the rule is read on */
  label: 'eval-power',
  /** The one measure that decides; every other one is for reading */
  measure: 'doneRight',
  baseline: 'no-cli',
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
  reps: 5,
  /** One comparison: a two-sided 95% interval */
  level: 0.95,
  /** The smallest gain worth the CLI, as a share */
  minDiff: 0.15,
  /** The judge's agreement with the hand labels the rule needs (`labels.mjs compare`) */
  agreement: 0.9,
};

/**
 * The rule read on a label's complete runs: `win`, `no win`, or `not read`
 * with why (a run missing, a judge error left). A win needs the interval's
 * lower end above 0 and a difference of at least `minDiff`; the judge's
 * agreement is checked by hand before it counts (`labels.mjs compare`)
 */
export const verdict = (runs, rule = RULE) => {
  // A measure by its id, or (the tests) the measure itself
  const measure =
    typeof rule.measure === 'string'
      ? MEASURES.find(m => m.id === rule.measure)
      : rule.measure;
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
  if (missing.length || unread.length)
    return {
      outcome: 'not read',
      why: [
        ...(missing.length ? [`runs missing: ${missing.join(', ')}`] : []),
        ...(unread.length
          ? [`not judged (judge again): ${unread.join(', ')}`]
          : []),
      ].join('; '),
    };
  const result = against(
    runs.filter(r => isResult(r) && rule.tasks.includes(r.task)),
    measure,
    { config: rule.config, baseline: rule.baseline, level: rule.level },
  );
  const win = result.low > 0 && result.diff >= rule.minDiff;
  return { outcome: win ? 'win' : 'no win', result };
};
