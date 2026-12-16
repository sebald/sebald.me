import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';

import { loadConfig } from '../config.ts';
import type { Docs } from '../docs-dir.ts';
import { readEvents, recordEvent, recordEvents } from '../events.ts';
import type { Args, Io } from '../io.ts';
import {
  type Changed,
  UnknownRevision,
  changedLines,
  touches,
} from '../validate/changed.ts';
import {
  type Finding,
  checkSource,
  formatFinding,
} from '../validate/findings.ts';

const SOURCE = /\.(?:tsx|jsx|ts|js)$/;

const sources = (pattern: string, cwd: string) =>
  globSync(pattern, { cwd, exclude: f => f.includes('node_modules') })
    .map(file => (isAbsolute(file) ? file : join(cwd, file)))
    .filter(file => SOURCE.test(file))
    .sort();

/** The files an argument names: a file, a folder's sources, or a glob */
const expand = (cwd: string, arg: string): string[] => {
  const path = isAbsolute(arg) ? arg : join(cwd, arg);
  if (existsSync(path)) {
    const stat = statSync(path);
    if (stat.isFile()) return [path];
    if (stat.isDirectory()) return sources('**/*', path);
  }
  if (!/[*?[{]/.test(arg)) return [];
  return sources(arg, cwd);
};

/**
 * The file a Claude Code hook's tool call edited (`tool_input.file_path`),
 * null when there is none or it isn't JSON
 */
export const hookedFile = (input: string): string | null => {
  try {
    const path = JSON.parse(input)?.tool_input?.file_path;
    return typeof path === 'string' && path !== '' ? path : null;
  } catch {
    return null;
  }
};

/** The hook's input from stdin, {} when it isn't a JSON object */
const hookInput = (input: string): Record<string, unknown> => {
  try {
    const value = JSON.parse(input);
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value
      : {};
  } catch {
    return {};
  }
};

/** A path as one inside this folder, null outside it or in node_modules */
const insideOf = (cwd: string, file: string) => {
  const inside = relative(cwd, isAbsolute(file) ? file : join(cwd, file));
  return inside === '' ||
    inside.startsWith('..') ||
    isAbsolute(inside) ||
    inside.split(/[\\/]/).includes('node_modules')
    ? null
    : inside;
};

/**
 * The sources changed since the last commit, inside this folder: changed
 * and untracked files git doesn't ignore. Empty outside a repository
 */
const changedSources = (cwd: string): string[] => {
  const git = (args: string[]) =>
    execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .split('\n')
      .filter(Boolean);
  try {
    return [
      ...new Set([
        ...git(['diff', '--name-only', '--relative', 'HEAD']),
        ...git(['ls-files', '--others', '--exclude-standard']),
      ]),
    ]
      .filter(file => insideOf(cwd, file) !== null)
      .filter(file => SOURCE.test(file) && existsSync(join(cwd, file)))
      .sort();
  } catch {
    return [];
  }
};

/**
 * `blip validate --hook`, run by Claude Code. After an edit (`PostToolUse`)
 * the edited file, when it is a source inside this folder. When the agent
 * ends its turn (`Stop`) every source changed since the last commit, only
 * the lines that changed: an agent that writes files through the shell
 * never edits, and is checked there. Findings go to stderr with exit 2,
 * which Claude Code hands to the agent (on Stop, it goes on working);
 * anything else is silent with exit 0. A second Stop after the findings
 * (`stop_hook_active`) ends the turn: the agent was told once
 */
const hookCommand = (docs: Docs, args: Args, io: Io) => {
  if (args.positionals.length > 0 || args.changedSince || args.json) {
    io.err(
      'blip validate --hook takes no files or other flags: it reads stdin',
    );
    return 2;
  }
  const raw = io.stdin?.() ?? '';
  const input = hookInput(raw);
  let files: string[];
  let changedSince: string | undefined;
  if (input.hook_event_name === 'Stop') {
    if (input.stop_hook_active === true) return 0;
    files = changedSources(io.cwd);
    changedSince = 'HEAD';
  } else {
    const file = hookedFile(raw);
    const inside = file ? insideOf(io.cwd, file) : null;
    if (!inside || !SOURCE.test(inside) || !existsSync(join(io.cwd, inside)))
      return 0;
    files = [inside];
  }
  if (files.length === 0) return 0;
  const out: string[] = [];
  const code = validateCommand(
    docs,
    { positionals: files, json: true, changedSince },
    { ...io, out: text => out.push(text), env: { ...io.env, BLIP_HOOK: '1' } },
  );
  if (code > 1) return 0;
  const { findings } = JSON.parse(out.join('\n')) as { findings: Finding[] };
  if (findings.length === 0) return 0;
  const errors = findings.filter(f => f.severity === 'error').length;
  const what = files.length === 1 ? files[0] : `${files.length} changed files`;
  io.err(
    [
      `blip validate ${what}: ${errors} error${errors === 1 ? '' : 's'}, ${findings.length - errors} warning${findings.length - errors === 1 ? '' : 's'}. Fix them, or say why one doesn't apply.`,
      ...findings.map(formatFinding),
    ].join('\n\n'),
  );
  return 2;
};

export const validateCommand = (docs: Docs, args: Args, io: Io): number => {
  if (args.hook) return hookCommand(docs, args, io);
  if (args.positionals.length === 0) {
    io.err(
      'blip validate needs files: blip validate <files…> [--changed-since <ref>]',
    );
    return 2;
  }
  let config;
  try {
    config = loadConfig(io.cwd);
  } catch (error) {
    io.err(`blip.config.json: ${(error as Error).message}`);
    return 2;
  }
  const files: string[] = [];
  for (const arg of args.positionals) {
    const found = expand(io.cwd, arg);
    if (found.length === 0) {
      io.err(`No file matches ${arg}`);
      return 2;
    }
    files.push(...found);
  }

  const started = performance.now();
  const off = new Set(config.rules.off);
  const seen = new Map<string, number>();
  for (const event of readEvents(io.cwd))
    if (event.event === 'finding' && typeof event.fingerprint === 'string')
      seen.set(event.fingerprint, (seen.get(event.fingerprint) ?? 0) + 1);

  const unique = [...new Set(files)];
  let changed: Map<string, Changed> | null = null;
  if (args.changedSince)
    try {
      changed = changedLines(unique, args.changedSince);
    } catch (error) {
      if (!(error instanceof UnknownRevision)) throw error;
      io.err(`--changed-since: ${error.message}`);
      return 2;
    }
  const findings: Finding[] = [];
  const failed: { file: string; errors: string[] }[] = [];
  const suppressed = new Map<string, number>();
  for (const path of unique) {
    const file = relative(io.cwd, path) || path;
    const result = checkSource(file, readFileSync(path, 'utf8'), {
      rules: docs.rules,
      manifest: docs.manifest,
      off,
    });
    if (!result.ok) {
      failed.push({ file, errors: result.errors });
      recordEvent(io.cwd, io.env, {
        event: 'parse-failed',
        file,
        errors: result.errors.slice(0, 3),
      });
      continue;
    }
    for (const [rule, count] of result.off)
      suppressed.set(rule, (suppressed.get(rule) ?? 0) + count);
    const lines: Changed = changed?.get(path) ?? 'all';
    for (const finding of result.findings)
      if (touches(lines, finding))
        findings.push({
          ...finding,
          attempts: seen.get(finding.fingerprint) ?? 0,
        });
  }

  const errors = findings.filter(f => f.severity === 'error').length;
  recordEvents(io.cwd, io.env, [
    ...[...suppressed].map(([rule, count]) => ({
      event: 'rules-off',
      rule,
      count,
    })),
    ...findings.map(finding => ({
      event: 'finding',
      fingerprint: finding.fingerprint,
      rule: finding.rule,
      file: finding.file,
      attempts: finding.attempts,
    })),
    {
      event: 'validate',
      files: unique.length,
      findings: findings.length,
      errors,
      changedSince: args.changedSince ?? null,
      // Run by the hook after an edit, not asked for by the agent
      ...(io.env.BLIP_HOOK === '1' ? { hook: true } : {}),
      ms: Math.round(performance.now() - started),
    },
  ]);

  if (args.json) {
    io.out(
      JSON.stringify({
        findings,
        parseFailed: failed.map(f => f.file),
        rulesOff: Object.fromEntries(suppressed),
      }),
    );
  } else {
    const parts = findings.map(formatFinding);
    for (const { file } of failed)
      parts.push(`${file}  not checked: it does not parse`);
    const warnings = findings.length - errors;
    const checked = unique.length - failed.length;
    const plural = (n: number, word: string) =>
      `${n} ${word}${n === 1 ? '' : 's'}`;
    parts.push(
      (findings.length === 0
        ? `No findings in ${plural(checked, 'file')}.`
        : `${plural(errors, 'error')}, ${plural(warnings, 'warning')}.`) +
        (failed.length > 0 ? ` ${failed.length} not checked.` : ''),
    );
    io.out(parts.join('\n\n'));
  }
  return errors > 0 ? 1 : 0;
};
