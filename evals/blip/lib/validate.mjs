// Layer 1 of the collector, measure 2 (spec 3.5): `blip validate` over a
// run's `src/`, with the collector's own copy of the CLI (this repo's
// `packages/blip-ui/dist`), so `no-cli` is measured the same way as the rest

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { collectorEnv, rootCommit } from './tree.mjs';

/** The CLI `pnpm --filter @sebald/blip-ui run prepack` builds */
export const VALIDATOR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../packages/blip-ui/dist/cli/bin.js',
);

/** What a group of rules is about, by its id's prefix */
const GROUPS = {
  colours: /^F-COLOUR-/,
  lengths: /^F-(?:LENGTH|SPACING)-/,
  motion: /^F-MOTION-/,
};

const sourcesUnder = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) sourcesUnder(path, out);
    else if (/\.(?:tsx?|jsx?)$/.test(entry.name)) out.push(path);
  }
  return out.sort();
};

const count = (findings, test) => findings.filter(test).length;

/** `validate --json`'s output as the run's measure 2 */
export const summariseFindings = ({ findings, parseFailed }) => {
  const byRule = {};
  for (const finding of findings)
    byRule[finding.rule] = (byRule[finding.rule] ?? 0) + 1;
  return {
    ran: true,
    errors: count(findings, f => f.severity === 'error'),
    warnings: count(findings, f => f.severity === 'warning'),
    byRule: Object.fromEntries(
      Object.entries(byRule).sort(([a], [b]) => (a < b ? -1 : 1)),
    ),
    invented: {
      exports: count(findings, f => f.rule === 'X-IMPORT-1'),
      props: count(findings, f => f.rule === 'X-PROP-1'),
      values: count(findings, f => f.rule === 'X-VALUE-1'),
    },
    ...Object.fromEntries(
      Object.entries(GROUPS).map(([group, rule]) => [
        group,
        count(findings, f => rule.test(f.rule)),
      ]),
    ),
    parseFailed: parseFailed.length,
  };
};

/**
 * Validates a run's `src/`, whatever the task's scope: only findings on
 * lines changed since the run's first commit (committed or not, whitespace
 * aside; a file the agent added is all changed), so the template's own
 * faults never count (spec 3.5): the CLI's own filter, what an agent is told
 * (`validate-own-lines`). `ran: false` with the reason
 * when there is no CLI or it fails
 */
export const validateRun = (cwd, validator = VALIDATOR) => {
  const result = validateFindings(cwd, validator);
  return 'findings' in result ? summariseFindings(result) : result;
};

/**
 * `validate --json`'s findings on a run's own lines, each with its file,
 * line, rule and message (`validateRun` counts them; the label page lists
 * them), or `ran: false` with the reason
 */
export const validateFindings = (cwd, validator = VALIDATOR) => {
  if (!validator || !existsSync(validator))
    return { ran: false, reason: 'no CLI: build packages/blip-ui first' };
  const files = sourcesUnder(join(cwd, 'src'));
  if (files.length === 0) return { findings: [], parseFailed: [] };
  const args = [
    validator,
    'validate',
    ...files,
    '--json',
    '--changed-since',
    rootCommit(cwd),
  ];
  const result = spawnSync(process.execPath, args, {
    cwd,
    env: collectorEnv(),
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0 && result.status !== 1)
    return {
      ran: false,
      // It ran on the run's files and failed: not clean, not left out
      failed: true,
      reason: `exit ${result.status}: ${(result.stderr || result.stdout).trim().split('\n')[0]}`,
    };
  return JSON.parse(result.stdout);
};
