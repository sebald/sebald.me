#!/usr/bin/env node
// A label's runs read by the rules' `web` tags (docs/blip-harness/tasks/web-tags.md),
// from its committed results.json: no model, costs nothing.
//   node evals/blip/web-tags.mjs <label>   writes results/<date>-<label>/web-tags.md
//   --dry                                  how the statements group, no pass rate read
// Needs `pnpm --filter @sebald/blip-ui run prepack` (docs/rules.json)
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { readWebTags, webTagsMarkdown } from './lib/web-tags.mjs';

const EVAL = import.meta.dirname;
const ROOT = join(EVAL, '..', '..');

/**
 * The commit whose rubrics a label ran on (its rule's `rubrics` hash): they
 * changed since, and a statement counts as what it was. A label not listed
 * reads the rubrics as they are
 */
const RUBRICS = {
  'eval-power': '57adc4dd',
  'eval-design': '1f6478d0',
  'eval-design-2': '453b9ff8',
  'eval-design-3': 'f8f02acd',
};

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const label = args.find(arg => !arg.startsWith('--'));
if (!label) throw new Error('Name a label: web-tags.mjs <label> [--dry]');
const results = join(EVAL, 'results');
const dir = readdirSync(results)
  .sort()
  .findLast(name => name.replace(/^\d{4}-\d{2}-\d{2}-/, '') === label);
if (!dir) throw new Error(`No results/<date>-${label}/`);

const { runs } = JSON.parse(
  readFileSync(join(results, dir, 'results.json'), 'utf8'),
);
const { rules } = JSON.parse(
  readFileSync(join(ROOT, 'packages/blip-ui/docs/rules.json'), 'utf8'),
);
const rubricOf = task => {
  const path = `evals/blip/tasks/${task}/rubric.json`;
  return JSON.parse(
    RUBRICS[label]
      ? execFileSync('git', ['show', `${RUBRICS[label]}:${path}`], {
          cwd: ROOT,
          encoding: 'utf8',
        })
      : readFileSync(join(ROOT, path), 'utf8'),
  );
};
const rubrics = [...new Set(runs.map(run => run.task))].sort().map(rubricOf);

if (dry) {
  const { statements, agreeing, checks, unread } = readWebTags({
    runs: [],
    rules,
    rubrics,
  });
  console.log(
    JSON.stringify(
      { ...statements.keys, agreeing: agreeing.count, checks: checks.count },
      null,
      2,
    ),
  );
  for (const [group, ids] of Object.entries(unread))
    console.log(`${group}: ${ids.length} rules not read`);
} else {
  const file = join(results, dir, 'web-tags.md');
  writeFileSync(
    file,
    webTagsMarkdown(label, readWebTags({ runs, rules, rubrics })),
  );
  console.log(file);
}
