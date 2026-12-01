#!/usr/bin/env node
/**
 * `pnpm blip:check [--all] [--base <rev>]`: the checks CI runs for Blip UI
 * work, in parallel, picked by what changed (the branch against its base
 * plus the working tree). Docs, MDX, rules and examples only: the docs
 * build, format, changeset. Any .ts/.tsx under a package's src or cli: also
 * typecheck, lint and the unit tests. `--all` runs everything. One line per
 * step with its time; exits 1 when any step fails (its output follows).
 */
import { spawn, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const all = args.includes('--all');
const baseAt = args.indexOf('--base');
const base = baseAt === -1 ? 'origin/blip-harness' : args[baseAt + 1];

const git = (...a) =>
  spawnSync('git', a, { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);

const changed = new Set([
  ...git('diff', '--name-only', `${base}...HEAD`),
  ...git('diff', '--name-only', 'HEAD'),
  ...git('ls-files', '--others', '--exclude-standard'),
]);

const code = [...changed].some(f =>
  /^packages\/[^/]+\/(src|cli)\/.*\.tsx?$/.test(f),
);
const kit = [...changed].some(f => f.startsWith('packages/blip-ui/'));

const STEPS = [
  {
    name: 'docs build',
    cmd: 'pnpm --filter @sebald/blip-ui run prepack',
    when: all || kit,
  },
  { name: 'format', cmd: 'pnpm format:check', when: true },
  { name: 'changeset', cmd: 'pnpm changeset:check', when: true },
  {
    name: 'typecheck',
    cmd: 'pnpm --filter @sebald/blip-ui run typecheck',
    when: all || code,
  },
  { name: 'lint', cmd: 'pnpm lint', when: all || code },
  { name: 'unit tests', cmd: 'pnpm test', when: all || code },
].filter(s => s.when);

console.log(
  `${all ? 'all checks' : code ? 'kit code changed' : 'docs and rules only'}: ${STEPS.map(s => s.name).join(', ')}`,
);

const run = ({ name, cmd }) =>
  new Promise(resolve => {
    const start = Date.now();
    const child = spawn(cmd, {
      shell: true,
      env: { ...process.env, FORCE_COLOR: '0' },
    });
    let out = '';
    child.stdout.on('data', d => (out += d));
    child.stderr.on('data', d => (out += d));
    child.on('close', status => {
      const secs = ((Date.now() - start) / 1000).toFixed(1);
      console.log(
        `${status === 0 ? 'ok  ' : 'FAIL'} ${name.padEnd(11)} ${secs}s`,
      );
      resolve({ name, status, out });
    });
  });

const results = await Promise.all(STEPS.map(run));
const failed = results.filter(r => r.status !== 0);
for (const { name, out } of failed)
  console.log(
    `\n--- ${name} ---\n${out.trimEnd().split('\n').slice(-40).join('\n')}`,
  );
process.exit(failed.length ? 1 : 0);
