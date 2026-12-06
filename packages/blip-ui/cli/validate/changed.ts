/**
 * Which lines of files changed since a commit (spec Q8): the hunks of
 * `git diff -U0 -w <ref>`, per repository the files are in. An untracked
 * file is all changed, and so is every file outside a git repository or
 * when git fails: better a finding too many than one lost. A revision the
 * repository doesn't have is an error, never a silent "all"
 */
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** `all`, or the changed lines (1-based, of the file as it is now) */
export type Changed = 'all' | Set<number>;

/** `--changed-since` names a revision a file's repository doesn't have */
export class UnknownRevision extends Error {
  constructor(ref: string, root: string) {
    super(`unknown revision ${ref} in ${root}`);
  }
}

const git = (cwd: string, args: string[]) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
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

/**
 * A path as a diff's header writes it: git ends one with a space by a tab,
 * and quotes one with a quote, backslash or control character
 */
const headerPath = (raw: string) => {
  const path = raw.replace(/\t$/, '');
  if (!path.startsWith('"')) return path;
  return path
    .slice(1, -1)
    .replace(/\\([\\"tn])/g, (_, c: string) =>
      c === 't' ? '\t' : c === 'n' ? '\n' : c,
    );
};

/**
 * Each file's hunks in one diff, by absolute path: the new side's `+++`,
 * or `rename to` for a file moved and not changed (which has no hunks)
 */
export const lineSets = (diff: string, root: string) => {
  const byFile = new Map<string, Set<number>>();
  for (const section of diff.split(/^diff --git /m).slice(1)) {
    const raw =
      /^\+\+\+ b\/(.+)$/m.exec(section)?.[1] ??
      /^rename to (.+)$/m.exec(section)?.[1];
    if (raw) byFile.set(join(root, headerPath(raw)), hunkLines(section));
  }
  return byFile;
};

/** The repository a folder is in, or null */
const rootOf = (dir: string) => {
  try {
    return git(dir, ['rev-parse', '--show-toplevel']).trim();
  } catch {
    return null;
  }
};

/** The old paths of the files that were renamed since `ref`, among `paths` */
const renamedFrom = (root: string, ref: string, paths: Set<string>) => {
  const fields = git(root, ['diff', '-M', '--name-status', '-z', ref]).split(
    '\0',
  );
  const from: string[] = [];
  for (let i = 0; i < fields.length;) {
    const status = fields[i]!;
    if (/^[RC]/.test(status)) {
      if (paths.has(join(root, fields[i + 2]!)))
        from.push(join(root, fields[i + 1]!));
      i += 3;
    } else i += 2;
  }
  return from;
};

/** One repository's tracked files' changed lines, by real path */
const changedIn = (root: string, ref: string, files: Iterable<string>) => {
  try {
    git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
  } catch {
    throw new UnknownRevision(ref, root);
  }
  const tracked = new Set(
    git(root, ['ls-files', '--full-name', '-z', '--', ...files])
      .split('\0')
      .filter(Boolean)
      .map(path => join(root, path)),
  );
  if (tracked.size === 0) return new Map<string, Set<number>>();
  // The old path of a moved file goes in the pathspec too, or git can't
  // pair the move and counts every line as new
  const pathspec = [...tracked, ...renamedFrom(root, ref, tracked)];
  const hunks = lineSets(
    git(root, [
      'diff',
      '-U0',
      '-w',
      '-M',
      '--no-color',
      '--no-ext-diff',
      '--src-prefix=a/',
      '--dst-prefix=b/',
      ref,
      '--',
      ...pathspec,
    ]),
    root,
  );
  // A tracked file without a hunk did not change
  return new Map(
    [...tracked].map(file => [file, hunks.get(file) ?? new Set<number>()]),
  );
};

/**
 * The changed lines of each file (absolute paths, in any number of
 * repositories): three git calls per repository, not per file. Throws
 * `UnknownRevision` when a repository lacks `ref`
 */
export const changedLines = (
  files: readonly string[],
  ref: string,
): Map<string, Changed> => {
  const result = new Map<string, Changed>(files.map(file => [file, 'all']));
  const roots = new Map<string, string | null>();
  // git answers with real paths (`/private/var` for `/var` on macOS)
  const byRoot = new Map<string, Map<string, string>>();
  for (const file of files) {
    const dir = dirname(file);
    if (!roots.has(dir)) roots.set(dir, rootOf(dir));
    const root = roots.get(dir);
    if (!root) continue;
    const group = byRoot.get(root) ?? new Map<string, string>();
    group.set(realpathSync(file), file);
    byRoot.set(root, group);
  }
  for (const [root, real] of byRoot) {
    let lines;
    try {
      lines = changedIn(root, ref, real.keys());
    } catch (error) {
      if (error instanceof UnknownRevision) throw error;
      continue;
    }
    for (const [file, set] of lines) result.set(real.get(file) ?? file, set);
  }
  return result;
};

/**
 * A finding is kept when a changed line lies inside its own lines (a class, a
 * style, a prop: so a template's faults stay out of an edit beside them) or,
 * for a fault in the element as a whole, inside its element's lines
 */
export const touches = (
  changed: Changed,
  finding: {
    line: number;
    endLine: number;
    anchor: { start: number; end: number };
    scope: 'own' | 'element';
  },
) => {
  if (changed === 'all') return true;
  const { start, end } =
    finding.scope === 'own'
      ? { start: finding.line, end: finding.endLine }
      : finding.anchor;
  for (let line = start; line <= end; line++)
    if (changed.has(line)) return true;
  return false;
};
