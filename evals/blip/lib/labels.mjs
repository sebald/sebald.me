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
export const labelTemplate = ({ rubric, label, run, runDir, files }) => ({
  task: rubric.task,
  label,
  run,
  runFolder: runDir,
  how: 'Set each `pass` to true or false: does the claim hold for this run? Answer from what `look` names (the diff of src/ that `show` prints, or the screenshot) and nothing else. A screenshot is `<name>.png` in ~/.cache/blip-eval/<label>/.screenshots/<run>/, written by a collect that renders (or open the URL on the built app of the run). Do not open the `judge/` folder beside this file before you are done.',
  statements: rubric.statements.map(statement => ({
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

const byKeyAndRun = (a, b) =>
  `${a.key}|${a.run}`.localeCompare(`${b.key}|${b.run}`);

/**
 * What the skeptic asks about: each statement of `highPasses`, on one run
 * per configuration, none `taken` (`key|run` of the random spots: labelled
 * blind already, a doubt there would only cost). Returns `[{ key, id, run }]`,
 * by key and run
 */
export const pickDoubts = (
  runs,
  fails,
  { taken = new Set(), ...options } = {},
) => {
  const seen = new Set();
  return highPasses(runs, fails, options)
    .filter(
      p =>
        !taken.has(`${p.key}|${p.run}`) &&
        !seen.has(`${p.key}|${p.config}`) &&
        seen.add(`${p.key}|${p.config}`),
    )
    .map(({ key, id, run }) => ({ key, id, run }))
    .sort(byKeyAndRun);
};

/**
 * Random spots: the first `count` passes of `highPasses` by their hash that
 * are not `taken` (`key|run` of the random spots already written), so each
 * round picks the next ones. Every pass is as likely as every other, so a
 * statement with more passing runs is picked more often: their share of
 * wrong passes is the share of the judge's passes that are wrong, including
 * where it and the skeptic, the same model, don't know the kit alike
 */
export const pickRandomSpots = (
  runs,
  fails,
  { count = 6, taken = new Set(), ...options },
) =>
  highPasses(runs, fails, options)
    .filter(p => !taken.has(`${p.key}|${p.run}`))
    .slice(0, count)
    .map(({ key, id, run }) => ({ key, id, run }))
    .sort(byKeyAndRun);

/**
 * A spot label's name, `<task>.<statement>.<hash of the run>`: neither the
 * run's id nor a count, whose order would follow the configurations
 */
export const spotName = (key, runId) =>
  `${key.replace('/', '.')}.${hash(runId).slice(0, 6)}`;

/**
 * A spot label: one statement on one run that the judge passed, for a
 * person to answer like a hand label. With `doubt`, the skeptic's; without
 * one, a random spot (`random: true`). `name` is its file's (`spotName`)
 */
export const spotTemplate = ({
  name,
  rubric,
  label,
  run,
  runDir,
  files,
  statementId,
  doubt,
}) => {
  const template = labelTemplate({ rubric, label, run, runDir, files });
  return {
    name,
    ...(doubt ? {} : { random: true }),
    ...template,
    ...(doubt
      ? {
          how: `${template.how} \`doubt\` is what a second, sceptical reading of the judge claimed; check it, don't take it.`,
        }
      : {}),
    statements: template.statements
      .filter(s => s.id === statementId)
      .map(s => (doubt ? { ...s, doubt } : s)),
  };
};

/**
 * Spot labels against what the judge says about the same run and statement
 * in `runs` (the label's latest results), the skeptic's doubts and the
 * random spots apart. Both apart from `compareLabels`: the doubts are
 * picked where the judge may be wrong, so only the random ones are a sample
 * of its passes. A doubted spot a random pick landed on counts in both
 */
export const compareSpots = (spotFiles, runs) => {
  const tally = () => ({ compared: 0, agreed: 0, wrong: [] });
  const out = {
    doubted: tally(),
    random: tally(),
    unlabelled: [],
    unjudged: [],
  };
  for (const spot of spotFiles) {
    const [statement] = spot.statements;
    const key = `${spot.task}/${statement.id}`;
    if (typeof statement.pass !== 'boolean') {
      out.unlabelled.push(spot.name);
      continue;
    }
    const answer = runs
      .find(run => run.id === spot.run)
      ?.judge?.statements?.find(s => s.key === key);
    if (answer?.verdict !== 'pass' && answer?.verdict !== 'fail') {
      out.unjudged.push(spot.name);
      continue;
    }
    const judge = answer.verdict === 'pass';
    const kinds = [
      ...(statement.doubt || !spot.random ? [out.doubted] : []),
      ...(spot.random ? [out.random] : []),
    ];
    for (const kind of kinds) {
      kind.compared++;
      if (statement.pass === judge) kind.agreed++;
      else
        kind.wrong.push({
          key,
          name: spot.name,
          mine: statement.pass,
          judge,
          evidence: answer.evidence,
          doubt: statement.doubt,
        });
    }
  }
  return out;
};
