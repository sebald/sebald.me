/**
 * From a file's source to findings (spec 2.5): parse it, run every check a
 * rule names (the rules in `rules.off` left out), and turn each fault into a
 * finding with its rule's severity, fix and reference, its anchor's lines
 * and a fingerprint that stays the same while the code around it moves.
 */
import { createHash } from 'node:crypto';

import type { Manifest } from '../build/manifest.ts';
import { isOpen, type Rule } from '../rules.ts';
import type { Check, Fault } from './check.ts';
import { CHECKS } from './checks/index.ts';
import { type Context, type Node, parse } from './context.ts';

export interface Finding {
  file: string;
  line: number;
  column: number;
  endLine: number;
  severity: 'error' | 'warning';
  /** A rule's id, or `tsc`'s code for an error that is about none */
  rule: string;
  message: string;
  fix: string;
  ref: string;
  /** The lines of the element it is about */
  anchor: { start: number; end: number };
  /**
   * Which lines a change must touch to report it with `--changed-since`: its
   * own (`line`..`endLine`), for a fault in what is written there (a class, a
   * style, a prop), or any of its element's (`anchor`), for a fault in the
   * element as a whole (a `Dialog` without a `Title`)
   */
  scope: 'own' | 'element';
  fingerprint: string;
  /** How often it was reported before (from the event log) */
  attempts: number;
}

export type Checked =
  | { file: string; ok: true; findings: Finding[]; off: Map<string, number> }
  | { file: string; ok: false; errors: string[] };

/**
 * The checks to run and the rules each names. A check whose rules are all in
 * `rules.off` still runs, so what it would have said is counted
 */
export const plan = (
  rules: readonly Rule[],
  checks: readonly Check[] = CHECKS,
) => {
  const byCheck = new Map<string, Rule[]>();
  for (const rule of rules) {
    if (!rule.check || isOpen(rule)) continue;
    byCheck.set(rule.check, [...(byCheck.get(rule.check) ?? []), rule]);
  }
  return checks
    .filter(check => byCheck.has(check.name))
    .map(check => ({ check, rules: byCheck.get(check.name)! }));
};

/** The name of the function a node is in, or `<module>` */
const enclosingFunction = (context: Context, node: Node) => {
  let name = '<module>';
  let best = -1;
  const visit = (n: Node, label: string) => {
    if (n.start <= node.start && n.end >= node.end && n.start > best) {
      best = n.start;
      name = label;
    }
  };
  for (const statement of context.program.body as Node[]) {
    const declaration =
      statement.type === 'ExportNamedDeclaration' ||
      statement.type === 'ExportDefaultDeclaration'
        ? statement.declaration
        : statement;
    if (!declaration) continue;
    if (declaration.type === 'FunctionDeclaration')
      visit(declaration, declaration.id?.name ?? 'default');
    else if (declaration.type === 'VariableDeclaration')
      for (const d of declaration.declarations as Node[])
        if (d.init) visit(d.init, d.id?.name ?? '?');
        else if (statement.type === 'ExportDefaultDeclaration')
          visit(declaration, 'default');
  }
  return name;
};

const elementName = (context: Context, node: Node) =>
  context.elements.find(el => el.node === node)?.name ?? node.type;

/** Where a fault points */
const startOf = (fault: Fault) => (fault.at ?? fault.anchor).start;

/** `tsc`'s code in a rule's place */
const foreign = (code: string): Rule => ({
  id: code,
  kind: 'X',
  page: '',
  text: '',
  severity: 'error',
  markers: [],
});

/** Checks one file's source against the rules */
export const checkSource = (
  file: string,
  source: string,
  options: {
    rules: readonly Rule[];
    manifest: Manifest | null;
    off?: ReadonlySet<string>;
    checks?: readonly Check[];
    /** More faults, of the compiler pass; one a check found too only gives it its message */
    more?: (context: Context) => Fault[];
  },
): Checked => {
  const parsed = parse(file, source, options.manifest);
  if (!parsed.ok) return { file, ok: false, errors: parsed.errors };
  const context = parsed.context;
  const off = options.off ?? new Set<string>();
  const suppressed = new Map<string, number>();
  const raw: { fault: Fault; rule: Rule }[] = [];

  for (const { check, rules } of plan(options.rules, options.checks)) {
    let faults: Fault[];
    try {
      faults = check.run(context);
    } catch (error) {
      throw new Error(
        `check ${check.name} failed on ${file}: ${(error as Error).message}`,
        { cause: error },
      );
    }
    for (const fault of faults) {
      const rule = fault.rule
        ? rules.find(r => r.id === fault.rule)
        : rules.length === 1
          ? rules[0]
          : undefined;
      if (!rule)
        throw new Error(
          `check ${check.name} reported ${fault.rule ? `rule ${fault.rule}, which names it not` : 'no rule, and several rules name it'}`,
        );
      if (off.has(rule.id)) {
        suppressed.set(rule.id, (suppressed.get(rule.id) ?? 0) + 1);
        continue;
      }
      raw.push({ fault, rule });
    }
  }

  const inOrder = (a: (typeof raw)[number], b: (typeof raw)[number]) =>
    startOf(a.fault) - startOf(b.fault) || a.rule.id.localeCompare(b.rule.id);
  raw.sort(inOrder);

  // After the checks' own, so those keep their fingerprints with and without
  const more: typeof raw = [];
  for (const fault of options.more?.(context) ?? []) {
    const rule = fault.code
      ? foreign(fault.code)
      : options.rules.find(r => r.id === fault.rule);
    if (!rule) throw new Error(`no rule ${fault.rule}`);
    const known = [...raw, ...more].find(
      k => k.rule.id === rule.id && startOf(k.fault) === startOf(fault),
    );
    if (known) {
      // `tsc` also knows the closest name
      known.fault = { ...known.fault, message: fault.message };
      continue;
    }
    if (off.has(rule.id))
      suppressed.set(rule.id, (suppressed.get(rule.id) ?? 0) + 1);
    else more.push({ fault, rule });
  }
  more.sort(inOrder);

  // The fingerprint counts repeats of one rule and tag in one function
  const ordinals = new Map<string, number>();
  const findings = [...raw, ...more].map(({ fault, rule }) => {
    const at = fault.at ?? fault.anchor;
    const line = context.lineOf(at.start);
    const lineStart = context.source.lastIndexOf('\n', at.start - 1) + 1;
    const fn = enclosingFunction(context, fault.anchor);
    const tag = fault.tag ?? elementName(context, fault.anchor);
    const key = `${rule.id}\u0000${file}\u0000${fn}\u0000${tag}`;
    const ordinal = ordinals.get(key) ?? 0;
    ordinals.set(key, ordinal + 1);
    return {
      file,
      line,
      column: at.start - lineStart + 1,
      endLine: context.lineOf(at.end),
      severity: rule.severity,
      rule: rule.id,
      message: fault.message,
      fix: rule.fix ?? '',
      ref: fault.code ? '' : `blip docs ${rule.id}`,
      anchor: {
        start: context.lineOf(fault.anchor.start),
        end: context.lineOf(fault.anchor.end),
      },
      scope: fault.scope ?? 'element',
      fingerprint: createHash('sha1')
        .update(`${key}\u0000${ordinal}`)
        .digest('hex')
        .slice(0, 12),
      attempts: 0,
    } satisfies Finding;
  });
  if (more.length > 0)
    findings.sort((a, b) => a.line - b.line || a.column - b.column);
  return { file, ok: true, findings, off: suppressed };
};

/** A finding as the agent reads it */
export const formatFinding = (finding: Finding) =>
  [
    `${finding.file}:${finding.line}:${finding.column}  ${finding.severity}  ${finding.rule}`,
    `  ${finding.message}`,
    ...(finding.fix
      ? [`  fix: ${finding.fix.split('\n').join('\n       ')}`]
      : []),
    ...(finding.ref ? [`  ref: ${finding.ref}`] : []),
  ].join('\n');
