import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { TAILS_FILE, TEMPLATE_FILES } from '../src/incidents';
import {
  type TemplateFile,
  parseTails,
  parseTemplate,
} from '../src/incidents/template';
import { generate } from '../src/lib/generator';

const usage = `Usage: pnpm postmortem:generate <inc-0XX> [--seed <n>] [--write]

Drafts an incident from its floor plan template and prints it.
--seed   the first seed to try (default 1); the draft names the one it used
--write  write it to src/incidents/<inc-0XX>.json instead`;

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    seed: { type: 'string', default: '1' },
    write: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

const [wanted] = positionals;
if (values.help || !wanted) fail(usage);
const seed = Number(values.seed);
if (!Number.isInteger(seed) || seed < 0)
  fail(`--seed: "${values.seed}" is not a whole number`);

const name = wanted!.toLowerCase();
const json = TEMPLATE_FILES.find(
  file => (file as TemplateFile).id.toLowerCase() === name,
);
if (!json) fail(`No template "${wanted}" in src/incidents/templates`);

const template = parseTemplate(json);
if (!template.ok) fail(template.errors.join('\n'));
const tails = parseTails(TAILS_FILE);
if (!tails.ok) fail(tails.errors.join('\n'));

const result = generate(json as TemplateFile, {
  seed,
  template: name,
  tails: tails.ok ? tails.tails : {},
});
if (!result.ok) fail(`${wanted}: ${result.reason}`);

const text = `${JSON.stringify(result.ok && result.file, null, 2)}\n`;
if (!values.write) process.stdout.write(text);
else {
  const path = new URL(`../src/incidents/${name}.json`, import.meta.url);
  writeFileSync(path, text);
  console.error(
    `Wrote src/incidents/${name}.json (seed ${result.ok && result.file.generator?.seed}); run pnpm format`,
  );
}
