// Prints what a reviewer fixed and broke on the runs it was replayed on
// (`run.mjs --replay`). Reads two `results.json`, spends nothing.
//
//   node evals/blip/replay.mjs <before>/results.json <after>/results.json [--config cli-hook]

import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { compareReplay, goodEnough, REPLAY_BAR } from './lib/replay.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { config: { type: 'string', default: 'cli-hook' } },
});
if (positionals.length !== 2) {
  console.error(
    'Usage: node evals/blip/replay.mjs <before>/results.json <after>/results.json [--config cli-hook]',
  );
  process.exit(2);
}
const [before, after] = positionals.map(path =>
  JSON.parse(readFileSync(path, 'utf8')),
);
const result = compareReplay(before, after, values.config);
const points = n => (n === null ? 'no score' : n.toFixed(0));
for (const row of result.rows) {
  console.log(`${row.run}: ${points(row.before)} -> ${points(row.after)}`);
  for (const key of row.fixed) console.log(`  fixed   ${key}`);
  for (const key of row.broken) console.log(`  broken  ${key}`);
}
console.log(
  [
    '',
    `kitShare ${result.before.toFixed(1)} -> ${result.after.toFixed(1)} on ${result.scored} of ${result.rows.length} runs`,
    `${result.fixed} statements fixed, ${result.broken} broken`,
    `Fell to 0: ${result.zeroed.map(row => row.run).join(', ') || 'none'}`,
    `The reviewer cost $${result.costUsd.toFixed(2)}, $${(result.costUsd / result.rows.length).toFixed(3)} a run`,
    `Good enough (+${REPLAY_BAR}, every run scored, none to 0): ${goodEnough(result) ? 'yes' : 'no'}`,
  ].join('\n'),
);
