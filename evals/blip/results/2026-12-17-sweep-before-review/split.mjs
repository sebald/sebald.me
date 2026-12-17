#!/usr/bin/env node
/**
 * The sweep's lead in two steps, before the reviewer and with it, from the two
 * committed `results.json`: `node <this file>`. The runs whose code the
 * reviewer left alone keep the sweep's scores.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MEASURES } from '../../lib/aggregate.mjs';
import { against } from '../../lib/compare.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const runsOf = dir =>
  JSON.parse(readFileSync(join(HERE, '..', dir, 'results.json'), 'utf8')).runs;
const nameOf = run => run.id.split('/')[1];

const sweep = runsOf('2026-12-17-sweep');
const changed = new Map(
  runsOf('2026-12-17-sweep-before-review').map(run => [nameOf(run), run]),
);
const before = sweep
  .filter(run => run.config === 'full')
  .map(run => changed.get(nameOf(run)) ?? { ...run, config: 'before-review' });
const all = [...sweep, ...before];

const pp = share => (100 * share).toFixed(1);
for (const id of ['kitShare', 'usedRight']) {
  const measure = MEASURES.find(m => m.id === id);
  const mean = config => {
    const runs = all.filter(run => run.config === config && measure.of(run));
    const sum = runs.reduce((total, run) => {
      const value = measure.value(run);
      return total + (measure.percent ? value : value ? 100 : 0);
    }, 0);
    return (sum / runs.length).toFixed(1);
  };
  for (const [from, to] of [
    ['no-cli', 'full'],
    ['no-cli', 'before-review'],
    ['before-review', 'full'],
  ]) {
    // `against` compares with `no-cli`, so the step's start goes by that name
    const runs = all
      .filter(run => run.config === from || run.config === to)
      .map(run => (run.config === from ? { ...run, config: 'no-cli' } : run));
    const { diff, low, high, better, same, worse } = against(runs, measure, {
      config: to,
      level: 0.95,
    });
    console.log(
      `${id}: ${from} ${mean(from)} -> ${to} ${mean(to)}, ${pp(diff)} pp (${pp(low)} to ${pp(high)}), tasks ${better} / ${same} / ${worse}`,
    );
  }
}
