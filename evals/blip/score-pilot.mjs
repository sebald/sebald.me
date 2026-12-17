// Scores the sweep's pilot again with this checkout and compares it with its
// committed results: what an entry in `scoring-log.json` needs. Free: the code
// checks, `validate`, tsc and the build run again, the judge's answers come from
// its cache only, and a question without one is listed, never asked.
//
//   node evals/blip/score-pilot.mjs [--render] [--write]
//
// `--render` renders again too (for a change to the rendered pass; new pictures
// may need new answers), `--write` replaces the committed results. The runs are
// in `~/.cache/blip-eval`, on the machine that made them only.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { collect, findRuns, renderRuns } from './collect.mjs';
import { aggregate, candidates, MEASURES } from './lib/aggregate.mjs';
import { judgeInfo, judgeRuns, rubricOfTask } from './lib/judge.mjs';
import { fingerprint, readLog, unlogged } from './lib/scoring.mjs';
import { writeSummary } from './lib/summary.mjs';
import { collectorEnv, PACKAGE } from './lib/tree.mjs';
import { VALIDATOR } from './lib/validate.mjs';

const HERE = import.meta.dirname;
const CACHE = join(homedir(), '.cache', 'blip-eval');
const RESULTS = join(HERE, 'results', '2026-12-17-sweep-pilot-judged');
/** The second label ran some tasks again after a fix; its runs replace the first's */
const LABELS = ['sweep-pilot-fixed', 'sweep-pilot'];

const { values } = parseArgs({
  options: { render: { type: 'boolean' }, write: { type: 'boolean' } },
});

execFileSync('pnpm', ['--filter', PACKAGE, 'run', 'prepack'], {
  cwd: join(HERE, '../..'),
  env: collectorEnv(),
  stdio: ['ignore', 'ignore', 'inherit'],
});

const committed = JSON.parse(
  readFileSync(join(RESULTS, 'results.json'), 'utf8'),
);
const before = new Map(committed.runs.map(run => [run.id, run]));
const unanswered = [];
const judged = {};
const runs = [];
const versions = [];
let base;
for (const label of LABELS) {
  const labelDir = join(CACHE, label);
  const answers = await judgeRuns({
    runs: findRuns(labelDir).runs.filter(run => !(run.id in judged)),
    label,
    labelDir,
    judgeDir: join(labelDir, '.judge'),
    rubricOf: task => rubricOfTask(join(HERE, 'tasks'), task),
    askFn: async () => ({ error: 'not asked: only cached answers' }),
    onAnswer: ({ run, record }) => {
      if (record.verdict === 'error')
        unanswered.push(`${run.id} ${record.key}`);
    },
  });
  const { results } = collect({
    label,
    judged: answers,
    validator: VALIDATOR,
    rendered: values.render
      ? await renderRuns({ label, cache: CACHE })
      : Object.fromEntries([...before].map(([id, run]) => [id, run.rendered])),
  });
  runs.push(...results.runs.filter(run => run.id in answers));
  Object.assign(judged, answers);
  versions.unshift(results.cli.version);
  base = results;
}
const order = run => `${run.config === 'no-cli' ? 0 : 1}/${run.task}`;
runs.sort((a, b) => (order(a) < order(b) ? -1 : 1));

const kitShare = MEASURES.find(measure => measure.id === 'kitShare');
const scoreOf = run => (run && kitShare.of(run) ? kitShare.value(run) : null);
const mean = list => {
  const scores = list.map(scoreOf).filter(score => score !== null);
  return Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1));
};
const means = list =>
  Object.fromEntries(
    ['no-cli', 'cli'].map(config => [
      config,
      mean(list.filter(run => run.config === config)),
    ]),
  );
const changed = runs.filter(
  run => scoreOf(run) !== scoreOf(before.get(run.id)),
);

for (const run of changed)
  console.log(
    `${run.config}/${run.task}: ${scoreOf(before.get(run.id))} -> ${scoreOf(run)}`,
  );
console.log(`Not answered (nothing was asked): ${unanswered.length}`);
for (const key of unanswered) console.log(`  ${key}`);
console.log(unlogged() ?? 'Nothing to log: the fingerprints match');
console.log(
  JSON.stringify(
    {
      date: new Date().toISOString().slice(0, 10),
      why: '',
      before: readLog().at(-1)?.after ?? null,
      after: means(runs),
      runsChanged: changed.map(run => `${run.config}/${run.task}`),
      ...fingerprint(),
    },
    null,
    2,
  ),
);

if (unanswered.length > 0) {
  console.error('Runs with a question not answered have no score yet');
  process.exitCode = 1;
} else if (values.write) {
  const results = {
    ...base,
    label: committed.label,
    cli: { version: versions.join(' and ') },
    judge: judgeInfo(judged),
    runs,
    skipped: [],
    aggregate: aggregate(runs),
    candidates: candidates(runs),
  };
  writeFileSync(
    join(RESULTS, 'results.json'),
    `${JSON.stringify(results, null, 2)}\n`,
  );
  writeFileSync(
    join(RESULTS, 'summary.md'),
    writeSummary({ results, comparison: null, writeups: [], agreement: null }),
  );
  console.log(`Wrote ${RESULTS}`);
}
