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
 *   (the branch against `origin/blip-harness`, then `origin/main`, plus the
 *   working tree): `src/components/<x>/` and `src/patterns/<x>/` run
 *   `<x>*.spec.ts`, and `picker` also its dependents. A changed spec runs
 *   itself. Something shared (tokens, styles, stage, hooks, utils,
 *   providers, parts, index.ts, .storybook), a helper of the specs or the
 *   config, a folder no spec is named for, or no base to compare with: all
 *   of them. Docs alone: none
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

const git = (...a) => {
  const { status, stdout } = spawnSync('git', ['-C', PKG, ...a], {
    encoding: 'utf8',
  });
  return { ok: status === 0, lines: stdout.split('\n').filter(Boolean) };
};

const byPrefix = x => SPECS.filter(s => s === x || s.startsWith(`${x}-`));

// Specs that exercise a component through another's folder: a change to
// the key reaches these too
const DEPENDENTS = {
  picker: [
    'pick-then-edit',
    'filtered-list',
    'menus-and-forms',
    'shop',
    'saves',
    'pause',
  ],
  dialog: ['pause'],
  // The dialog spec drives the pause pattern's camp
  pause: ['dialog'],
  confirm: ['shop', 'saves', 'pause'],
  tabs: ['shop', 'saves'],
  controls: ['pause'],
  'icon-button': ['pause'],
  ledger: ['hud', 'pause'],
  tag: ['hud'],
  readout: ['shop', 'hud'],
  meter: ['hud'],
  window: [
    'hud',
    'form-window',
    'pick-then-edit',
    'menus-and-forms',
    'screen-default',
    'screen-split',
  ],
  form: ['menus-and-forms', 'stepper'],
};

let picked;
if (flag('--changed')) {
  const top = git('rev-parse', '--show-toplevel').lines[0];
  let against = git('diff', '--name-only', `${base}...HEAD`);
  if (!against.ok) {
    console.error(`Cannot diff against ${base}, trying origin/main`);
    against = git('diff', '--name-only', 'origin/main...HEAD');
  }
  let all = false;
  if (!against.ok) {
    console.error('Cannot diff against origin/main either: all specs');
    all = true;
  }
  const files = new Set([
    ...against.lines,
    ...git('diff', '--name-only', 'HEAD').lines,
    ...git('ls-files', '--others', '--exclude-standard', '--full-name', top)
      .lines,
  ]);
  const prefix = relative(top, PKG) + '/';
  const found = new Set();
  const why = [];
  for (const file of files) {
    if (!file.startsWith(prefix)) continue;
    const rel = file.slice(prefix.length);
    if (rel.includes('__screenshots__/')) continue;
    // A spec runs itself; its helpers and the config run every spec
    const spec = rel.match(/^tests\/visual\/([^/]+)\.spec\.ts$/);
    if (spec) {
      if (SPECS.includes(spec[1])) found.add(spec[1]);
      continue;
    }
    if (
      rel.startsWith('tests/visual/') ||
      rel === 'tests/serve.mjs' ||
      rel === 'playwright.config.ts'
    ) {
      all = true;
      why.push(rel);
      continue;
    }
    // Text, docs and examples draw nothing the specs read
    if (
      rel.endsWith('.mdx') ||
      /\.(test|stories)\./.test(rel) ||
      /\/examples\//.test(rel)
    )
      continue;
    const folder = rel.match(/^src\/(?:components|patterns)\/([^/]+)\/.+/);
    if (folder && folder[1] !== 'parts') {
      const x = folder[1];
      const hit = [...byPrefix(x), ...(DEPENDENTS[x] ?? [])];
      // A folder no spec is named for could be exercised by any
      if (!hit.length) {
        all = true;
        why.push(`${rel}, no spec of that name`);
      }
      for (const s of hit) found.add(s);
    } else if (rel.startsWith('.storybook/') || rel.startsWith('src/')) {
      all = true;
      why.push(rel);
    }
  }
  picked = all ? SPECS : [...found];
  console.log(
    all
      ? `all specs (${why.slice(0, 3).join('; ') || 'no base to compare with'})`
      : `changed: ${picked.join(', ') || 'no spec covers them'}`,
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
