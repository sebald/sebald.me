import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import known from './bench-known.json' with { type: 'json' };
import { checkSet } from './check';
import { median } from './colour';
import { validate } from './validate';

/*
 * Where the tool stands, to compare a change with: `pnpm --filter
 * @sebald/motion-studio bench <folder with the art sets> time`, then with a set's
 * name (`studio/before`, `round12`, ...) for what it finds there; the
 * sets can run side by side, the timing should run alone. Judge speed by the
 * processor time: elapsed time swings with whatever else the computer does.
 *
 * The faults in `studio/before` are what the first version reported and its
 * author confirmed by fixing them, so finding them all shows that nothing got
 * lost, not that nothing is missing. Those in `round12` come from the user, who
 * called that Sam weak after the tool had passed it.
 */
const RUNS = 3;
const TIMED = 'round13';

/** Two rules notice the same fault, a drawing that was softened */
const kindOf = (rule: string) =>
  rule === 'washed' || rule === 'smudged' ? 'soft' : rule;

const seconds = (command: string, set: string) => {
  const cli = new URL('index.ts', import.meta.url).pathname;
  // `check` exits 1 on a fault, so the shell keeps only the times
  const output = execFileSync(
    '/bin/sh',
    [
      '-c',
      '/usr/bin/time -p "$0" --import tsx "$1" "$2" "$3" 2>&1 >/dev/null || true',
      process.execPath,
      cli,
      command,
      set,
    ],
    { encoding: 'utf8' },
  );
  const read = (name: string) =>
    Number(new RegExp(`^${name}\\s+([\\d.]+)`, 'm').exec(output)?.[1]);
  return { elapsed: read('real'), processor: read('user') + read('sys') };
};

const spread = (values: number[]) =>
  `${median(values).toFixed(1)} s (${Math.min(...values).toFixed(1)} to ${Math.max(...values).toFixed(1)})`;

const timing = () => {
  for (const command of ['check', 'validate']) {
    const runs = Array.from({ length: RUNS }, () =>
      seconds(command, join(archive, TIMED)),
    );
    console.log(
      `${command} ${TIMED}, median of ${RUNS}: elapsed ${spread(runs.map(run => run.elapsed))}, processor ${spread(runs.map(run => run.processor))}`,
    );
  }
};

const findings = async (name: string, faults: string[]) => {
  const dir = join(archive, name);
  const { verdicts } = await checkSet(dir);
  const found = new Set(
    verdicts
      .filter(({ reason }) => !reason)
      .map(({ who, key, rule }) => `${who} ${key} ${kindOf(rule)}`),
  );
  const missed = faults.filter(id => !found.has(id));
  const wrong = [...found].filter(id => !faults.includes(id));

  let planted = 0;
  let unnoticed = 0;
  let onOthers = 0;
  await validate(dir, (_, score) => {
    planted += score.planted;
    unnoticed += score.missed.length;
    onOthers += score.falseAlarms;
  });
  console.log(
    `${name}: ${faults.length - missed.length}/${faults.length} known faults, ${wrong.length} wrong reports, ${planted - unnoticed}/${planted} planted, ${onOthers} wrong reports while planting`,
  );
  if (missed.length > 0) console.log(`  missed ${missed.join(', ')}`);
  if (wrong.length > 0) console.log(`  wrong ${wrong.join(', ')}`);
};

const [archive, part] = process.argv.slice(2);
const sets: Record<string, string[]> = known;
if (part === 'time') timing();
else if (archive && sets[part]) await findings(part, sets[part]);
else
  throw new Error(
    `Usage: bench <folder with the art sets> <time, ${Object.keys(sets).join(' or ')}>`,
  );
