#!/usr/bin/env node
/**
 * Where the lead before the reviewer comes from, from data already there (no
 * new runs, nothing judged): `node <this file> [cache]`. Reads the two
 * committed `results.json` and each `full` run's `.blip/events.jsonl` in the
 * eval cache (`~/.cache/blip-eval/sweep`). Exploratory.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MEASURES } from '../../lib/aggregate.mjs';
import { against } from '../../lib/compare.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BLIP = join(HERE, '..', '..');
const CACHE = process.argv[2] ?? join(homedir(), '.cache/blip-eval/sweep');
const runsOf = dir =>
  JSON.parse(readFileSync(join(HERE, '..', dir, 'results.json'), 'utf8')).runs;
const nameOf = run => run.id.split('/')[1];

const sweep = runsOf('2026-12-17-sweep');
const changed = new Map(
  runsOf('2026-12-17-sweep-before-review').map(run => [nameOf(run), run]),
);
const noCli = sweep.filter(run => run.config === 'no-cli');
const before = sweep
  .filter(run => run.config === 'full')
  .map(run => changed.get(nameOf(run)) ?? { ...run, config: 'before-review' });

const kitShare = MEASURES.find(m => m.id === 'kitShare');
const usedRight = MEASURES.find(m => m.id === 'usedRight');
/** The same run, as if `validate` had found no error and no colour */
const unflagged = run =>
  run.validate
    ? { ...run, validate: { ...run.validate, errors: 0, colours: 0 } }
    : run;
const pp = n => (100 * n).toFixed(1);
const lead = (from, to, measure, label) => {
  const runs = [
    ...from.map(run => ({ ...run, config: 'no-cli' })),
    ...to.map(run => ({ ...run, config: 'x' })),
  ];
  const { diff, low, high } = against(runs, measure, {
    config: 'x',
    level: 0.95,
  });
  console.log(`  ${label}: ${pp(diff)} pp (${pp(low)} to ${pp(high)})`);
};
const mean = (runs, f) => runs.reduce((t, r) => t + f(r), 0) / runs.length;

console.log('1. The scorer counts a `validate` error as a failed run');
for (const [name, runs] of [
  ['no-cli', noCli],
  ['before-review', before],
]) {
  const read = runs.filter(kitShare.of);
  console.log(
    `  ${name}: runs with a validate error or colour ${read.filter(r => r.validate.errors + r.validate.colours > 0).length} of ${read.length}; kit share ${mean(read, kitShare.value).toFixed(1)}%, ${mean(read.map(unflagged), kitShare.value).toFixed(1)}% with those not counted`,
  );
}
lead(noCli, before, kitShare, 'kit share, as scored');
lead(
  noCli.map(unflagged),
  before.map(unflagged),
  kitShare,
  'kit share, validate errors not counted',
);
lead(noCli, before, usedRight, 'used right, as scored');
lead(
  noCli.map(unflagged),
  before.map(unflagged),
  usedRight,
  'used right, validate errors not counted',
);

// 2. Kit statements by whether a `validate` check covers their rule
const covered = new Set();
const checks = join(BLIP, '../../packages/blip-ui/cli/validate');
const walk = dir => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith('.ts') && !entry.name.includes('.test.'))
      for (const id of readFileSync(path, 'utf8').match(
        /\b[A-Z]-[A-Z]+(?:-[A-Z]+)*-\d+\b/g,
      ) ?? [])
        covered.add(id);
  }
};
walk(checks);
const notes = new Map();
for (const task of readdirSync(join(BLIP, 'tasks'))) {
  const rubric = join(BLIP, 'tasks', task, 'rubric.json');
  if (!existsSync(rubric)) continue;
  for (const s of JSON.parse(readFileSync(rubric, 'utf8')).statements)
    notes.set(
      `${task}/${s.id}`,
      (s.note ?? '').match(/\b[A-Z]-[A-Z]+(?:-[A-Z]+)*-\d+\b/g) ?? [],
    );
}
const kitOf = run =>
  (run.judge?.statements ?? []).filter(
    s => s.kind === 'kit' && (s.verdict === 'pass' || s.verdict === 'fail'),
  );
const isCovered = s => (notes.get(s.key) ?? []).some(id => covered.has(id));
console.log(
  '\n2. Kit statements passed, gates aside, by whether a validate check covers their rule',
);
for (const [label, pick] of [
  ['covered', isCovered],
  ['not covered', s => !isCovered(s)],
]) {
  const rate = runs => {
    const all = runs.flatMap(kitOf).filter(pick);
    return [all.filter(s => s.verdict === 'pass').length, all.length];
  };
  const [a, n] = rate(noCli);
  const [b, m] = rate(before);
  const keys = new Set(
    sweep
      .flatMap(kitOf)
      .filter(pick)
      .map(s => s.key),
  );
  console.log(
    `  ${label} (${keys.size} statements): no-cli ${pp(a / n)}% of ${n}, before-review ${pp(b / m)}% of ${m}, +${pp(b / m - a / n)} pp`,
  );
}

// 3. The runs where `validate` or the hook found something before the review
const eventsOf = run => {
  const file = join(CACHE, 'full', nameOf(run), '.blip/events.jsonl');
  if (!existsSync(file)) return null;
  return readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map(l => JSON.parse(l));
};
/** The files a run wrote or changed under `src`, from its own git */
const ownFiles = run => {
  const dir = join(CACHE, 'full', nameOf(run));
  const git = (...args) =>
    execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  const root = git('rev-list', '--max-parents=0', 'HEAD').trim();
  return new Set(
    [
      git('diff', '--name-only', root, '--', 'src'),
      git('ls-files', '--others', '--exclude-standard', 'src'),
    ]
      .join('\n')
      .split('\n')
      .filter(Boolean),
  );
};
/** A rule of a part, of access, an invented prop or an own colour; not a length or a text size */
const KIT_RULE = /^(C-|A-|X-|F-COLOUR)/;
const anyFinding = new Set();
const flagged = new Set();
const lookups = [];
let missing = 0;
for (const run of before) {
  const events = eventsOf(run);
  if (!events) {
    missing++;
    continue;
  }
  const asked = events.findIndex(e => e.event === 'review-asked');
  const early = asked === -1 ? events : events.slice(0, asked);
  const own = ownFiles(run);
  const found = early.filter(e => e.event === 'finding' && own.has(e.file));
  if (found.length) anyFinding.add(nameOf(run));
  if (found.some(e => KIT_RULE.test(e.rule))) flagged.add(nameOf(run));
  lookups.push(early.filter(e => e.event === 'lookup').length);
}
console.log(
  `\n3. Before the review, validate or the hook found something in the agent's own files in ${anyFinding.size} of ${before.length - missing} runs (${missing} without events); a rule of the kit's parts, access, props or colour in ${flagged.size}, the rest lengths and text sizes`,
);
const byTask = runs => {
  const m = new Map();
  for (const r of runs.filter(kitShare.of))
    m.set(r.task, [...(m.get(r.task) ?? []), kitShare.value(r)]);
  return m;
};
const base = byTask(noCli);
for (const [label, pick] of [
  ['flagged', r => flagged.has(nameOf(r))],
  ['not flagged', r => !flagged.has(nameOf(r))],
]) {
  const runs = before.filter(kitShare.of).filter(pick);
  const gain = mean(
    runs,
    r =>
      kitShare.value(r) -
      mean(
        base.get(r.task).map(v => ({ v })),
        x => x.v,
      ),
  );
  console.log(
    `  ${label}: ${runs.length} runs, kit share ${gain >= 0 ? '+' : ''}${gain.toFixed(1)} pp over no-cli on the same task`,
  );
}
const sorted = [...lookups].sort((a, b) => a - b);
console.log(
  `  docs lookups before the review: median ${sorted[sorted.length >> 1]}, ${lookups.filter(n => n === 0).length} runs with none`,
);

// 4. The docs in no-cli
const opened = r =>
  (r.transcript?.reads?.docs ?? 0) + (r.transcript?.reads?.dist ?? 0) > 0;
console.log('\n4. no-cli: the docs in node_modules');
for (const [label, pick] of [
  ['opened', opened],
  ['not opened', r => !opened(r)],
]) {
  const runs = noCli.filter(kitShare.of).filter(pick);
  console.log(
    `  ${label}: ${runs.length} runs, kit share ${mean(runs, kitShare.value).toFixed(1)}%, used right ${pp(mean(runs.filter(usedRight.of), r => (usedRight.value(r) ? 1 : 0)))}%`,
  );
}
