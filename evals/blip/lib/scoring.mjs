// What turns a run into its score, as two fingerprints: the collector's scoring
// code and `blip validate`. The tasks' freeze (`SWEEP_RULE`) holds the questions;
// this holds what answers them. A change is allowed, since faults are still
// found, but only with an entry in `scoring-log.json`: why, and the pilot's
// scores before and after. Without one the sweep's rule is not read.

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { loadSidecars } from '../../../packages/blip-ui/cli/build/sidecars.ts';

const REPO = resolve(import.meta.dirname, '../../..');
const BLIP = join(REPO, 'packages/blip-ui');
export const LOG = join(import.meta.dirname, '..', 'scoring-log.json');

/**
 * The code checks, the gates that set a run to 0, the judge and its prompt, the
 * rendered pass, and how a score is added up, compared and read. Left out:
 * `transcript.mjs`, `summary.mjs` and the label tools, which no score reads, and
 * `run-lib.mjs`, which runs the agents
 */
export const SCORING_FILES = [
  'evals/blip/collect.mjs',
  'evals/blip/judge.md',
  ...[
    'aggregate',
    'bounds',
    'checks',
    'compare',
    'judge',
    'regex',
    'rendered',
    'rule',
    'screenshots',
    'tree',
    'validate',
  ].map(name => `evals/blip/lib/${name}.mjs`),
  'packages/blip-ui/tests/visual/layout.ts',
];

/** `blip validate`'s own code and what it reads of the foundations, no tests */
export const validatorFiles = () => [
  ...readdirSync(join(BLIP, 'cli/validate'), {
    recursive: true,
    encoding: 'utf8',
  })
    .filter(
      file =>
        file.endsWith('.ts') &&
        !file.endsWith('.test.ts') &&
        !file.startsWith('fixtures') &&
        file !== 'test-context.ts',
    )
    .sort()
    .map(file => `packages/blip-ui/cli/validate/${file}`),
  'packages/blip-ui/cli/commands/validate.ts',
  'packages/blip-ui/cli/rules.ts',
  ...['classes', 'motion', 'pixel'].map(
    name => `packages/blip-ui/src/foundations/${name}.ts`,
  ),
];

/**
 * The rules a check reports and how hard, not their wording: a reworded rule or
 * a new one without a check changes no score
 */
const checkedRules = () =>
  loadSidecars(join(BLIP, 'src'))
    .flatMap(sidecar => sidecar.rules)
    .filter(rule => rule.check)
    .map(({ id, severity, check, markers }) =>
      [id, severity, check, ...markers].join(' '),
    )
    .sort();

const hashOf = parts =>
  createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 12);

const sources = files =>
  files.flatMap(file => [file, readFileSync(join(REPO, file), 'utf8')]);

export const fingerprint = () => ({
  scoring: hashOf(sources(SCORING_FILES)),
  validator: hashOf([...sources(validatorFiles()), ...checkedRules()]),
});

/** The logged changes, the oldest first; the last one is what may score */
export const readLog = (file = LOG) => JSON.parse(readFileSync(file, 'utf8'));

/** Which part changed since the log's last entry, as text, or null */
export const unlogged = (log = readLog(), now = fingerprint()) => {
  const last = log.at(-1);
  const changed = [
    now.scoring !== last?.scoring && `the scoring code (now ${now.scoring})`,
    now.validator !== last?.validator &&
      `\`blip validate\` (now ${now.validator})`,
  ].filter(Boolean);
  return changed.length
    ? `${changed.join(' and ')} changed without an entry in \`scoring-log.json\``
    : null;
};
