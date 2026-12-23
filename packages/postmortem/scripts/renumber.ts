import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const usage = `Usage: pnpm postmortem:renumber <name> <name> ...

Gives the game's incidents new numbers: the first name becomes INC-001, the
second INC-002, and so on. Name every shipped incident (inc-0XX) in its new
order; drafts/inc-0XX ships that draft at its place. The incident and template
files move, and every id in the package, its game flows and its docs follows.

Afterwards, by hand: the imports in src/incidents/index.ts and drafts/index.ts,
a save migration (progress is kept by id), and the diff, since an id may stand
for a place in the order ("from INC-002 on") rather than for a case.`;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const root = fileURLToPath(new URL('../../../', import.meta.url));
const incidents = `${root}packages/postmortem/src/incidents/`;
const FOLLOWING = [
  'packages/postmortem/src',
  'tests/game/postmortem',
  // Not the research beside them, which measured the incidents of its day
  'docs/postmortem/postmortem-spec.md',
  'docs/postmortem/contracts.md',
  '.claude/skills/verify-postmortem',
];

const names = process.argv.slice(2);
if (
  names.length === 0 ||
  !names.every(name => /^(drafts\/)?inc-\d{3}$/.test(name))
)
  fail(usage);

const moves = names.map((name, i) => ({
  name,
  from: name.replace('drafts/', ''),
  to: `inc-${String(i + 1).padStart(3, '0')}`,
}));

const git = (...args: string[]) =>
  execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);

const missing = names.filter(name => !existsSync(`${incidents}${name}.json`));
if (missing.length > 0) fail(`No file for ${missing.join(', ')}`);
if (new Set(moves.map(({ from }) => from)).size < moves.length)
  fail('An id is named twice');
const left = git('ls-files', `${incidents}inc-*.json`)
  .map(path => path.match(/(inc-\d{3})\.json$/)![1]!)
  .filter(id => id !== 'inc-000' && !names.includes(id));
if (left.length > 0) fail(`Not named: ${left.join(', ')}`);
const taken = git('ls-files', `${incidents}drafts/inc-*.json`)
  .map(path => path.match(/(inc-\d{3})\.json$/)![1]!)
  .filter(
    id => !names.includes(`drafts/${id}`) && moves.some(({ to }) => to === id),
  );
if (taken.length > 0)
  fail(`A draft that stays has a number this gives away: ${taken.join(', ')}`);

const numbers = new Map(moves.map(({ from, to }) => [from, to]));
const follow = (text: string) =>
  text.replace(
    /\b(inc|INC)-(\d{3})\b/g,
    (id, prefix: string, digits: string) => {
      const to = numbers.get(`inc-${digits}`);
      return to ? `${prefix}${to.slice(3)}` : id;
    },
  );

for (const path of git('ls-files', '--', ...FOLLOWING)) {
  if (!/\.(ts|tsx|json|md)$/.test(path) || path.endsWith('incidents/index.ts'))
    continue;
  const text = readFileSync(root + path, 'utf8');
  const followed = follow(text);
  if (followed !== text) writeFileSync(root + path, followed);
}

// In two goes, since a new name may still be another file's old one
const files = moves.flatMap(({ name, from, to }) => [
  { from: `${incidents}${name}.json`, to: `${incidents}${to}.json` },
  {
    from: `${incidents}templates/${from}.json`,
    to: `${incidents}templates/${to}.json`,
  },
]);
for (const { from } of files) renameSync(from, `${from}.moving`);
for (const { from, to } of files) renameSync(`${from}.moving`, to);

for (const { name, to } of moves) console.log(`${name} -> ${to}`);
