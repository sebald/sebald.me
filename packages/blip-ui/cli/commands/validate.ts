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
  CannotCompile,
  type Compiled,
  compile,
  real,
} from '../validate/compiler.ts';
import {
  type Finding,
  checkSource,
  formatFinding,
} from '../validate/findings.ts';
import {
  SOURCE,
  type Turn,
  insideOf,
  startTurn,
  turnChanges,
} from '../validate/turn.ts';
import { typeFault } from '../validate/type-faults.ts';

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

/** The findings a hook handed to the agent since then, by fingerprint */
const toldSince = (cwd: string, since: string) =>
  new Set(
    readEvents(cwd)
      .filter(
        event =>
          event.event === 'finding' &&
          event.hook === true &&
          String(event.ts) >= since,
      )
      .map(event => event.fingerprint),
  );

/**
 * `blip validate --hook`, run by Claude Code. When the user sends a message
 * (`UserPromptSubmit`) it only records where the turn starts. After an edit
 * (`PostToolUse`) it checks the edited file, when it is a source inside this
 * folder. When the agent ends its turn (`Stop`) it checks the lines of every
 * source changed in the turn: an agent that writes files through the shell
 * never edits, and is checked there. Findings go to stderr with exit 2,
 * which Claude Code hands to the agent (on Stop, it goes on working);
 * anything else is silent with exit 0. What an edit's check said in the same
 * turn is not said again on Stop, and a second Stop after the findings
 * (`stop_hook_active`) ends the turn: the agent is told once
 */
const hookCommand = (docs: Docs, args: Args, io: Io) => {
  if (
    args.positionals.length > 0 ||
    args.changedSince ||
    args.compiler ||
    args.json
  ) {
    io.err(
      'blip validate --hook takes no files or other flags: it reads stdin',
    );
    return 2;
  }
  const raw = io.stdin?.() ?? '';
  const input = hookInput(raw);
  const session = String(input.session_id ?? '');
  if (input.hook_event_name === 'UserPromptSubmit') {
    // Silent, exit 0: output would reach the agent, exit 2 stop the message
    startTurn(io.cwd, session);
    return 0;
  }
  let files: string[];
  let turn: Turn | undefined;
  if (input.hook_event_name === 'Stop') {
    if (input.stop_hook_active === true) return 0;
    turn = turnChanges(io.cwd, session);
    files = [...turn.lines.keys()];
  } else {
    const file = hookedFile(raw);
    const inside = file ? insideOf(io.cwd, file) : null;
    if (!inside || !SOURCE.test(inside) || !existsSync(join(io.cwd, inside)))
      return 0;
    files = [inside];
  }
  if (files.length === 0) return 0;
  const told = turn?.since ? toldSince(io.cwd, turn.since) : new Set();
  const out: string[] = [];
  const code = validateCommand(
    docs,
    { positionals: files, json: true },
    { ...io, out: text => out.push(text), env: { ...io.env, BLIP_HOOK: '1' } },
    turn?.lines,
  );
  if (code > 1) return 0;
  const { findings: all } = JSON.parse(out.join('\n')) as {
    findings: Finding[];
  };
  const findings = all.filter(f => !told.has(f.fingerprint));
  if (findings.length === 0) return 0;
  const errors = findings.filter(f => f.severity === 'error').length;
  const what =
    files.length === 1
      ? insideOf(io.cwd, files[0]!)
      : `${files.length} changed files`;
  io.err(
    [
      `blip validate ${what}: ${errors} error${errors === 1 ? '' : 's'}, ${findings.length - errors} warning${findings.length - errors === 1 ? '' : 's'}. Fix them, or say why one doesn't apply.`,
      ...findings.map(formatFinding),
    ].join('\n\n'),
  );
  return 2;
};

/**
 * `turn`: the lines to check of each file (absolute paths), in place of
 * `--changed-since`; the hook's on Stop
 */
export const validateCommand = (
  docs: Docs,
  args: Args,
  io: Io,
  turn?: Map<string, Changed>,
): number => {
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
  let changed: Map<string, Changed> | null = turn ?? null;
  if (args.changedSince)
    try {
      changed = changedLines(unique, args.changedSince);
    } catch (error) {
      if (!(error instanceof UnknownRevision)) throw error;
      io.err(`--changed-since: ${error.message}`);
      return 2;
    }
  let compiled: Compiled | null = null;
  let compilerMs = 0;
  if (args.compiler) {
    const from = performance.now();
    try {
      compiled = compile(io.cwd);
      if (!unique.some(path => compiled!.files.has(real(path))))
        throw new CannotCompile(
          'tsc checked none of these files: no tsconfig.json includes them.',
        );
    } catch (error) {
      if (!(error instanceof CannotCompile)) throw error;
      io.err(`--compiler: ${error.message}`);
      return 2;
    }
    compilerMs = Math.round(performance.now() - from);
  }
  /** Asked for, and in no `tsconfig.json` */
  const untyped: string[] = [];
  /** Type errors in files not asked for, or on lines that didn't change */
  let elsewhere = compiled?.errors.length ?? 0;
  const findings: Finding[] = [];
  const failed: { file: string; errors: string[] }[] = [];
  const suppressed = new Map<string, number>();
  for (const path of unique) {
    const file = relative(io.cwd, path) || path;
    const id = compiled ? real(path) : path;
    const typeErrors = compiled?.errors.filter(e => e.path === id) ?? [];
    if (compiled && !compiled.files.has(id)) untyped.push(file);
    const result = checkSource(file, readFileSync(path, 'utf8'), {
      rules: docs.rules,
      manifest: docs.manifest,
      off,
      more: context => typeErrors.map(e => typeFault(context, e, docs.rules)),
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
    const kept = result.findings.filter(finding => touches(lines, finding));
    for (const finding of kept)
      findings.push({
        ...finding,
        attempts: seen.get(finding.fingerprint) ?? 0,
      });
    elsewhere -= typeErrors.filter(
      e =>
        lines === 'all' ||
        kept.some(f => f.line <= e.line && e.line <= f.endLine),
    ).length;
  }

  const errors = findings.filter(f => f.severity === 'error').length;
  // Run by the hook, not asked for by the agent
  const byHook = io.env.BLIP_HOOK === '1' ? { hook: true } : {};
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
      ...byHook,
    })),
    {
      event: 'validate',
      files: unique.length,
      findings: findings.length,
      errors,
      changedSince: turn ? 'turn' : (args.changedSince ?? null),
      ...byHook,
      ...(compiled ? { compilerMs, typeErrorsElsewhere: elsewhere } : {}),
      ms: Math.round(performance.now() - started),
    },
  ]);

  if (args.json) {
    io.out(
      JSON.stringify({
        findings,
        parseFailed: failed.map(f => f.file),
        rulesOff: Object.fromEntries(suppressed),
        ...(compiled
          ? { typeErrorsElsewhere: elsewhere, notTypeChecked: untyped }
          : {}),
      }),
    );
  } else {
    const parts = findings.map(formatFinding);
    for (const { file } of failed)
      parts.push(`${file}  not checked: it does not parse`);
    for (const file of untyped)
      parts.push(`${file}  types not checked: no tsconfig.json includes it`);
    const warnings = findings.length - errors;
    const checked = unique.length - failed.length;
    const plural = (n: number, word: string) =>
      `${n} ${word}${n === 1 ? '' : 's'}`;
    parts.push(
      (findings.length === 0
        ? `No findings in ${plural(checked, 'file')}.`
        : `${plural(errors, 'error')}, ${plural(warnings, 'warning')}.`) +
        (failed.length > 0 ? ` ${failed.length} not checked.` : '') +
        (untyped.length > 0
          ? ` Types not checked in ${plural(untyped.length, 'file')}.`
          : '') +
        (elsewhere > 0
          ? ` ${plural(elsewhere, 'type error')} ${args.changedSince ? 'on other lines or ' : ''}in other files: tsc --noEmit lists them.`
          : ''),
    );
    io.out(parts.join('\n\n'));
  }
  return errors > 0 ? 1 : 0;
};
