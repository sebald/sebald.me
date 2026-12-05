/**
 * Which lines of files changed since a commit (spec Q8): the hunks of one
 * `git diff -U0 -w <ref> -- <files>`. An untracked file is all changed, and
 * so is every file outside a git repository or when git fails: better a
 * finding too many than one lost.
 */
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** `all`, or the changed lines (1-based, of the file as it is now) */
export type Changed = 'all' | Set<number>;

const git = (cwd: string, args: string[]) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });

/** The new side's lines of a `-U0` diff's hunks */
export const hunkLines = (diff: string) => {
  const lines = new Set<number>();
  for (const match of diff.matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = Number(match[1]);
    const count = match[2] === undefined ? 1 : Number(match[2]);
    for (let i = 0; i < count; i++) lines.add(start + i);
    // A deletion (count 0) changed the line it was removed above
    if (count === 0) lines.add(Math.max(start, 1));
  }
  return lines;
};

/** Each file's hunks in one diff, by absolute path */
const lineSets = (diff: string, root: string) => {
  const byFile = new Map<string, Set<number>>();
  for (const section of diff.split(/^diff --git /m).slice(1)) {
    const path = /^\+\+\+ b\/(.+)$/m.exec(section)?.[1];
    if (path) byFile.set(join(root, path), hunkLines(section));
  }
  return byFile;
};

/**
 * The changed lines of each file (absolute paths, all in the repository of
 * the first): two git calls for any number of files
 */
export const changedLines = (
  files: readonly string[],
  ref: string,
): Map<string, Changed> => {
  const all = new Map<string, Changed>(files.map(file => [file, 'all']));
  if (files.length === 0) return all;
  try {
    // git answers with real paths (`/private/var` for `/var` on macOS)
    const real = new Map(files.map(file => [realpathSync(file), file]));
    const cwd = dirname(files[0]!);
    const root = git(cwd, ['rev-parse', '--show-toplevel']).trim();
    const tracked = new Set(
      git(root, ['ls-files', '--full-name', '-z', '--', ...real.keys()])
        .split('\0')
        .filter(Boolean)
        .map(path => join(root, path)),
    );
    const hunks = lineSets(
      git(root, [
        '-c',
        'core.quotePath=false',
        'diff',
        '-U0',
        '-w',
        '--no-color',
        '--src-prefix=a/',
        '--dst-prefix=b/',
        ref,
        '--',
        ...tracked,
      ]),
      root,
    );
    // A tracked file without a hunk did not change
    for (const file of tracked)
      all.set(real.get(file) ?? file, hunks.get(file) ?? new Set());
    return all;
  } catch {
    return all;
  }
};

/** A finding is kept when a changed line lies inside its anchor's lines */
export const touches = (
  changed: Changed,
  anchor: { start: number; end: number },
) => {
  if (changed === 'all') return true;
  for (let line = anchor.start; line <= anchor.end; line++)
    if (changed.has(line)) return true;
  return false;
};
