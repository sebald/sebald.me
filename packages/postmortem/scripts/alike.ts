import '../src/lib/readable-errors';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

import { INCIDENT_FILES } from '../src/incidents';
import { LOOK, TOO_ALIKE, likeness, traitsOf } from '../src/lib/alike';
import { type Incident, parseIncident } from '../src/lib/incident';
import { DAY_ONE } from '../src/lib/progress';

const usage = `Usage: pnpm postmortem:alike [<file.json> ...]

How alike incidents are, 0 to 1, by their statements, the solve and the walls.
Prints ids and numbers, no solutions. Above ${LOOK} is worth a look, above ${TOO_ALIKE} too much.
Without files: the closest pairs in the game. With files: each one's closest three,
among the shipped incidents and the other files. Drafts of one number are choices and
are not compared with each other.`;

/** How many pairs to print without files, and per file with them */
const PAIRS = 8;
const CLOSEST = 3;

const paths = process.argv.slice(2);
if (paths.some(path => path.startsWith('-'))) {
  console.error(usage);
  process.exit(1);
}

const read = (file: unknown, name: string): Incident => {
  const parsed = parseIncident(file);
  if (!parsed.ok) {
    console.error(`${name}: ${parsed.errors.join('; ')}`);
    process.exit(1);
  }
  return parsed.incident;
};

const known = (incident: Incident, name: string) => ({
  id: incident.id,
  name,
  traits: traitsOf(incident),
});

type Known = ReturnType<typeof known>;

const drafts = paths.map(path => {
  const name = basename(path, '.json');
  return known(read(JSON.parse(readFileSync(path, 'utf8')), name), name);
});

const shipped = INCIDENT_FILES.map(file => read(file, 'A shipped incident'))
  .filter(({ id }) => id !== DAY_ONE && !drafts.some(draft => draft.id === id))
  .map(incident => known(incident, incident.id));

const closest = (one: Known, others: readonly Known[]) =>
  others
    .map(other => ({ one, other, ...likeness(one.traits, other.traits) }))
    .sort((a, b) => b.all - a.all);

const print = (pairs: ReturnType<typeof closest>) => {
  for (const { one, other, all, statements, techniques, walls } of pairs) {
    const verdict =
      all > TOO_ALIKE ? '  too alike' : all > LOOK ? '  look' : '';
    console.log(
      `${one.name} ${other.name}  ${all.toFixed(2)}  statements ${statements.toFixed(2)}  techniques ${techniques.toFixed(2)}  walls ${walls.toFixed(2)}${verdict}`,
    );
  }
};

if (drafts.length === 0) {
  const pairs = shipped
    .flatMap((one, i) => closest(one, shipped.slice(i + 1)))
    .sort((a, b) => b.all - a.all);
  const middle = pairs[Math.floor(pairs.length / 2)]!;
  console.log(
    `${pairs.length} pairs, half of them below ${middle.all.toFixed(2)}`,
  );
  print(pairs.slice(0, PAIRS));
}
for (const draft of drafts)
  print(
    closest(draft, [
      ...shipped,
      ...drafts.filter(({ id }) => id !== draft.id),
    ]).slice(0, CLOSEST),
  );
