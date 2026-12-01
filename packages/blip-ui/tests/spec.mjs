/**
 * `pnpm --filter @sebald/blip-ui test:spec [spec ...] [--changed] [--no-build]`
 *
 * The kit's behaviour specs (everything in tests/visual except
 * `stories.spec`, the Linux-only screenshots) against a static Storybook
 * build, locally: builds Storybook once (about 15 s), then runs the first
 * project with no retries and the line reporter, in the installed Chrome on
 * a Mac (playwright.config.ts). No dev server, no temp config.
 *
 * - `spec ...`: only those specs, by name (`picker-name`, or a prefix:
 *   `picker` runs every `picker*`), with or without `.spec.ts`
 * - `--changed`: the specs of the changed component and pattern folders
 *   (the branch against `origin/blip-harness` plus the working tree):
 *   `src/components/<x>/` and `src/patterns/<x>/` run `<x>*.spec.ts`. A
 *   change to something shared (tokens, styles, stage, hooks, utils,
 *   providers, parts, index.ts, .storybook) runs all of them; docs alone, none
 * - `--no-build`: reuse the build in `storybook-static`
 */
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const PKG = join(import.meta.dirname, '..');
const SPECS = readdirSync(join(PKG, 'tests', 'visual'))
  .filter(f => f.endsWith('.spec.ts') && f !== 'stories.spec.ts')
  .map(f => f.replace(/\.spec\.ts$/, ''));

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const names = args.filter(a => !a.startsWith('--'));
const base = 'origin/blip-harness';

const git = (...a) =>
  spawnSync('git', ['-C', PKG, ...a], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter(Boolean);

const byPrefix = x => SPECS.filter(s => s === x || s.startsWith(`${x}-`));

let picked;
if (flag('--changed')) {
  const top = git('rev-parse', '--show-toplevel')[0];
  const files = new Set([
    ...git('diff', '--name-only', `${base}...HEAD`),
    ...git('diff', '--name-only', 'HEAD'),
    ...git('ls-files', '--others', '--exclude-standard', '--full-name', top),
  ]);
  const prefix = relative(top, PKG) + '/';
  const found = new Set();
  let shared = false;
  for (const file of files) {
    if (!file.startsWith(prefix)) continue;
    const rel = file.slice(prefix.length);
    const folder = rel.match(/^src\/(?:components|patterns)\/([^/]+)\/.+/);
    if (folder && folder[1] !== 'parts') {
      for (const s of byPrefix(folder[1])) found.add(s);
    } else if (
      rel.startsWith('.storybook/') ||
      (rel.startsWith('src/') &&
        !rel.endsWith('.mdx') &&
        !/\.(test|stories)\./.test(rel) &&
        !/\/examples\//.test(rel))
    ) {
      shared = true;
    }
  }
  picked = shared ? SPECS : [...found];
  console.log(
    shared
      ? 'a shared file changed: all specs'
      : `changed folders: ${picked.join(', ') || 'no spec covers them'}`,
  );
  if (!picked.length) process.exit(0);
} else if (names.length) {
  picked = [];
  for (const raw of names) {
    const name = raw.replace(/^.*\//, '').replace(/\.spec\.ts$/, '');
    const hit = byPrefix(name);
    if (!hit.length) {
      console.error(`No spec "${raw}". Specs: ${SPECS.join(', ')}`);
      process.exit(1);
    }
    picked.push(...hit);
  }
} else {
  picked = SPECS;
}

const run = (cmd, a, env = {}) =>
  spawnSync(cmd, a, {
    cwd: PKG,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  }).status ?? 1;

if (!flag('--no-build')) {
  const status = run('pnpm', ['build-storybook']);
  if (status) process.exit(status);
}

process.exit(
  run(
    'pnpm',
    [
      'exec',
      'playwright',
      'test',
      '--project=chromium',
      '--retries=0',
      '--reporter=line',
      ...picked.map(s => `tests/visual/${s}.spec.ts`),
    ],
    // The build is made: the config's web server only serves it
    { BLIP_SPEC_BUILT: '1' },
  ),
);
