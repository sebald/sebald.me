#!/usr/bin/env node
// The judge's agreement with hand labels (eval-judge's first criterion).
//
//   node evals/blip/labels.mjs init    [--label day-zero]   pick the runs, write labels/<label>/<task>.json
//   node evals/blip/labels.mjs show <task> [--label …]      print what to read for one task's run
//   node evals/blip/labels.mjs judge   [--label day-zero]   the judge answers the labelled runs,
//                                                           kept apart in labels/<label>/judge/<task>.json
//   node evals/blip/labels.mjs compare [--label day-zero]   agreement, once the labels are filled in
//   node evals/blip/labels.mjs serve   [--label day-zero]   label in the browser (http://127.0.0.1:4317)
//   node evals/blip/labels.mjs skeptic [--label …] [--dry]  a sceptical second reading of what the judge
//                                                           passes almost always; its doubts become spot
//                                                           labels in labels/<label>/spot/
//   node evals/blip/labels.mjs spot    [--label …] [--count 6]  random spot labels of what the judge passes
//                                                           almost always: how often it passes wrongly
//   node evals/blip/labels.mjs spot --split [--label …] [--count 6]  random spot labels, passes and fails,
//                                                           of statements where the runs split (10 to 90% pass)
//   node evals/blip/labels.mjs serve --spot [--label …]     label the spots in the browser
//   node evals/blip/labels.mjs second [--label …] [--dry]   a second model (--second-model, Sonnet) reads the
//                                                           judge's statements on one run per task and
//                                                           configuration; where the two differ it writes a
//                                                           settle label in labels/<label>/settle/; with
//                                                           --round <folder>, every pass the judge decided
//                                                           and the round's spots, in <folder>-second/ and
//                                                           <folder>-settle/ (`serve --settle --round …`)
//   node evals/blip/labels.mjs serve --settle [--label …]   settle those in the browser
//   node evals/blip/labels.mjs recheck [--label …]          once the spots are answered: those that differ from the
//                                                           judge, mixed with some that don't, to answer once more
//                                                           in labels/<label>/recheck/; spot/ keeps the first answers
//   node evals/blip/labels.mjs serve --recheck [--label …]  answer those in the browser
//   node evals/blip/labels.mjs round --round <folder> [--label …]  a round of its own (the sweep's second
//                                                           judge check): per configuration 10 kit and 5
//                                                           feature passes of the judge, and every fail in
//                                                           no-cli, as spot labels in labels/<label>/<folder>/;
//                                                           `serve --spot`, `recheck`, `serve --recheck` and
//                                                           `compare` take the same --round (its second look in
//                                                           <folder>-recheck/). Outside what `collect` reads
//   node evals/blip/labels.mjs round --code --round <folder> [--label …]  the same for what code decides
//                                                           (`decidedBy: 'code'`): per configuration passes
//                                                           and fails (CODE_QUOTA), answered blind like the
//                                                           judge's round
//   node evals/blip/labels.mjs round --cold --round cold [--label …]  four-arm's cold round: 10 statements
//                                                           per configuration, whoever decided them, by a
//                                                           hash, answered before either check
//   node evals/blip/labels.mjs serve --mix four-arm,four-arm-5-6 --round <folder> | --settle
//                                                           several labels' rounds on one page, blind to
//                                                           label and setup; cold first, then code-check,
//                                                           then settling (it refuses another order)
//
// Each label's hand labels are a folder of their own, so one label's check
// never reads another's
//
// `judge` spends the Claude subscription (about 30 questions), `second` too
// (about 90 questions, one per judge statement of 20 runs), `skeptic` too
// (about two questions per statement the judge passes almost always; `--dry`
// counts them and asks nothing).

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { findRuns, latestResults } from './collect.mjs';
import { failsByStatement, reachLine } from './lib/aggregate.mjs';
import {
  DEFAULT_MODEL,
  judgeClaudeVersion,
  judgeRuns,
  wrongJudgeClaude,
  JudgeStopped,
  loadPrompt,
  rubricOfTask,
  stampOfTask,
  srcDiff,
} from './lib/judge.mjs';
import { serveLabels } from './lib/label-server.mjs';
import {
  compareSpots,
  labelTemplate,
  pickDoubts,
  pickRandomSpots,
  pickRechecks,
  pickCodeRound,
  CODE_QUOTAS,
  codeAnswered,
  pickColdRound,
  secondDisagreements,
  secondStatements,
  pickRound,
  mixName,
  FOUR_ARM_CODE_QUOTA,
  recheckTemplate,
  pickSplitSpots,
  pickRun,
  pickSecondRuns,
  readAgreement,
  readJsonFiles,
  readSecondAgreement,
  secondFileName,
  settleName,
  settleTemplate,
  spotName,
  spotTemplate,
  wrongRatePercent,
} from './lib/labels.mjs';
import { LADDER_RULE, ruleFor, runRuleFor } from './lib/rule.mjs';
import { changedLines } from './lib/tree.mjs';
import { isLabelName } from './run-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// The second reading's model: another than the judge's, so it doesn't share its blind spots
const SECOND_MODEL = 'claude-sonnet-5-5';
const TASKS = join(HERE, 'tasks');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const writeJson = (path, value) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
};
const tilde = path => path.replace(homedir(), '~');

const main = async () => {
  const {
    positionals: [command, arg],
    values,
  } = parseArgs({
    allowPositionals: true,
    options: {
      label: { type: 'string', default: 'day-zero' },
      cache: { type: 'string' },
      model: { type: 'string' },
      force: { type: 'boolean' },
      spot: { type: 'boolean' },
      split: { type: 'boolean' },
      dry: { type: 'boolean' },
      settle: { type: 'boolean' },
      recheck: { type: 'boolean' },
      round: { type: 'string' },
      code: { type: 'boolean' },
      cold: { type: 'boolean' },
      mix: { type: 'string' },
      'second-model': { type: 'string', default: SECOND_MODEL },
      'max-usd': { type: 'string', default: '4' },
      count: { type: 'string', default: '6' },
      port: { type: 'string', default: '4317' },
    },
  });
  const cache = values.cache ?? join(homedir(), '.cache', 'blip-eval');
  if (!isLabelName(values.label))
    throw new Error(`--label must be letters, digits, ".", "_" and "-"`);
  const labelDir = join(cache, values.label);
  const LABELS = join(HERE, 'labels', values.label);
  // A round of its own keeps its spots and second look apart from `spot/`,
  // which `collect` reads for the label's rule
  const FIXED = ['spot', 'recheck', 'second', 'settle', 'judge'];
  if (
    values.round !== undefined &&
    (!isLabelName(values.round) ||
      FIXED.some(
        name => values.round === name || values.round.startsWith(`${name}-`),
      ))
  )
    throw new Error(
      `--round must be letters, digits, ".", "_" and "-", and none of ${FIXED.join(', ')}`,
    );
  const SPOTS = join(LABELS, values.round ?? 'spot');
  // A round's second reading and its settle labels are its own too
  const SECOND = join(
    LABELS,
    values.round ? `${values.round}-second` : 'second',
  );
  const SETTLE = join(
    LABELS,
    values.round ? `${values.round}-settle` : 'settle',
  );
  const RECHECK = join(
    LABELS,
    values.round ? `${values.round}-recheck` : 'recheck',
  );
  const labelFiles = () => readJsonFiles(LABELS);
  const latestRuns = () => {
    const latest = latestResults(values.label);
    return latest
      ? { latest, runs: readJson(join(latest, 'results.json')).runs }
      : {};
  };
  const model = values.model ?? DEFAULT_MODEL;
  const stampOf = stampOfTask(TASKS, model);
  const rubrics = {};
  const rubricFor = task => (rubrics[task] ??= rubricOfTask(TASKS, task));
  // The latest results, what the judge passes almost always in them, the
  // hand-labelled run of each task, and the label's runs on disk: what
  // `skeptic` and `spot` pick from
  const highPassInput = () => {
    const { latest, runs } = latestRuns();
    if (!latest)
      throw new Error(
        `No results/<date>-${values.label}/ to find what the judge passes in: collect first`,
      );
    return {
      latest,
      runs,
      // What code decides is not the judge's to check: by the rubric's
      // `check`, since results from before the checks don't say
      fails: failsByStatement(runs).filter(f => {
        const [task, id] = f.key.split('/');
        return (
          !f.code &&
          !rubricFor(task).rubric.statements.find(s => s.id === id)?.check
        );
      }),
      labelled: Object.fromEntries(labelFiles().map(f => [f.task, f.run])),
      onDisk: new Map(findRuns(labelDir).runs.map(run => [run.id, run])),
    };
  };
  const runOnDisk = (onDisk, id) => {
    const run = onDisk.get(id);
    if (!run) throw new Error(`${id} is not in ${labelDir}`);
    return run;
  };
  // The files a run changed, once per run
  const changed = new Map();
  const changedFiles = run => {
    if (!changed.has(run.id))
      changed.set(run.id, [...changedLines(run.dir).keys()].sort());
    return changed.get(run.id);
  };
  // A spot already written keeps its label: false when it exists
  const writeSpot = ({
    run,
    key,
    id,
    doubt,
    split = false,
    round = false,
    code = false,
  }) => {
    const name = spotName(key, run.id, {
      random: !doubt && !split && !round,
      split,
      round,
    });
    const path = join(SPOTS, `${name}.json`);
    if (existsSync(path)) return false;
    writeJson(
      path,
      spotTemplate({
        name,
        rubric: rubricFor(run.task).rubric,
        label: values.label,
        run: run.id,
        runDir: tilde(run.dir),
        files: changedFiles(run),
        statementId: id,
        doubt,
        split,
        round,
        code,
      }),
    );
    return true;
  };

  if (command === 'init') {
    const { runs } = findRuns(labelDir);
    const tasks = [...new Set(runs.map(run => run.task))].sort();
    for (const task of tasks) {
      const path = join(LABELS, `${task}.json`);
      if (existsSync(path) && !values.force)
        throw new Error(`${path} exists; --force overwrites the labels`);
      const mine = runs.filter(run => run.task === task);
      const runId = pickRun(
        mine.map(run => ({ id: run.id, chars: srcDiff(run.dir).length })),
      );
      const run = mine.find(r => r.id === runId);
      const { rubric } = rubricFor(task);
      const files = changedFiles(run);
      writeJson(
        path,
        labelTemplate({
          rubric,
          label: values.label,
          run: runId,
          runDir: tilde(run.dir),
          files,
        }),
      );
      console.log(`${task}: ${runId}`);
    }
    return;
  }

  if (command === 'show') {
    const labels = readJson(join(LABELS, `${arg}.json`));
    const run = findRuns(join(cache, labels.label)).runs.find(
      r => r.id === labels.run,
    );
    console.log(
      `# ${labels.task}: ${labels.run}\n\nTicket: evals/blip/tasks/${labels.task}/task.md\nRun folder: ${tilde(run.dir)}\n`,
    );
    console.log(srcDiff(run.dir));
    return;
  }

  if (command === 'serve' && values.mix) {
    // Several labels' rounds on one page, blind to label, model and setup
    // (four-arm.md, "Replication on Sonnet 5.6"), in a fixed order: every
    // cold round answered before a code round is served, every code round
    // before settling
    const labels = values.mix.split(',');
    if (labels.length < 2 || !labels.every(isLabelName))
      throw new Error('--mix takes two or more labels, comma-separated');
    if (!values.settle && !values.round)
      throw new Error('`serve --mix` takes --round <folder> or --settle');
    const folder = values.settle
      ? values.round
        ? `${values.round}-settle`
        : 'settle'
      : values.round;
    const answered = name =>
      labels.every(label => {
        const files = readJsonFiles(join(HERE, 'labels', label, name));
        return (
          files.length > 0 &&
          files.every(f => f.statements.every(s => typeof s.pass === 'boolean'))
        );
      });
    const before = values.settle
      ? ['cold', 'code-check']
      : values.round === 'cold'
        ? []
        : ['cold'];
    const open = before.filter(name => !answered(name));
    if (open.length)
      throw new Error(
        `Answer ${open.join(' and ')} of ${labels.join(' and ')} first (\`serve --mix … --round ${open[0]}\`)`,
      );
    const sources = labels.map(label => {
      const dir = join(HERE, 'labels', label, folder);
      const runs = findRuns(join(cache, label)).runs;
      const latest = latestResults(label);
      const results = latest ? readJson(join(latest, 'results.json')).runs : [];
      return {
        dir,
        labelDir: join(cache, label),
        runDirOf: id => {
          const run = runs.find(r => r.id === id);
          if (!run) throw new Error(`${id} is not in ${label}`);
          return run.dir;
        },
        kitOf: id =>
          results.find(r => r.id === id)?.tree?.components?.blipInTree ?? null,
        rename: name => mixName(label, name),
      };
    });
    if (!sources.some(source => readJsonFiles(source.dir).length))
      throw new Error(`Nothing in ${folder}/ of ${labels.join(' or ')}`);
    const port = Number(values.port);
    serveLabels({
      sources,
      tasksDir: TASKS,
      diffOf: srcDiff,
      explain: readJson(join(HERE, 'explain.json')),
      port,
    });
    console.log(
      `Labelling ${folder}/ of ${labels.length} labels, mixed, at http://127.0.0.1:${port} (Ctrl-C to stop)`,
    );
    return;
  }

  if (command === 'serve') {
    const dir = values.recheck
      ? RECHECK
      : values.settle
        ? SETTLE
        : values.spot
          ? SPOTS
          : LABELS;
    if (!readJsonFiles(dir).length)
      throw new Error(
        values.recheck
          ? 'No labels to look at again: run `recheck` first'
          : values.settle
            ? 'No settle labels: run `second` first'
            : values.spot
              ? 'No spot labels: run `skeptic` first'
              : 'No labels: run `init` first',
      );
    const { runs } = findRuns(labelDir);
    const port = Number(values.port);
    // The round's results, for each run's kit parts (none before a collect)
    const results = latestRuns().runs ?? [];
    serveLabels({
      dir,
      labelDir,
      tasksDir: TASKS,
      diffOf: srcDiff,
      runDirOf: id => {
        const run = runs.find(r => r.id === id);
        if (!run) throw new Error(`${id} is not in ${labelDir}`);
        return run.dir;
      },
      kitOf: id =>
        results.find(r => r.id === id)?.tree?.components?.blipInTree ?? null,
      explain: readJson(join(HERE, 'explain.json')),
      port,
    });
    console.log(
      `Labelling ${values.label}${values.spot ? "'s spots" : ''} at http://127.0.0.1:${port} (Ctrl-C to stop)`,
    );
    return;
  }

  if (command === 'judge') {
    const files = labelFiles();
    if (!files.length) throw new Error('No labels: run `init` first');
    const { runs } = findRuns(labelDir);
    const picked = files.map(f => {
      const run = runs.find(r => r.id === f.run);
      if (!run) throw new Error(`${f.run} is not in ${labelDir}`);
      return run;
    });
    const judged = await judgeRuns({
      runs: picked,
      label: values.label,
      rubricOf: rubricFor,
      labelDir,
      judgeDir: join(labelDir, '.judge'),
      parallel: 2,
      maxCostUsd: 5,
      askOptions: { model },
      onAnswer: ({ run, record, cached }) =>
        console.error(
          `${run.id} ${record.key}: ${record.verdict}${cached ? ' (cached)' : ` ($${(record.costUsd ?? 0).toFixed(3)})`}`,
        ),
    });
    let cost = 0;
    for (const file of files) {
      const record = judged[file.run];
      cost += record.costUsd;
      writeJson(join(LABELS, 'judge', `${file.task}.json`), {
        task: file.task,
        run: file.run,
        model: record.model,
        stamp: stampOf(file.task),
        statements: record.statements,
      });
    }
    console.log(
      `Judged ${files.length} runs, ${files.reduce((n, f) => n + f.statements.length, 0)} statements, about $${cost.toFixed(2)}`,
    );
    return;
  }

  if (command === 'second') {
    const maxUsd = Number(values['max-usd']);
    if (!Number.isFinite(maxUsd) || maxUsd < 0)
      throw new Error(
        `--max-usd must be a number of dollars, not ${values['max-usd']}`,
      );
    const secondModel = values['second-model'];
    if (secondModel === model)
      throw new Error(
        `--second-model is the judge's model (${model}): a second reading needs another`,
      );
    const claudeVersion = judgeClaudeVersion();
    const wrongClaude = wrongJudgeClaude(
      runRuleFor(values.label),
      claudeVersion,
    );
    if (wrongClaude && !values.dry) throw new Error(wrongClaude);
    const { latest, runs: results } = latestRuns();
    if (!latest)
      throw new Error(
        `No results/<date>-${values.label}/ with the judge's answers: collect --judge first`,
      );
    const { runs } = findRuns(labelDir);
    // The statements the judge answers: not what code decides (`check`)
    const judgeOnly = task =>
      rubricFor(task).rubric.statements.filter(s => !s.check);
    // With --round, every pass the judge decided in the results and every
    // statement of the round's spots (the owner's answers then say how many of
    // the judge's mistakes the second reading catches); otherwise one run
    // per task and configuration, every statement the judge answers
    // The first round's spots too: more answers of the owner to check it with
    // Ladder's: every kit verdict of every run, code's and the judge's, passes
    // and fails, since its decision is read on the corrected verdicts and a
    // correction read in one direction or in some setups only would bias it
    const ladderRule = runRuleFor(values.label);
    const everyRun = ladderRule?.codeCheck === 'second' && !values.round;
    const roundSpots = values.round
      ? [...readJsonFiles(SPOTS), ...readJsonFiles(join(LABELS, 'spot'))]
      : [];
    if (values.round && !readJsonFiles(SPOTS).length)
      throw new Error(
        `No spots in ${relative(HERE, SPOTS)}/: run \`round\` first`,
      );
    const askedIds = run => {
      const answered =
        results.find(r => r.id === run.id)?.judge?.statements ?? [];
      const ids = new Set(
        answered
          .filter(s =>
            everyRun
              ? s.kind === 'kit' &&
                (s.verdict === 'pass' || s.verdict === 'fail')
              : s.decidedBy !== 'code' && s.verdict === 'pass',
          )
          .map(s => s.id),
      );
      for (const spot of roundSpots)
        if (spot.run === run.id) ids.add(spot.statements[0].id);
      return ids;
    };
    const statementsOf = run =>
      values.round || everyRun
        ? secondStatements(rubricFor(run.task).rubric.statements, askedIds(run))
        : judgeOnly(run.task);
    const picked =
      values.round || everyRun
        ? runs
            .filter(run => statementsOf(run).length > 0)
            .sort((a, b) => (a.id < b.id ? -1 : 1))
        : pickSecondRuns(
            runs.map(run => ({
              id: run.id,
              task: run.task,
              config: run.config,
              chars: srcDiff(run.dir).length,
            })),
          ).map(id => runs.find(run => run.id === id));
    for (const run of picked) {
      const answered = results.find(r => r.id === run.id)?.judge?.statements;
      if (!answered)
        throw new Error(
          `${run.id} has no judge answers in ${relative(HERE, latest)}: collect --judge first`,
        );
    }
    const questions = picked.reduce(
      (n, run) => n + statementsOf(run).length,
      0,
    );
    // Answered before (same run and statement) in the cache: asked again only
    // when the question changed since
    const cachedBefore = picked.reduce(
      (n, run) =>
        n +
        statementsOf(run).filter(s =>
          existsSync(join(labelDir, '.second', run.id, `${s.id}.json`)),
        ).length,
      0,
    );
    console.log(
      everyRun
        ? `${questions} questions to ${secondModel}: every kit verdict, code's and the judge's, passes and fails, in every setup, on ${picked.length} runs; ${cachedBefore} answered before in the cache`
        : values.round
          ? `${questions} questions to ${secondModel}: every pass the judge decided and the ${roundSpots.length} spots of ${values.round}/ and spot/, on ${picked.length} runs; ${cachedBefore} answered before in the cache`
          : `${questions} questions to ${secondModel}: the judge's statements on ${picked.length} runs, one per task and configuration (${picked.map(r => r.id).join(', ')})`,
    );
    if (values.dry) return;
    let spent = 0;
    const judged = await judgeRuns({
      runs: picked,
      label: values.label,
      rubricOf: (task, run) => {
        const { rubric, ticket } = rubricFor(task);
        return {
          ticket,
          rubric: { ...rubric, statements: statementsOf(run) },
        };
      },
      labelDir,
      judgeDir: join(labelDir, '.second'),
      prompt: loadPrompt(),
      parallel: 2,
      maxCostUsd: maxUsd,
      askOptions: { model: secondModel },
      onAnswer: ({ run, record, cached }) => {
        if (!cached) spent += record.costUsd ?? 0;
        console.error(
          `${run.id} ${record.key}: ${record.verdict}${cached ? ' (cached)' : ` ($${(record.costUsd ?? 0).toFixed(3)})`}`,
        );
      },
    }).catch(error => {
      throw error instanceof JudgeStopped
        ? new Error(
            `The second reading stopped at --max-usd ${maxUsd} (about $${error.spent.toFixed(2)} asked). Its answers so far are cached: run it again with a higher --max-usd to go on`,
          )
        : error;
    });
    const byCode = codeAnswered(judged);
    if (byCode.length)
      throw new Error(
        `Code answered ${byCode.length} questions of the second reading (${byCode.slice(0, 3).join(', ')}): a second reading is the second model's`,
      );
    // The judge that answered the results: the model it names
    const resultsModel =
      results.find(r => r.judge?.model)?.judge.model ?? model;
    const judgeStampOf = stampOfTask(TASKS, resultsModel);
    let settles = 0;
    for (const run of picked) {
      const answered = results.find(r => r.id === run.id).judge.statements;
      const statements = judged[run.id].statements.map(second => {
        const judge = answered.find(a => a.id === second.id);
        return {
          id: second.id,
          judge: judge
            ? { verdict: judge.verdict, evidence: judge.evidence }
            : null,
          second: { verdict: second.verdict, evidence: second.evidence },
        };
      });
      writeJson(join(SECOND, secondFileName(run.id)), {
        task: run.task,
        run: run.id,
        judgeModel: resultsModel,
        judgeStamp: judgeStampOf(run.task),
        secondModel,
        claudeVersion,
        statements,
      });
      const disagreed = new Set(
        secondDisagreements(answered, judged[run.id].statements),
      );
      for (const s of statements) {
        if (!disagreed.has(s.id)) continue;
        const name = settleName(`${run.task}/${s.id}`, run.id);
        const path = join(SETTLE, `${name}.json`);
        // A settle label already answered stays as it is
        if (existsSync(path)) continue;
        writeJson(
          path,
          settleTemplate({
            name,
            rubric: rubricFor(run.task).rubric,
            label: values.label,
            run: run.id,
            runDir: tilde(run.dir),
            files: changedFiles(run),
            statementId: s.id,
            readings: [s.judge, s.second],
          }),
        );
        settles++;
      }
    }
    const result = readSecondAgreement(LABELS, judgeStampOf, {
      second: relative(LABELS, SECOND),
      settle: relative(LABELS, SETTLE),
    });
    console.log(
      `The two readings agree on ${result.readingsAgreed} of ${result.compared} statements; ${settles} new settle labels in ${relative(HERE, SETTLE)}/ (answer them with \`serve --settle\`). About $${spent.toFixed(2)} asked`,
    );
    return;
  }

  if (command === 'skeptic') {
    const maxUsd = Number(values['max-usd']);
    if (!Number.isFinite(maxUsd) || maxUsd < 0)
      throw new Error(
        `--max-usd must be a number of dollars, not ${values['max-usd']}`,
      );
    const { latest, runs, fails, labelled, onDisk } = highPassInput();
    const picks = pickDoubts(runs, fails, { labelled });
    const statements = new Set(picks.map(p => p.key)).size;
    console.log(
      `${picks.length} questions: ${statements} statements the judge passes in at least 90% of the runs of ${relative(HERE, latest)}, one run per configuration`,
    );
    // Every picked run must be on disk before anything is asked
    const byRun = new Map();
    for (const pick of picks) {
      const run = runOnDisk(onDisk, pick.run);
      byRun.set(run, [...(byRun.get(run) ?? []), pick.id]);
    }
    if (values.dry) return;
    let spent = 0;
    const judged = await judgeRuns({
      runs: [...byRun.keys()],
      label: values.label,
      rubricOf: (task, run) => {
        const { rubric, ticket } = rubricFor(task);
        const only = byRun.get(run);
        return {
          ticket,
          rubric: {
            ...rubric,
            statements: rubric.statements.filter(s => only.includes(s.id)),
          },
        };
      },
      labelDir,
      judgeDir: join(labelDir, '.skeptic'),
      prompt: loadPrompt(join(HERE, 'skeptic.md')),
      parallel: 2,
      maxCostUsd: maxUsd,
      askOptions: { model },
      onAnswer: ({ run, record, cached }) => {
        if (!cached) spent += record.costUsd ?? 0;
        console.error(
          `${run.id} ${record.key}: ${record.verdict}${cached ? ' (cached)' : ` ($${(record.costUsd ?? 0).toFixed(3)})`}`,
        );
      },
    }).catch(error => {
      throw error instanceof JudgeStopped
        ? new Error(
            `The skeptic stopped at --max-usd ${maxUsd} (about $${error.spent.toFixed(2)} asked). Its answers so far are cached: run it again with a higher --max-usd to go on`,
          )
        : error;
    });
    const tally = { fail: 0, error: 0, skipped: 0 };
    let written = 0;
    for (const run of byRun.keys()) {
      for (const answer of judged[run.id].statements) {
        if (answer.verdict in tally) tally[answer.verdict]++;
        if (answer.verdict !== 'fail') continue;
        console.log(`\n${answer.key} (${run.id}): ${answer.evidence}`);
        if (
          writeSpot({
            run,
            key: answer.key,
            id: answer.id,
            doubt: answer.evidence,
          })
        )
          written++;
      }
    }
    console.log(
      `\nThe skeptic doubts ${tally.fail} of ${picks.length} judge passes, about $${spent.toFixed(2)} asked; ${written} new spot labels in ${relative(HERE, SPOTS)}/ (label them with \`serve --spot\`). A doubt is no wrong pass until a spot label says so`,
    );
    if (tally.error || tally.skipped)
      console.log(
        `${tally.error} not answered (an error is not cached: run again to ask them), ${tally.skipped} skipped (no screenshot)`,
      );
    return;
  }

  if (command === 'spot') {
    const count = Number(values.count);
    if (!Number.isInteger(count) || count < 1)
      throw new Error(`--count must be a whole number, not ${values.count}`);
    const { latest, runs, fails, labelled, onDisk } = highPassInput();
    const picker = values.split ? pickSplitSpots : pickRandomSpots;
    const picks = picker(runs, fails, {
      labelled,
      spots: readJsonFiles(SPOTS),
      count,
    });
    const written = picks.filter(pick =>
      writeSpot({
        run: runOnDisk(onDisk, pick.run),
        key: pick.key,
        id: pick.id,
        split: values.split,
      }),
    ).length;
    console.log(
      `${written} new ${values.split ? 'split' : 'random'} spot labels in ${relative(HERE, SPOTS)}/` +
        (values.split
          ? `, of the passes and fails of statements the judge passes in more than 10% and fewer than 90% of the runs of ${relative(HERE, latest)}`
          : `, of the passes of statements the judge passes in at least 90% of the runs of ${relative(HERE, latest)}`) +
        ' (label them with `serve --spot`)' +
        (picks.length < count
          ? `. Only ${picks.length} of --count ${count} left to pick`
          : ''),
    );
    return;
  }

  if (command === 'round') {
    if (!values.round) throw new Error('`round` needs --round <folder>');
    const { latest, runs } = latestRuns();
    if (!latest)
      throw new Error(
        `No results/<date>-${values.label}/ to pick the round from: collect first`,
      );
    const { onDisk, labelled } = {
      onDisk: new Map(findRuns(labelDir).runs.map(run => [run.id, run])),
      labelled: Object.fromEntries(labelFiles().map(f => [f.task, f.run])),
    };
    // Every statement of a run labelled before, in any folder of the label
    const taken = new Set(
      readdirSync(LABELS, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .flatMap(d => readJsonFiles(join(LABELS, d.name)))
        .filter(f => f.task && f.run && f.statements?.length)
        .flatMap(f => f.statements.map(s => `${f.task}/${s.id}|${f.run}`)),
    );
    if (values.cold && values.code)
      throw new Error('`round` takes --cold or --code, not both');
    if (values.code && runRuleFor(values.label)?.codeCheck === 'second')
      throw new Error(
        `Label "${values.label}" reads every code verdict a second time (\`second\`): it has no code round`,
      );
    // Four-arm's and ladder's rounds are seeded by their label; ladder's cold
    // round is 40 statements over its five setups, as four-arm's over four
    const pinned = runRuleFor(values.label)?.answers ? values.label : undefined;
    const ladder = values.label === LADDER_RULE.label;
    const picks = values.cold
      ? pickColdRound(runs, {
          labelled,
          taken,
          seed: pinned,
          // Ladder's: kit statements only, the ones its decision corrects
          ...(ladder ? { perConfig: 8, kitOnly: true } : {}),
        })
      : (values.code ? pickCodeRound : pickRound)(runs, {
          labelled,
          taken,
          quota:
            CODE_QUOTAS[values.round] ??
            (values.code && pinned ? FOUR_ARM_CODE_QUOTA : undefined),
          seed: values.code ? pinned : undefined,
        });
    const written = picks.filter(pick =>
      writeSpot({
        run: runOnDisk(onDisk, pick.run),
        key: pick.key,
        id: pick.id,
        round: true,
        code: values.code,
      }),
    ).length;
    // Never what was picked per configuration and verdict for a code or cold
    // round: whoever answers reads this (the quotas are in lib/labels.mjs)
    const count = {};
    for (const p of values.code || values.cold ? [] : picks) {
      const group = `${p.config} ${p.verdict === 'pass' ? `${p.kind} passes` : 'fails'}`;
      count[group] = (count[group] ?? 0) + 1;
    }
    console.log(
      `${written} new spot labels in ${relative(HERE, SPOTS)}/, from ${relative(HERE, latest)}` +
        (values.code ? ", of code's verdicts" : values.cold ? ', cold' : ': ') +
        Object.entries(count)
          .map(([group, n]) => `${n} ${group}`)
          .join(', ') +
        ` (label them with \`serve --spot --round ${values.round}\`)`,
    );
    return;
  }

  if (command === 'recheck') {
    const spots = readJsonFiles(SPOTS);
    const { latest, runs } = latestRuns();
    if (!latest)
      throw new Error(
        `No results/<date>-${values.label}/ to compare the spots with: collect first`,
      );
    const { unlabelled, unjudged } = compareSpots(spots, runs);
    if (!spots.length || unlabelled.length || unjudged.length)
      throw new Error(
        `Answer every spot first (\`serve --spot\`): ${unlabelled.length} of ${spots.length} not answered, ${unjudged.length} the judge has no answer for`,
      );
    const names = pickRechecks(spots, runs, readJsonFiles(RECHECK));
    for (const name of names)
      writeJson(
        join(RECHECK, `${name}.json`),
        recheckTemplate(spots.find(s => s.name === name)),
      );
    // Never how many differ: whoever answers reads this
    console.log(
      names.length
        ? `${names.length} answers to look at again in ${relative(HERE, RECHECK)}/ (\`serve --recheck\`)`
        : 'Nothing to look at again',
    );
    return;
  }

  if (command === 'compare') {
    // The second reading, when there is one (`second`)
    if (readJsonFiles(SECOND).length) {
      const second = readSecondAgreement(LABELS, stampOf, {
        second: relative(LABELS, SECOND),
        settle: relative(LABELS, SETTLE),
      });
      console.log(
        `Second reading: the judge is right on ${second.agreed} of ${second.compared} statements` +
          (second.share === null
            ? ''
            : ` (${Math.round(100 * second.share)}%: ${second.readingsAgreed} where both readings agree, ${second.judgeRight.length} settled for the judge), the criterion is 90%, all settled: ${second.meetsCriterion ? 'met' : 'NOT met'}`),
      );
      if (second.unlabelled.length)
        console.log(
          `  ${second.unlabelled.length} not settled yet (\`serve --settle\`)`,
        );
      if (second.unjudged.length)
        console.log(`  Not compared: ${second.unjudged.join(', ')}`);
      for (const d of second.disagreements)
        console.log(
          `\n${d.key} (${d.run}): you ${d.mine ? 'pass' : 'fail'}, judge ${d.judge ? 'pass' : 'fail'}\n  ${d.evidence}`,
        );
      console.log('');
    }
    const result = readAgreement(LABELS, stampOf);
    // With a second reading, hand labels the judge no longer answers (its
    // rubric moved on) are only history: one line, not a list
    const secondOnly =
      readJsonFiles(SECOND).length &&
      !result.compared &&
      result.unjudged.length;
    if (secondOnly)
      console.log(
        `Hand labels: ${result.unjudged.length} statements, none judged by the current rubrics (the second reading checks the judge instead)`,
      );
    else
      console.log(
        `${result.agreed} of ${result.compared} statements agree` +
          (result.share === null
            ? ''
            : ` (${Math.round(100 * result.share)}%, the criterion is 90% of all statements, all labelled and judged): ${result.meetsCriterion ? 'met' : 'NOT met'}`),
      );
    // The label's latest results: how many runs the judge fails each
    // disagreement's statement in, since a blind spot repeats there, and
    // what it says on the spots
    const spots = readJsonFiles(SPOTS);
    const { latest, runs } =
      result.disagreements.length || spots.length ? latestRuns() : {};
    const fails = latest ? failsByStatement(runs) : [];
    if ((result.disagreements.length || spots.length) && !latest)
      console.log(
        `\nNo results/<date>-${values.label}/ to count each disagreement's failed runs in, or to compare the spot labels with: collect first`,
      );
    for (const d of result.disagreements) {
      const reach = fails.find(f => f.key === d.key);
      console.log(
        `\n${d.key} (${d.run}): you ${d.mine ? 'pass' : 'fail'}, judge ${d.judge ? 'pass' : 'fail'}\n  ${d.evidence}` +
          (reach
            ? `\n  In ${relative(HERE, latest)} the judge fails it in ${reachLine(reach)}`
            : ''),
      );
    }
    if (result.unlabelled.length)
      console.log(`\nNot labelled yet: ${result.unlabelled.join(', ')}`);
    if (result.unjudged.length && !secondOnly)
      console.log(`\nLabelled but not judged: ${result.unjudged.join(', ')}`);
    if (spots.length && latest) {
      // Apart from the agreement, and from each other: the doubts are
      // picked where the judge may be wrong, only the random spots are a
      // sample of its passes
      const spot = compareSpots(spots, runs, readJsonFiles(RECHECK));
      // A label whose rule counts the spots keeps the differences to itself
      // until the second look: it is no second look once they are known
      if (ruleFor(values.label)?.spots && spot.recheck) {
        console.log(
          '\nSpots: look at some answers again before they are compared (`recheck`, then `serve --recheck`)',
        );
        return;
      }
      const kinds = [
        [
          spot.doubted,
          'Spots the skeptic doubted (not in the agreement, no sample): you agree with the judge on',
        ],
        [
          spot.split,
          'Split spots (passes and fails of statements where the runs split, the ones that tell the configurations apart): you agree with the judge on',
        ],
        [
          spot.random,
          'Random spots (a sample of what the judge passes almost always; a quiet skeptic is no proof): you agree with the judge on',
        ],
        [
          spot.round,
          spots.some(s => s.code)
            ? `The round in ${values.round}/ (code's verdicts, passes and fails per configuration): you agree with code on`
            : `The round in ${values.round}/ (the judge's passes per configuration, its fails in no-cli): you agree with the judge on`,
        ],
      ];
      for (const [kind, title] of kinds) {
        if (!kind.compared) continue;
        console.log(
          `\n${title} ${kind.agreed} of ${kind.compared}` +
            (readJsonFiles(RECHECK).some(f => f.recheck)
              ? ` after a second look (${kind.first} at first)`
              : ''),
        );
        if (kind === spot.round)
          for (const [group, t] of Object.entries(spot.groups).sort())
            console.log(
              `  ${group}: ${t.wrong.length} wrong of ${t.compared}, at most ${wrongRatePercent(t.wrong.length, t.compared)}% (95%, one-sided)`,
            );
        if (kind === spot.random)
          console.log(
            `${kind.wrong.length} wrong of ${kind.compared}: at 95% confidence (one-sided), the judge's passes of these statements are wrong at most ${wrongRatePercent(kind.wrong.length, kind.compared)}% of the time. One clean round proves little: keep labelling, compare counts every round`,
          );
        for (const w of kind.wrong)
          console.log(
            `\n${w.key} (spot ${w.name}): you ${w.mine ? 'pass' : 'fail'}, judge ${w.judge ? 'pass' : 'fail'}\n  judge: ${w.evidence}` +
              (w.doubt ? `\n  doubt: ${w.doubt}` : ''),
          );
      }
      if (spot.unlabelled.length)
        console.log(`\nSpots not labelled yet: ${spot.unlabelled.join(', ')}`);
      if (spot.unjudged.length)
        console.log(
          `\nSpots the judge has no answer for in ${relative(HERE, latest)}: ${spot.unjudged.join(', ')}`,
        );
    }
    return;
  }

  console.error(
    'Usage: node evals/blip/labels.mjs init|show <task>|serve [--spot|--settle|--recheck] [--round <folder>] [--mix <labels>]|judge|recheck|round [--code|--cold] --round <folder>|second [--dry] [--round <folder>] [--max-usd 4] [--second-model <m>]|skeptic [--dry] [--max-usd 4]|spot [--split] [--count 6]|compare [--label day-zero] [--cache <dir>] [--model <m>] [--force]',
  );
  process.exit(2);
};

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main().catch(error => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
