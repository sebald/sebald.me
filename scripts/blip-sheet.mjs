#!/usr/bin/env node
/**
 * `pnpm blip:sheet [<rev>] [--out <dir>]`: a contact sheet of the baselines
 * a commit changed (default HEAD), old beside new, so one page is opened
 * instead of many PNGs. The old and new versions are copied out with
 * `git show` into the output dir (default a temp dir) next to an
 * `index.html` with relative paths; the path of the page is printed.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const outArg = outAt === -1 ? undefined : args[outAt + 1];
const rev =
  args.find((a, i) => !a.startsWith('--') && i !== outAt + 1) ?? 'HEAD';

const git = (...a) =>
  execFileSync('git', a, {
    maxBuffer: 1 << 28,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
const lines = (...a) =>
  git(...a)
    .toString()
    .split('\n')
    .filter(Boolean);

const status = lines(
  'diff',
  '--name-status',
  '--no-renames',
  `${rev}~1`,
  rev,
  '--',
  ':(glob)**/__screenshots__/**',
);
if (!status.length) {
  console.log(`${rev} changed no baselines.`);
  process.exit(0);
}

const out = outArg ?? mkdtempSync(join(tmpdir(), 'blip-sheet-'));
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cards = [];

for (const line of status) {
  const [kind, path] = line.split('\t');
  const flat = path.replace(/\//g, '__');
  const side = (at, dir) => {
    if (kind === (dir === 'old' ? 'A' : 'D')) return `<span>none</span>`;
    mkdirSync(join(out, dir), { recursive: true });
    writeFileSync(join(out, dir, flat), git('show', `${at}:${path}`));
    return `<img src="${dir}/${encodeURI(flat)}" alt="${dir}">`;
  };
  cards.push(`<section>
<h2>${escape(path)} <small>${{ A: 'new', D: 'removed', M: 'changed' }[kind] ?? kind}</small></h2>
<div><figure><figcaption>old</figcaption>${side(`${rev}~1`, 'old')}</figure>
<figure><figcaption>new</figcaption>${side(rev, 'new')}</figure></div>
</section>`);
}

const page = `<!doctype html><meta charset="utf-8"><title>Baselines of ${escape(rev)}</title>
<style>
body{background:#111;color:#ddd;font:14px/1.4 ui-monospace,monospace;margin:16px}
h2{font-size:13px;margin:24px 0 6px}small{color:#999}
div{display:flex;gap:16px;align-items:flex-start}
figure{margin:0}figcaption{color:#999;margin-bottom:4px}
img{max-width:48vw;image-rendering:pixelated;background:#000;outline:1px solid #333}
</style>
<h1>${escape(rev)}: ${status.length} baseline(s)</h1>
${cards.join('\n')}`;
const file = join(out, 'index.html');
writeFileSync(file, page);
console.log(file);
