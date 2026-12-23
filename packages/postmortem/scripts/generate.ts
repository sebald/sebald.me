import '../src/lib/readable-errors';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { TAILS_FILE, TEMPLATE_FILES } from '../src/incidents';
import {
  type TemplateFile,
  parseTails,
  parseTemplate,
} from '../src/incidents/template';
import { generate } from '../src/lib/generator';
import { parseIncident } from '../src/lib/incident';
import { stepList } from './steps';

const usage = `Usage: pnpm postmortem:generate <inc-0XX> [--seed <n>] [--tries <n>] [--write [--force]]
       pnpm postmortem:generate <inc-0XX> --steps
       pnpm postmortem:generate --check [--seed <n>] [--tries <n>]

Drafts an incident from its floor plan template and prints it.
--check  draft every template instead and print one line each; fails when one has no draft
--seed   the first seed to try, 0 to 4294967295 (default 1); the draft names the one it used
--tries  how many seeds to try, the best draft wins (default 100); 1 repeats a draft from the seed it names
--write  write it to src/incidents/drafts/<inc-0XX>.json instead, where it can be played and edited before it ships
--force  with --write, replace a file that is already there (hand edits included)
--steps  print the solve of the draft in src/incidents/drafts, step by step, instead of drafting`;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    seed: { type: 'string', default: '1' },
    tries: { type: 'string', default: '100' },
    write: { type: 'boolean', default: false },
    steps: { type: 'boolean', default: false },
    check: { type: 'boolean', default: false },
    force: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

const wantsOne = positionals.length === 1 && !values.check;
const wantsAll =
  positionals.length === 0 && values.check && !values.write && !values.force;
if (values.help || !(wantsOne || wantsAll)) fail(usage);

// mulberry32 keeps 32 bits of the seed, so a larger one repeats a smaller one's draft
if (!/^\d+$/.test(values.seed) || Number(values.seed) > 0xffffffff)
  fail(`--seed: "${values.seed}" is not a whole number from 0 to 4294967295`);
const seed = Number(values.seed);
if (!/^[1-9]\d*$/.test(values.tries))
  fail(`--tries: "${values.tries}" is not a whole number from 1`);
const tries = Number(values.tries);

const templates = TEMPLATE_FILES as readonly TemplateFile[];
const tails = parseTails(TAILS_FILE);
if (!tails.ok) fail(tails.errors.join('\n'));

if (wantsAll) {
  let failed = 0;
  for (const json of templates) {
    const name = json.id.toLowerCase();
    const template = parseTemplate(json);
    const started = performance.now();
    const result = template.ok
      ? generate(json, { seed, tries, template: name, tails: tails.tails })
      : { ok: false as const, reason: template.errors.join('; ') };
    const ms = Math.round(performance.now() - started);
    if (result.ok)
      console.log(
        `${name}  ${result.file.severity}  seed ${result.file.generator?.seed}  ${ms} ms`,
      );
    else {
      failed++;
      console.log(`${name}  FAILED  ${result.reason}`);
    }
  }
  if (failed > 0)
    fail(`${failed} of ${templates.length} templates have no draft`);
  process.exit(0);
}

const [wanted] = positionals as [string];
const name = wanted.toLowerCase();
const json = templates.find(file => file.id.toLowerCase() === name);
if (!json)
  fail(
    `No template "${wanted}"; there are ${templates.map(file => file.id.toLowerCase()).join(', ')}`,
  );

const path = new URL(`../src/incidents/drafts/${name}.json`, import.meta.url);

if (values.steps) {
  if (!existsSync(path)) fail(`No draft at src/incidents/drafts/${name}.json`);
  const draft = parseIncident(JSON.parse(readFileSync(path, 'utf8')));
  if (!draft.ok) fail(draft.errors.join('\n'));
  console.log(stepList(draft.incident));
  process.exit(0);
}

const template = parseTemplate(json);
if (!template.ok) fail(template.errors.join('\n'));

const result = generate(json, {
  seed,
  tries,
  template: name,
  tails: tails.tails,
});
if (!result.ok) fail(`${wanted}: ${result.reason}`);

const text = `${JSON.stringify(result.file, null, 2)}\n`;
if (!values.write) process.stdout.write(text);
else {
  if (existsSync(path) && !values.force)
    fail(
      `src/incidents/drafts/${name}.json is already there and may hold hand edits; --force replaces it`,
    );
  mkdirSync(new URL('.', path), { recursive: true });
  writeFileSync(path, text);
  console.error(
    `Wrote src/incidents/drafts/${name}.json (seed ${result.file.generator?.seed}). Run pnpm format, then look at its solve with --steps`,
  );
}
