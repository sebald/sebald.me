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

export const MAX_FILES = 200;

interface Start {
  at: string;
  head: string | null;
  tooMany: boolean;
  files: Record<string, string>;
}

export interface Turn {
  since: string | null;
  lines: Map<string, Changed>;
}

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

const headOf = (cwd: string) => {
  try {
    return git(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD']).trim();
  } catch {
    return null;
  }
};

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

const folderOf = (cwd: string, session: string) =>
  join(
    tmpdir(),
    `blip-turn-${createHash('sha1').update(`${cwd}\0${session}`).digest('hex').slice(0, 16)}`,
  );

export const startTurn = (cwd: string, session: string) => {
  const dir = folderOf(cwd, session);
  try {
    rmSync(dir, { recursive: true, force: true });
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
