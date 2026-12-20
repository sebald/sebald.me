import { existsSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { TAILS_FILE, TEMPLATE_FILES } from '../src/incidents';
import {
  type TemplateFile,
  parseTails,
  parseTemplate,
} from '../src/incidents/template';
import { generate } from '../src/lib/generator';

const usage = `Usage: pnpm postmortem:generate <inc-0XX> [--seed <n>] [--write [--force]]
       pnpm postmortem:generate --check [--seed <n>]

Drafts an incident from its floor plan template and prints it.
--check  draft every template instead and print one line each; fails when one has no draft
--seed   the first seed to try, 0 to 4294967295 (default 1); the draft names the one it used
--write  write it to src/incidents/<inc-0XX>.json instead, then add it to INCIDENT_FILES
--force  with --write, replace a file that is already there (hand edits included)`;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    seed: { type: 'string', default: '1' },
    write: { type: 'boolean', default: false },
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
      ? generate(json, { seed, template: name, tails: tails.tails })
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

const template = parseTemplate(json);
if (!template.ok) fail(template.errors.join('\n'));

const result = generate(json, { seed, template: name, tails: tails.tails });
if (!result.ok) fail(`${wanted}: ${result.reason}`);

const text = `${JSON.stringify(result.file, null, 2)}\n`;
if (!values.write) process.stdout.write(text);
else {
  const path = new URL(`../src/incidents/${name}.json`, import.meta.url);
  if (existsSync(path) && !values.force)
    fail(
      `src/incidents/${name}.json is already there and may hold hand edits; --force replaces it`,
    );
  writeFileSync(path, text);
  console.error(
    `Wrote src/incidents/${name}.json (seed ${result.file.generator?.seed}). Run pnpm format, then add it to INCIDENT_FILES in src/incidents/index.ts`,
  );
}
