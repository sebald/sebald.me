#!/usr/bin/env node
/**
 * Which `blip` commands agents call: per label and configuration, the runs that
 * called each command at least once. Reads each committed `results.json`
 * only, so it costs nothing: `node evals/blip/calls.mjs [label ...]`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { configOrder } from './lib/aggregate.mjs';

const COMMANDS = ['docs', 'examples', 'search', 'rules', 'validate'];
const results = join(dirname(fileURLToPath(import.meta.url)), 'results');
const wanted = process.argv.slice(2);

const rows = [];
for (const dir of readdirSync(results).sort()) {
  const label = dir.replace(/^\d{4}-\d{2}-\d{2}-/, '');
  if (wanted.length && !wanted.includes(label)) continue;
  const { runs } = JSON.parse(
    readFileSync(join(results, dir, 'results.json'), 'utf8'),
  );
  for (const config of configOrder(new Set(runs.map(run => run.config)))) {
    const own = runs.filter(run => run.config === config);
    const called = command =>
      own.filter(run => run.transcript?.blipCalls?.byCommand?.[command] > 0)
        .length;
    rows.push([label, config, own.length, ...COMMANDS.map(called)]);
  }
}

console.log(`| label | config | runs | ${COMMANDS.join(' | ')} |`);
console.log(`| --- | --- | ---: |${' ---: |'.repeat(COMMANDS.length)}`);
for (const row of rows) console.log(`| ${row.join(' | ')} |`);
