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

export const validateCommand = (docs: Docs, args: Args, io: Io) => {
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
      if (touches(lines, finding.anchor))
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
