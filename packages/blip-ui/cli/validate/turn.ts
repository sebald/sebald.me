/**
 * What changed during one turn of a coding agent, for `blip validate --hook`.
 * When the user sends a message (`UserPromptSubmit`) the sources that differ
 * from the last commit are copied to a folder of the session's in the
 * system's temp folder, with the commit. When the agent ends its turn
 * (`Stop`) a file is compared with its copy, or with that commit when it had
 * none: so the user's own uncommitted work is never put to the agent, and a
 * commit the agent makes in between hides nothing
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative } from 'node:path';

import { type Changed, changedLines, hunkLines } from './changed.ts';

export const SOURCE = /\.(?:tsx|jsx|ts|js)$/;

/**
 * More changed sources than this are a build's output or a branch switch, not
 * a turn's work: they are not checked, or the hook would run out of time
 */
export const MAX_FILES = 200;

/** A turn's start: when, at which commit, and each changed source's copy */
interface Start {
  at: string;
  head: string | null;
  /** More than `MAX_FILES` sources were changed: nothing was copied */
  tooMany: boolean;
  files: Record<string, string>;
}

export interface Turn {
  /** When it started, null when that was not recorded */
  since: string | null;
  /** The sources changed in it, by absolute path */
  lines: Map<string, Changed>;
}

/** A path as one inside this folder, null outside it or in node_modules */
export const insideOf = (cwd: string, file: string) => {
  const inside = relative(cwd, isAbsolute(file) ? file : join(cwd, file));
  return inside === '' ||
    inside.startsWith('..') ||
    isAbsolute(inside) ||
    inside.split(/[\\/]/).includes('node_modules')
    ? null
    : inside;
};

const git = (cwd: string, args: string[]) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });

/** The last commit, null in a repository without one and outside any */
const headOf = (cwd: string) => {
  try {
    return git(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD']).trim();
  } catch {
    return null;
  }
};

/**
 * The sources in this folder that differ from a commit, and those git neither
 * tracks nor ignores; without a commit, every source git doesn't ignore.
 * Empty outside a repository
 */
const changedSources = (cwd: string, head: string | null): string[] => {
  const list = (args: string[]) => git(cwd, args).split('\0').filter(Boolean);
  const others = ['ls-files', '-z', '--others', '--exclude-standard'];
  try {
    const files = head
      ? [
          ...list(['diff', '--name-only', '-z', '--relative', head]),
          ...list(others),
        ]
      : list([...others, '--cached']);
    return [...new Set(files)]
      .filter(file => SOURCE.test(file) && insideOf(cwd, file) !== null)
      .filter(file => existsSync(join(cwd, file)))
      .sort();
  } catch {
    return [];
  }
};

/** The session's folder; its name is a hash, so an id can't lead elsewhere */
const folderOf = (cwd: string, session: string) =>
  join(
    tmpdir(),
    `blip-turn-${createHash('sha1').update(`${cwd}\0${session}`).digest('hex').slice(0, 16)}`,
  );

/**
 * Records a turn's start, in place of the session's last one. Never throws:
 * a turn without a start is compared with the last commit
 */
export const startTurn = (cwd: string, session: string) => {
  const dir = folderOf(cwd, session);
  try {
    rmSync(dir, { recursive: true, force: true });
    // The copies are the user's sources: nobody else's to read
    mkdirSync(dir, { mode: 0o700 });
    const head = headOf(cwd);
    const changed = changedSources(cwd, head);
    const tooMany = changed.length > MAX_FILES;
    const files: Record<string, string> = {};
    for (const [i, file] of (tooMany ? [] : changed).entries()) {
      files[file] = String(i);
      copyFileSync(join(cwd, file), join(dir, String(i)));
    }
    const start: Start = { at: new Date().toISOString(), head, tooMany, files };
    writeFileSync(join(dir, 'start.json'), JSON.stringify(start));
  } catch {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {}
  }
};

const readStart = (dir: string): Start | null => {
  try {
    return JSON.parse(readFileSync(join(dir, 'start.json'), 'utf8')) as Start;
  } catch {
    return null;
  }
};

/** A file's lines that differ from its copy; all of them when git fails */
const linesSince = (cwd: string, copy: string, file: string): Changed => {
  const args = ['--no-index', '-U0', '-w', '--no-color', '--no-ext-diff'];
  try {
    return hunkLines(git(cwd, ['diff', ...args, '--', copy, file]));
  } catch (error) {
    // Exit 1 is how `--no-index` says that they differ
    const { status, stdout } = error as { status?: number; stdout?: string };
    return status === 1 && stdout ? hunkLines(stdout) : 'all';
  }
};

/** What changed since the turn's start, or since the last commit without one */
export const turnChanges = (cwd: string, session: string): Turn => {
  const dir = folderOf(cwd, session);
  const start = readStart(dir);
  const since = start?.at ?? null;
  const none: Turn = { since, lines: new Map() };
  if (start?.tooMany) return none;
  const head = start ? start.head : headOf(cwd);
  const lines = new Map<string, Changed>();
  const rest: string[] = [];
  for (const file of changedSources(cwd, head)) {
    const path = join(cwd, file);
    const copy = start?.files[file];
    if (copy === undefined) rest.push(path);
    else if (!readFileSync(join(dir, copy)).equals(readFileSync(path)))
      lines.set(path, linesSince(cwd, join(dir, copy), path));
  }
  if (lines.size + rest.length > MAX_FILES) return none;
  const compared = head
    ? changedLines(rest, head)
    : new Map(rest.map(path => [path, 'all' as const]));
  for (const [path, changed] of compared) lines.set(path, changed);
  return { since, lines };
};
