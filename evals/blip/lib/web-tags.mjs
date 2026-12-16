// Reads a label's runs by how the rules stand to web habits (`web` in the
// sidecars: contradicts, aligns, neutral). Pure; `web-tags.mjs` loads the
// files. What is read and how was fixed before the first reading
// (docs/blip-harness/tasks/web-tags.md), per group of rules, never per rule.

import { isResult } from './aggregate.mjs';
import { against, BASELINE } from './compare.mjs';

export const GROUPS = ['contradicts', 'aligns', 'neutral'];

/** From the rule a habit breaks to the one a habit meets */
const WEAKEST = ['contradicts', 'neutral', 'aligns'];

const RULE_ID = /\b[CPATFX]-[A-Z][A-Z0-9]*(?:-[A-Z][A-Z0-9]*)*-\d+\b/g;

/**
 * The group of each kit statement, by its key (`task/id`): that of the rules
 * its note and text name, and where they differ the weakest one's: a statement
 * fails with any of its rules, so a habit meets it only when a habit meets
 * them all. `agree` is whether they have one tag. `none` when it names no
 * rule. `rubrics` are the ones the label ran on, `tags` the rules' `web` by id
 */
export const groupStatements = (rubrics, tags) => {
  const statements = new Map();
  for (const { task, statements: list } of rubrics)
    for (const statement of list) {
      if (statement.kind !== 'kit') continue;
      const text = `${statement.note ?? ''} ${statement.text}`;
      const rules = [...new Set(text.match(RULE_ID))].filter(id => tags[id]);
      const groups = WEAKEST.filter(g => rules.some(id => tags[id] === g));
      statements.set(`${task}/${statement.id}`, {
        rules,
        group: groups[0] ?? 'none',
        agree: groups.length === 1,
      });
    }
  return statements;
};

const answered = (run, statements, group) =>
  (run.judge?.statements ?? []).filter(
    s =>
      (s.verdict === 'pass' || s.verdict === 'fail') &&
      statements.get(s.key)?.group === group,
  );

const share = list =>
  (100 * list.filter(s => s.verdict === 'pass').length) / list.length;

/** The % of a group's kit statements a run passed */
const statementShare = (statements, group) => ({
  id: `statements-${group}`,
  percent: true,
  of: run => answered(run, statements, group).length > 0,
  value: run => share(answered(run, statements, group)),
});

/** The % of a group's rules with a check that `validate` found unbroken in a run */
const checkShare = (checked, tags, group) => {
  const rules = checked.filter(id => tags[id] === group);
  return {
    id: `checks-${group}`,
    percent: true,
    of: run => rules.length > 0 && run.validate?.ran === true,
    value: run =>
      (100 * rules.filter(id => !run.validate.byRule[id]).length) /
      rules.length,
  };
};

/** One measure less another, on runs that have both */
const less = (a, b) => ({
  id: `${a.id}-less-${b.id}`,
  percent: true,
  of: run => a.of(run) && b.of(run),
  value: run => a.value(run) - b.value(run),
});

const mean = (runs, measure) => {
  const of = runs.filter(measure.of);
  return of.length === 0
    ? null
    : of.reduce((sum, run) => sum + measure.value(run), 0) / of.length / 100;
};

/** A measure against 0 in one configuration: the same bootstrap, against runs of 0 */
const againstZero = (runs, measure, config, options) =>
  against(
    runs
      .filter(run => run.config === config && measure.of(run))
      .flatMap(run => [
        { config: 'is', task: run.task, n: measure.value(run) },
        { config: 'zero', task: run.task, n: 0 },
      ]),
    { id: measure.id, percent: true, value: run => run.n },
    { ...options, config: 'is', baseline: 'zero' },
  );

const readSource = (runs, configs, measures, options) => {
  const gap = less(measures.contradicts, measures.aligns);
  const others = configs.filter(config => config !== BASELINE);
  const compare = measure =>
    others.map(config => against(runs, measure, { ...options, config }));
  return {
    rates: GROUPS.map(group => ({
      group,
      byConfig: configs.map(config =>
        mean(
          runs.filter(run => run.config === config),
          measures[group],
        ),
      ),
      gains: compare(measures[group]),
    })),
    // The prediction: below 0 in no-cli, and above 0 in each gain
    gap: againstZero(runs, gap, BASELINE, options),
    gapGains: compare(gap),
  };
};

/**
 * `rules` are `rules.json`'s. The statements decide; `validate`'s checks are
 * read beside them. A run that timed out has no answers and is left out of
 * the statements
 */
export const readWebTags = ({ runs, rules, rubrics, samples }) => {
  const tags = Object.fromEntries(rules.map(rule => [rule.id, rule.web]));
  const statements = groupStatements(rubrics, tags);
  const checked = rules.filter(rule => rule.check).map(rule => rule.id);
  const results = runs.filter(isResult);
  const present = new Set(results.map(run => run.config));
  const configs = [
    BASELINE,
    ...[...present].filter(config => config !== BASELINE).sort(),
  ];
  const options = { level: 0.95, ...(samples && { samples }) };
  const by = make => Object.fromEntries(GROUPS.map(g => [g, make(g)]));

  const agreeing = new Map([...statements].filter(([, s]) => s.agree));
  const inStatements = new Set([...statements.values()].flatMap(s => s.rules));
  const keys = group =>
    [...statements].filter(([, s]) => s.group === group).map(([key]) => key);
  return {
    configs,
    tags: by(g => rules.filter(rule => rule.web === g).length),
    statements: {
      keys: Object.fromEntries(
        [...GROUPS, 'none'].map(group => [group, keys(group)]),
      ),
      ...readSource(
        results,
        configs,
        by(g => statementShare(statements, g)),
        options,
      ),
    },
    /** Only the statements whose rules have one tag */
    agreeing: {
      count: by(g => keys(g).filter(key => agreeing.has(key)).length),
      ...readSource(
        results,
        configs,
        by(g => statementShare(agreeing, g)),
        options,
      ),
    },
    checks: {
      count: by(g => checked.filter(id => tags[id] === g).length),
      ...readSource(
        results,
        configs,
        by(g => checkShare(checked, tags, g)),
        options,
      ),
    },
    /** Rules nothing here reads, by group */
    unread: by(g =>
      rules
        .filter(
          rule => rule.web === g && !rule.check && !inStatements.has(rule.id),
        )
        .map(rule => rule.id),
    ),
  };
};

const percent = n => (n === null ? 'none' : `${Math.round(100 * n)}%`);
const signed = n => `${n < 0 ? '−' : '+'}${Math.abs(Math.round(100 * n))}`;
const interval = r =>
  r === null
    ? 'no task has both'
    : `${signed(r.diff)} pp (${signed(r.low)} to ${signed(r.high)}; ${r.byTask.length} tasks)`;

/** Whether an interval is clear of 0 on the side the prediction names */
export const holds = (result, side) =>
  result === null
    ? 'not read'
    : (side < 0 ? result.high < 0 : result.low > 0)
      ? 'yes'
      : (side < 0 ? result.low > 0 : result.high < 0)
        ? 'no, the other way'
        : 'not shown';

const table = (read, configs) => {
  const others = configs.slice(1);
  return [
    `| Rules | ${configs.map(c => `\`${c}\``).join(' | ')} | ${others.map(c => `Gain of \`${c}\``).join(' | ')} |`,
    `| --- |${' ---: |'.repeat(configs.length + others.length)}`,
    ...read.rates.map(
      ({ group, byConfig, gains }) =>
        `| ${group} | ${byConfig.map(percent).join(' | ')} | ${gains.map(interval).join(' | ')} |`,
    ),
  ].join('\n');
};

const prediction = (read, configs) =>
  [
    '| Prediction | Contradicts less aligns | Holds |',
    '| --- | ---: | --- |',
    `| \`${BASELINE}\` passes fewer | ${interval(read.gap)} | ${holds(read.gap, -1)} |`,
    ...read.gapGains.map(
      (gain, i) =>
        `| \`${configs[i + 1]}\` gains more | ${interval(gain)} | ${holds(gain, 1)} |`,
    ),
  ].join('\n');

export const webTagsMarkdown = (label, read) => {
  const { configs, statements, agreeing, checks, unread } = read;
  const list = ids => ids.map(id => `\`${id}\``).join(', ') || 'none';
  return `${[
    `# Web tags: ${label}`,
    'Written by `node evals/blip/web-tags.mjs`. What is read, and the prediction, were fixed before the first reading ([`web-tags`](../../../../docs/blip-harness/tasks/web-tags.md)). Per group of rules, never per rule; a secondary measure, deciding nothing. Intervals are 95%, from the bootstrap over tasks, then runs.',
    '## Kit statements',
    'The mean share of a group’s kit statements a run passed. A statement belongs to the group of the rules it names; where their tags differ, to the weakest one’s (contradicts, then neutral, then aligns), since it fails with any of them.',
    table(statements, configs),
    prediction(statements, configs),
    `Statements per group: ${GROUPS.map(g => `${g} ${statements.keys[g].length}`).join(', ')}. Naming no rule (${statements.keys.none.length}): ${list(statements.keys.none)}.`,
    '### Only statements whose rules have one tag',
    table(agreeing, configs),
    prediction(agreeing, configs),
    `Statements per group: ${GROUPS.map(g => `${g} ${agreeing.count[g]}`).join(', ')}.`,
    '## `validate` checks',
    'The mean share of a group’s checked rules with no finding in a run. Most checks have nothing to find in most runs, so the shares sit near 100%; the groups’ checks differ in what they can find, so read a gain within a group, not one group’s share against another’s.',
    table(checks, configs),
    `Rules with a check: ${GROUPS.map(g => `${g} ${checks.count[g]}`).join(', ')}.`,
    '## Rules not read',
    `No check, and no statement names them: ${GROUPS.map(g => `${g} ${unread[g].length} of ${read.tags[g]}`).join(', ')}.`,
    ...GROUPS.map(g => `- ${g}: ${list(unread[g])}`),
  ].join('\n\n')}\n`;
};
