/**
 * Which lines of a file changed since a commit (spec Q8): the hunks of
 * `git diff -U0 -w <ref> -- <file>`. An untracked file is all changed, and so
 * is any file outside a git repository or when git fails: better a finding
 * too many than one lost.
 */
import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';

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

export const changedLines = (file: string, ref: string): Changed => {
  const cwd = dirname(file);
  try {
    const tracked = git(cwd, ['ls-files', '--', file]).trim();
    if (!tracked) return 'all';
    return hunkLines(git(cwd, ['diff', '-U0', '-w', ref, '--', file]));
  } catch {
    return 'all';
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
