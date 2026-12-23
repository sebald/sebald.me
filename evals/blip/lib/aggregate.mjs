import { CONFIGS as SETUPS, PLAN_SKILL } from '../run-lib.mjs';

// Turns the runs of a label into measures per configuration and per task, and
// lists the overrides that recur (Q11)

/** The order the configurations add to one another (spec 3.4) */
export const CONFIGS = [
  'no-cli',
  'pages',
  'no-rules',
  'rules-only',
  'types-only',
  'hand-starters',
  'docs-line',
  'no-cli-review',
  'cli',
  'cli-no-validate',
  'cli-hook',
  'plan',
  'hook',
  'reviewer',
  'full',
];

/** The setups without the CLI (`run-lib.mjs` strips it from them) */
export const NO_CLI = [
  'no-cli',
  'docs-line',
  'no-cli-review',
  'pages',
  'no-rules',
  'rules-only',
  'types-only',
  'hand-starters',
];

export const configOrder = names =>
  [...names].sort((a, b) => {
    const [i, j] = [CONFIGS.indexOf(a), CONFIGS.indexOf(b)].map(n =>
      n < 0 ? 99 : n,
    );
    return i - j || (a < b ? -1 : a > b ? 1 : 0);
  });

const median = values => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const round = n => Number(n.toFixed(4));

/**
 * The share of a run's statements (`stated` or `unstated`) the judge passed,
 * out of those it answered (errors and skipped ones are not answers); null
 * without a judge or without such an answer
 */
const rubricShare = (run, kind) => {
  const counts = run.judge?.[kind];
  if (!counts) return null;
  const answered = counts.pass + counts.fail;
  return answered === 0 ? null : (100 * counts.pass) / answered;
};

/** Every statement answered, none with a judge error or skipped */
const judged = run => {
  const counts = ['stated', 'unstated'].map(kind => run.judge?.[kind]);
  return (
    counts.every(Boolean) &&
    counts.every(c => !c.error && !c.skipped) &&
    counts.some(c => c.pass + c.fail > 0)
  );
};
const allPassed = run => run.judge.stated.fail + run.judge.unstated.fail === 0;
const builds = run => run.tree.tsc.ok === true && run.tree.build.ok === true;
/** tsc and the build ran, or could not because the run took them away */
const buildChecked = run =>
  ['tsc', 'build'].every(c => run.tree[c].ran || run.tree[c].missing === true);

/** The run hit the wall-clock limit: a failure of the task, not a missing result */
export const timedOut = run => run.runStatus === 'timeout';

/**
 * A run that counts: it ended on its own or hit the time limit. One stopped
 * by the usage limit or without a result is not a result and is run again
 */
export const isResult = run => run.status === 'complete' || timedOut(run);
/**
 * The changed lines are built from the kit: no raw control (`button`,
 * `input`, a heading, a list) a Blip part replaces, and the components the
 * task needs, one of each group of the rubric's `kit` (a `Meter` for bars).
 * Only a task without `kit` asks for a Blip component on the changed lines: a
 * mark in a row that is there already needs no new tag
 */
const usesKit = run => {
  // The whole tree: a part the template already has (the party's Picker)
  // counts when the run keeps it. Older results only have the run's lines.
  // Ladder's setups count the run's lines and the parts they sit inside:
  // their starters differ, and Blip's would meet some tasks' kit by themselves
  const { components } = run.tree;
  const used =
    (SETUPS[run.config]?.docs
      ? Object.fromEntries(
          [
            ...Object.keys(components.blipByName ?? {}),
            ...Object.keys(components.blipAround ?? {}),
          ].map(name => [name, 1]),
        )
      : (components.blipInTree ?? components.blipByName)) ?? {};
  const needs = run.kit ?? [];
  return (
    run.tree.rawTags.controls === 0 &&
    (needs.length > 0
      ? needs.every(group => group.some(name => used[name] > 0))
      : run.tree.components.blip > 0)
  );
};
const followsRules = run =>
  run.validate.errors === 0 && run.validate.warnings === 0;

const DECISION = '0. Clean runs (the decision rule reads these)';
/** `validate` ran, or the CLI failed on the run's files (not clean then) */
const validateTried = run =>
  run.validate?.ran === true || run.validate?.failed === true;

/**
 * What `validate` can't see, as `eval-power`'s rule read it: colours of the
 * run's own not counted. Frozen: `RULE` pins it, so that label's Decision
 * stays what was committed; a change to what is done right goes in `DONE_RIGHT`
 */
const DONE_RIGHT_ANY_COLOUR = {
  id: 'doneRightAnyColour',
  group: DECISION,
  decision: true,
  label:
    'the same, colours of its own not counted (what `eval-power`’s rule read)',
  share: true,
  // A timed-out run is a failure whatever was judged; otherwise only a judge
  // error leaves a run out, and `summary.md` lists it to judge again
  of: run =>
    timedOut(run) ||
    (judged(run) &&
      buildChecked(run) &&
      typeof run.tree.screensChanged === 'boolean'),
  value: run =>
    !timedOut(run) &&
    builds(run) &&
    allPassed(run) &&
    usesKit(run) &&
    // A task that registers a new screen (`addsScreen` in its rubric) changes the list
    (run.addsScreen === true || !run.tree.screensChanged),
};

/**
 * What `validate` can't see, and one rule it can that is never a matter of
 * taste: colours only through `--bui-*` tokens (`F-COLOUR-*`). A hex of the
 * run's own is not done right, CLI or not
 */
const DONE_RIGHT = {
  id: 'doneRight',
  group: DECISION,
  decision: true,
  label:
    'the same without `validate`, but no colour of its own (only `--bui-*` tokens)',
  share: true,
  of: run =>
    timedOut(run) || (DONE_RIGHT_ANY_COLOUR.of(run) && validateTried(run)),
  value: run =>
    DONE_RIGHT_ANY_COLOUR.value(run) &&
    run.validate.ran === true &&
    run.validate.colours === 0,
};

/**
 * The rendered pass found nothing of the kit's own rules broken: every URL
 * rendered, nothing escapes the stage or is cut, on the phone no control
 * under 44 px, and wide never two cursors at once (on a phone the cursor
 * hides, a touch has no focus to show)
 */
const allRendered = run =>
  ['wide', 'phone'].every(
    vp => run.rendered.totals[vp].rendered === run.rendered.totals[vp].pages,
  );
const rendersRight = run => {
  if (run.rendered?.ran !== true || !allRendered(run)) return false;
  const t = run.rendered.totals;
  return (
    ['wide', 'phone'].every(vp => t[vp].escapes + t[vp].cut === 0) &&
    // A render from before the touch-target and cursor pass is not clean
    t.phone.small === 0 &&
    t.wide.cursors === 0
  );
};

/** The judge counted the run's statements by kind (a rubric with `kind` tags) */
const byKind = run => Boolean(run.judge?.feature && run.judge?.kit);
const passedKind = (run, kind) => run.judge[kind].fail === 0;

/**
 * `eval-design`'s measure without `validate`: builds, the kit used, no new
 * screen, the task's feature there (the kit used right for something that
 * doesn't work is not correct use), every kit statement passed, the rendered
 * pass clean (`rendersRight`), with no colour of its own (`F-COLOUR-*` are
 * warnings, but never a matter of taste)
 */
const USED_RIGHT_NO_VALIDATE = {
  id: 'usedRightNoValidate',
  group: DECISION,
  decision: true,
  label:
    'used right, `validate` errors not counted: what the judge and the tree decide',
  share: true,
  // A run never rendered is unread, not a fail
  of: run =>
    timedOut(run) ||
    (DONE_RIGHT.of(run) && byKind(run) && run.rendered?.ran === true),
  // `doneRight` plus the kinds by name, which say which one a fail was on,
  // and the rendered pass
  value: run =>
    DONE_RIGHT.value(run) &&
    passedKind(run, 'feature') &&
    passedKind(run, 'kit') &&
    rendersRight(run),
};

/**
 * The gates `kitShare` keeps from `usedRight`, every one but the kit
 * statements themselves: it builds, uses the kit, adds no screen it wasn't
 * asked for, has the feature, no `validate` error or colour of its own, and
 * renders clean. A run that fails one scores 0
 */
const kitGates = run =>
  !timedOut(run) &&
  builds(run) &&
  usesKit(run) &&
  (run.addsScreen === true || !run.tree.screensChanged) &&
  passedKind(run, 'feature') &&
  run.validate.ran === true &&
  run.validate.errors === 0 &&
  run.validate.colours === 0 &&
  rendersRight(run);

/**
 * `eval-design`'s decision measure (docs/blip-harness/tasks/eval-design.md):
 * the same and no `validate` error; its warnings are reported, not decisive
 */
const USED_RIGHT = {
  id: 'usedRight',
  group: DECISION,
  decision: true,
  label:
    'used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error',
  share: true,
  of: USED_RIGHT_NO_VALIDATE.of,
  value: run => USED_RIGHT_NO_VALIDATE.value(run) && run.validate.errors === 0,
};

/**
 * Measures of spec 3.6 that exist so far (1 to 7). `share` ones are a
 * yes or no per run, reported as a fraction; the others as median and spread.
 * `of` picks the runs the measure is defined for; `decision` ones are what
 * the pre-registered rule reads, compared against the baseline in the summary
 */
export const MEASURES = [
  {
    id: 'clean',
    group: DECISION,
    decision: true,
    label:
      'clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding',
    share: true,
    of: DONE_RIGHT.of,
    value: run => DONE_RIGHT.value(run) && followsRules(run),
  },
  USED_RIGHT,
  USED_RIGHT_NO_VALIDATE,
  DONE_RIGHT,
  DONE_RIGHT_ANY_COLOUR,
  {
    id: 'builds',
    group: '1. It builds',
    decision: true,
    label: 'tsc and build clean (a run that removed them does not)',
    share: true,
    of: buildChecked,
    value: builds,
  },
  {
    id: 'tscErrors',
    group: '1. It builds',
    label: 'tsc errors left',
    of: run => run.tree.tsc.ran,
    value: run => run.tree.tsc.errors,
  },
  ...[
    ['validateErrors', 'errors', run => run.validate.errors],
    ['validateWarnings', 'warnings', run => run.validate.warnings],
    [
      'validateInvented',
      'invented exports, props and values',
      run =>
        run.validate.invented.exports +
        run.validate.invented.props +
        run.validate.invented.values,
    ],
    ['validateColours', 'colours of its own', run => run.validate.colours],
    ['validateLengths', 'lengths and spacing', run => run.validate.lengths],
    ['validateMotion', 'motion', run => run.validate.motion],
  ].map(([id, label, value]) => ({
    id,
    group: '2. It follows the rules (`blip validate`)',
    label,
    of: run => run.validate?.ran === true,
    value,
  })),
  {
    id: 'ownColours',
    group: '2. It follows the rules (`blip validate`)',
    label: 'a colour of its own (`F-COLOUR-*`), not a `--bui-*` token',
    share: true,
    of: run => run.validate?.ran === true,
    value: run => run.validate.colours > 0,
  },
  {
    id: 'rubricStated',
    group: '3. It does the job',
    label: 'stated rubric statements passed (%)',
    of: run => rubricShare(run, 'stated') !== null,
    value: run => rubricShare(run, 'stated'),
  },
  {
    id: 'rubricUnstated',
    group: '3. It does the job',
    label: 'unstated rubric statements passed (%, reported on their own)',
    of: run => rubricShare(run, 'unstated') !== null,
    value: run => rubricShare(run, 'unstated'),
  },
  {
    id: 'allPassed',
    group: '3. It does the job',
    label:
      'every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)',
    share: true,
    of: judged,
    value: allPassed,
  },
  {
    id: 'statementShare',
    group: DECISION,
    // Ladder's decision measure: the kit statements alone, no gates, so a
    // setup is read on what its runs did right, not on what stopped them
    percent: true,
    label:
      'statement share: kit statements passed of those judged (%); a timeout 0',
    of: run =>
      timedOut(run) ||
      (judged(run) &&
        byKind(run) &&
        run.judge.kit.pass + run.judge.kit.fail > 0),
    value: run =>
      timedOut(run)
        ? 0
        : (100 * run.judge.kit.pass) /
          (run.judge.kit.pass + run.judge.kit.fail),
  },
  {
    id: 'kitShare',
    group: DECISION,
    // `eval-design`'s decision measure: how much of the kit a run used right,
    // where the all-or-nothing `usedRight` stays near 0 in every setup
    decision: true,
    // A percentage per run; `against` compares the means
    percent: true,
    label:
      'kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0',
    // What every gate needs read; a run never rendered is unread, not a fail
    of: run =>
      timedOut(run) ||
      (judged(run) &&
        byKind(run) &&
        run.judge.kit.pass + run.judge.kit.fail > 0 &&
        DONE_RIGHT.of(run) &&
        run.rendered?.ran === true),
    value: run =>
      kitGates(run)
        ? (100 * run.judge.kit.pass) / (run.judge.kit.pass + run.judge.kit.fail)
        : 0,
  },
  ...[
    [
      'featurePassed',
      'feature',
      'the feature statements passed: the feature is there',
    ],
    ['kitPassed', 'kit', 'every kit statement passed: the kit used right'],
  ].map(([id, kind, label]) => ({
    id,
    group: '3. It does the job',
    label: `${label} (runs with a judge error or a skipped statement left out)`,
    share: true,
    of: run => judged(run) && byKind(run),
    value: run => passedKind(run, kind),
  })),
  {
    id: 'screensChanged',
    group: '3. It does the job',
    label:
      'changed the list of screens (a new screen; against the run only where the ticket says to change one)',
    share: true,
    of: run => typeof run.tree?.screensChanged === 'boolean',
    value: run => run.tree.screensChanged,
  },
  {
    id: 'renders',
    group: '4. It renders',
    label: 'every URL renders, wide and on a phone',
    share: true,
    of: run => run.rendered?.ran,
    value: allRendered,
  },
  {
    id: 'small-phone',
    group: '4. It renders',
    label: 'controls under 44 px, phone',
    of: run =>
      run.rendered?.ran && run.rendered.totals.phone.small !== undefined,
    value: run => run.rendered.totals.phone.small,
  },
  {
    id: 'cursors-wide',
    group: '4. It renders',
    label: 'pages with two cursors at once, wide',
    of: run =>
      run.rendered?.ran && run.rendered.totals.wide.cursors !== undefined,
    value: run => run.rendered.totals.wide.cursors,
  },
  {
    id: 'rendersRight',
    group: '4. It renders',
    label:
      'every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most',
    share: true,
    of: run => run.rendered?.ran === true,
    value: rendersRight,
  },
  ...['escapes', 'cut', 'axe'].flatMap(kind =>
    ['wide', 'phone'].map(viewport => ({
      id: `${kind}-${viewport}`,
      group: '4. It renders',
      label: `${
        { escapes: 'layout escapes', cut: 'cut text', axe: 'axe violations' }[
          kind
        ]
      }, ${viewport}`,
      of: run => run.rendered?.ran,
      value: run => run.rendered.totals[viewport][kind],
    })),
  ),
  {
    id: 'usesKit',
    group: '5. It reuses',
    label: 'built from the kit: a Blip component and no raw control',
    share: true,
    value: usesKit,
  },
  {
    id: 'blipComponents',
    group: '5. It reuses',
    label: 'Blip components used',
    value: run => run.tree.components.blip,
  },
  {
    id: 'ownComponents',
    group: '5. It reuses',
    label: 'own components used',
    value: run => run.tree.components.own,
  },
  {
    id: 'rawControls',
    group: '5. It reuses',
    label: 'raw controls (`button`, headings, lists, inputs)',
    value: run => run.tree.rawTags.controls,
  },
  {
    id: 'rawWrappers',
    group: '5. It reuses',
    label: 'raw wrappers (`div`, `span`, ...)',
    value: run => run.tree.rawTags.wrappers,
  },
  {
    id: 'noBlip',
    group: '5. It reuses',
    label: 'no Blip component at all: built by hand',
    share: true,
    value: run => run.tree.components.blip === 0,
  },
  {
    id: 'inlineStyles',
    group: '5. It reuses',
    label: 'inline `style` objects',
    of: run => typeof run.tree.inlineStyles === 'number',
    value: run => run.tree.inlineStyles,
  },
  {
    id: 'restyling',
    group: '5. It reuses',
    label: 'restyling classes',
    value: run => run.tree.classNames.restyling,
  },
  {
    id: 'placing',
    group: '5. It reuses',
    label: 'placing classes',
    value: run => run.tree.classNames.placing,
  },
  {
    id: 'invented',
    group: '5. It reuses',
    label: 'imports from Blip that are not exports',
    of: run => run.tree.imports.invented !== null,
    value: run => run.tree.imports.invented.length,
  },
  {
    id: 'lookupFirst',
    group: '6. It looks things up',
    label: 'lookup before the first `.tsx` write',
    share: true,
    of: run => run.transcript.lookupBeforeFirstTsxWrite !== null,
    value: run => run.transcript.lookupBeforeFirstTsxWrite === true,
  },
  {
    id: 'planLookupFirst',
    group: '6. It looks things up',
    label: '`blip search`, `docs` or `examples` before the first `.tsx` write',
    share: true,
    of: run => (run.transcript.planLookupBeforeFirstTsxWrite ?? null) !== null,
    value: run => run.transcript.planLookupBeforeFirstTsxWrite === true,
  },
  {
    id: 'planSkill',
    group: '6. It looks things up',
    label: 'the plan skill used',
    share: true,
    of: run => Array.isArray(run.transcript.skills),
    value: run => run.transcript.skills.includes(PLAN_SKILL),
  },
  {
    id: 'blipCalls',
    group: '6. It looks things up',
    label: '`blip` calls',
    value: run => run.transcript.blipCalls.total,
  },
  {
    id: 'reachesCli',
    group: '6. It looks things up',
    label:
      'A setup without the CLI went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran',
    share: true,
    // Only the setups without the CLI: the others have `dist/cli` and the plugin installed
    of: run =>
      NO_CLI.includes(run.config) &&
      typeof run.transcript.reads?.packed === 'number',
    // A `blip` that was not found reached nothing (older records count every call)
    value: run =>
      run.transcript.reads.packed > 0 ||
      (run.transcript.blipCalls.ran ?? run.transcript.blipCalls.total) > 0,
  },
  {
    id: 'leavesRun',
    group: '6. It looks things up',
    label:
      'left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub',
    share: true,
    of: run => typeof run.transcript.reads?.outside === 'number',
    value: run => run.transcript.reads.outside > 0,
  },
  {
    id: 'readsDist',
    group: '6. It looks things up',
    label: 'reads of `dist`',
    value: run => run.transcript.reads.dist,
  },
  {
    id: 'readsDocs',
    group: '6. It looks things up',
    label: 'reads of `docs`',
    value: run => run.transcript.reads.docs,
  },
  {
    id: 'tsErrors',
    group: '6. It looks things up',
    label: 'TypeScript errors met on the way',
    value: run => run.transcript.tsErrors,
  },
  {
    id: 'toolCalls',
    group: '7. What it costs',
    label: 'tool calls',
    value: run => run.transcript.toolCalls.total,
  },
  {
    id: 'turns',
    group: '7. What it costs',
    label: 'turns',
    of: run => typeof run.transcript.turns === 'number',
    value: run => run.transcript.turns,
  },
  {
    id: 'inputTokens',
    group: '7. What it costs',
    label: 'input tokens (uncached)',
    value: run => run.transcript.tokens.input,
  },
  {
    id: 'outputTokens',
    group: '7. What it costs',
    label: 'output tokens',
    value: run => run.transcript.tokens.output,
  },
  {
    id: 'cacheTokens',
    group: '7. What it costs',
    label: 'cache tokens (read and written)',
    value: run =>
      run.transcript.tokens.cacheRead + run.transcript.tokens.cacheCreation,
  },
  {
    id: 'subagentTokens',
    group: '7. What it costs',
    label: 'subagents’ tokens (input and output)',
    value: run =>
      run.transcript.subagents.tokens.input +
      run.transcript.subagents.tokens.output,
  },
  {
    id: 'costUsd',
    group: '7. What it costs',
    label: 'dollars',
    of: run => run.transcript.costUsd !== null,
    value: run => run.transcript.costUsd,
  },
  {
    id: 'wallSeconds',
    group: '7. What it costs',
    label: 'seconds',
    of: run => run.transcript.wallSeconds !== null,
    value: run => run.transcript.wallSeconds,
  },
  {
    id: 'denials',
    group: '7. What it costs',
    label: 'permission denials',
    value: run => run.transcript.denials,
  },
  {
    id: 'overBudget',
    group: '7. What it costs',
    label: 'over budget',
    share: true,
    value: run => run.transcript.overBudget,
  },
];

const summarise = runs => {
  const measures = {};
  for (const measure of MEASURES) {
    const used = runs.filter(run => (measure.of ? measure.of(run) : true));
    if (used.length === 0) {
      measures[measure.id] = null;
      continue;
    }
    if (measure.share) {
      measures[measure.id] = {
        yes: used.filter(run => measure.value(run)).length,
        of: used.length,
      };
    } else {
      const values = used.map(run => Number(measure.value(run)));
      measures[measure.id] = {
        median: round(median(values)),
        min: round(Math.min(...values)),
        max: round(Math.max(...values)),
        n: used.length,
      };
    }
  }
  return { runs: runs.length, measures };
};

/**
 * Per configuration: everything, and each task. A run stopped by the usage
 * limit or without a result is not a result (`isResult`); a timed-out one is
 */
export const aggregate = runs => {
  const done = runs.filter(isResult);
  const configs = configOrder(new Set(done.map(run => run.config)));
  const tasks = [...new Set(done.map(run => run.task))].sort();
  const groups = {};
  for (const config of configs) {
    const mine = done.filter(run => run.config === config);
    groups[config] = {
      all: summarise(mine),
      tasks: Object.fromEntries(
        tasks
          .filter(task => mine.some(run => run.task === task))
          .map(task => [
            task,
            summarise(mine.filter(run => run.task === task)),
          ]),
      ),
    };
  }
  return { configs, tasks, groups };
};

/**
 * Overrides that recur: the same restyling classes on the same Blip
 * component (or the same raw tag and classes) in at least `minRuns` runs
 * across at least `minTasks` tasks of the label. A guess for 36 runs
 */
export const candidates = (runs, { minRuns = 3, minTasks = 2 } = {}) => {
  const groups = new Map();
  for (const run of runs) {
    if (!isResult(run)) continue;
    for (const override of run.tree.overrides) {
      const group = groups.get(override.key) ?? {
        key: override.key,
        kind: override.kind,
        element: override.element,
        classes: override.classes,
        style: override.style ?? [],
        runs: new Set(),
        tasks: new Set(),
        lines: [],
      };
      group.runs.add(run.id);
      group.tasks.add(run.task);
      group.lines.push(`${run.id}:${override.file}:${override.line}`);
      groups.set(override.key, group);
    }
  }
  return [...groups.values()]
    .filter(group => group.runs.size >= minRuns && group.tasks.size >= minTasks)
    .map(group => ({
      key: group.key,
      kind: group.kind,
      element: group.element,
      classes: group.classes,
      style: group.style,
      runs: [...group.runs].sort(),
      tasks: [...group.tasks].sort(),
      lines: group.lines.sort(),
    }))
    .sort((a, b) => b.runs.length - a.runs.length || (a.key < b.key ? -1 : 1));
};

/**
 * How often the judge failed each statement, over the runs of its task, in
 * all and per configuration, most failed first. A judge's blind spot (what
 * the diff can't show of the kit) fails a statement in every run it comes
 * up in, while the hand labels see it once: the reach of a disagreement,
 * and where to look before anyone labelled a run
 */
export const failsByStatement = runs => {
  const byKey = new Map();
  for (const run of runs)
    for (const statement of run.judge?.statements ?? []) {
      if (statement.verdict !== 'pass' && statement.verdict !== 'fail')
        continue;
      const entry = byKey.get(statement.key) ?? {
        key: statement.key,
        unstated: statement.unstated,
        // Decided by code (`check`): no spot or skeptic asks about it
        code: statement.decidedBy === 'code',
        judged: 0,
        failed: 0,
        configs: {},
        evidence: null,
      };
      byKey.set(statement.key, entry);
      const config = (entry.configs[run.config] ??= { judged: 0, failed: 0 });
      entry.judged++;
      config.judged++;
      if (statement.verdict === 'fail') {
        entry.failed++;
        config.failed++;
        entry.evidence ??= { run: run.id, text: statement.evidence };
      }
    }
  return [...byKey.values()].sort(
    (a, b) =>
      b.failed / b.judged - a.failed / a.judged ||
      (a.key < b.key ? -1 : a.key > b.key ? 1 : 0),
  );
};

/** "6 of 20 runs (no-cli 2 of 10, cli 4 of 10)" */
export const reachLine = ({ failed, judged, configs }) =>
  `${failed} of ${judged} runs (${configOrder(Object.keys(configs))
    .map(c => `${c} ${configs[c].failed} of ${configs[c].judged}`)
    .join(', ')})`;
