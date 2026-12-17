#!/usr/bin/env node
// How many tasks and repetitions a round needs, estimated from the runs of a
// past one. Reads its committed results.json only, so it costs nothing:
//   node evals/blip/power.mjs [label] [config]   (eval-design-3, cli)
//
// A simulated round draws its tasks from the label's and its runs from each
// task's, moves the difference to an assumed true lead, and is read like the
// real one: the 95% bootstrap over tasks, then runs, a win at a lower end
// above 0 and a lead of at least 10 pp. The label's few tasks stand in for
// all possible ones, so read the output as rough. From a label with one run
// per task and setup it can't compare numbers of repetitions: every repetition
// is drawn as the same run again. Seeded
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MEASURES } from './lib/aggregate.mjs';
import { BASELINE } from './lib/compare.mjs';

const DESIGNS = [
  [20, 3],
  [30, 3],
  [35, 3],
  [40, 2],
  [40, 3],
];
const LEADS = [0.1, 0.15, 0.2, 0.25, 0.3];
const ROUNDS = 400;
const SAMPLES = 600;

const [label = 'eval-design-3', config = 'cli'] = process.argv.slice(2);
const results = join(dirname(fileURLToPath(import.meta.url)), 'results');
const dir = readdirSync(results)
  .sort()
  .findLast(name => name.replace(/^\d{4}-\d{2}-\d{2}-/, '') === label);
if (!dir) throw new Error(`No results/<date>-${label}/`);
const { runs } = JSON.parse(
  readFileSync(join(results, dir, 'results.json'), 'utf8'),
);

const measure = MEASURES.find(m => m.id === 'kitShare');
const values = (who, task) =>
  runs
    .filter(
      run =>
        run.config === who &&
        run.task === task &&
        (measure.of ? measure.of(run) : true),
    )
    .map(run => measure.value(run) / 100);
const tasks = [...new Set(runs.map(run => run.task))]
  .map(task => ({ mine: values(config, task), base: values(BASELINE, task) }))
  .filter(({ mine, base }) => mine.length > 0 && base.length > 0);

let seed = 1;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = list => list[Math.floor(random() * list.length)];
const mean = list => list.reduce((sum, x) => sum + x, 0) / list.length;
const times = (n, make) => Array.from({ length: n }, make);
const observed = mean(tasks.map(t => mean(t.mine) - mean(t.base)));

const simulate = (count, reps, lead) => {
  let wins = 0;
  let halfWidths = 0;
  for (let round = 0; round < ROUNDS; round++) {
    const drawn = times(count, () => {
      const task = pick(tasks);
      return {
        mine: times(reps, () => pick(task.mine) + lead - observed),
        base: times(reps, () => pick(task.base)),
      };
    });
    const diffs = times(SAMPLES, () => {
      let sum = 0;
      for (let i = 0; i < count; i++) {
        const task = pick(drawn);
        for (let j = 0; j < reps; j++) sum += pick(task.mine) - pick(task.base);
      }
      return sum / (count * reps);
    }).sort((a, b) => a - b);
    const low = diffs[Math.floor(0.025 * SAMPLES)];
    const high = diffs[Math.floor(0.975 * SAMPLES)];
    halfWidths += (high - low) / 2;
    if (low > 0 && mean(drawn.map(t => mean(t.mine) - mean(t.base))) >= 0.1)
      wins++;
  }
  return { halfWidth: halfWidths / ROUNDS, power: wins / ROUNDS };
};

const percent = x => Math.round(x * 100);
console.log(
  `From ${label}, ${config} against ${BASELINE}, ${tasks.length} tasks\n`,
);
if (tasks.every(({ mine, base }) => mine.length === 1 && base.length === 1))
  console.log(
    'One run per task and setup: repetitions are drawn as copies, so this says nothing about how many to run\n',
  );
console.log(
  `| tasks × repetitions | interval | ${LEADS.map(x => `win at +${percent(x)} pp`).join(' | ')} |`,
);
console.log(`| --- | ---: |${' ---: |'.repeat(LEADS.length)}`);
for (const [count, reps] of DESIGNS) {
  const row = LEADS.map(lead => simulate(count, reps, lead));
  console.log(
    `| ${count} × ${reps} | ±${percent(mean(row.map(r => r.halfWidth)))} pp | ${row.map(r => `${percent(r.power)}%`).join(' | ')} |`,
  );
}
