export type RuleKind = 'C' | 'P' | 'A' | 'T' | 'F' | 'X';

export const KINDS = [
  ['C', 'Components'],
  ['P', 'Patterns'],
  ['A', 'Accessibility'],
  ['T', 'Text and content'],
  ['F', 'Foundations'],
  ['X', 'Correctness'],
] as const satisfies readonly (readonly [RuleKind, string])[];

export const isKind = (value: string): value is RuleKind =>
  KINDS.some(([kind]) => kind === value);

/**
 * A rule's `check` when no check of `cli/validate/checks/` finds its faults,
 * only the project's `tsc` does (`blip validate --compiler`)
 */
export const COMPILER = 'compiler';

export type Marker = 'review' | 'open';

/**
 * How a rule stands to what a web developer does by habit: a habit breaks it,
 * a habit meets it, or there is none either way. For reading the evals
 * (docs/blip-harness/tasks/web-tags.md); no command or page shows it
 */
export const WEB = ['contradicts', 'aligns', 'neutral'] as const;

export type Web = (typeof WEB)[number];

export const isWeb = (value: unknown): value is Web =>
  WEB.some(web => web === value);

export interface Rule {
  id: string;
  kind: RuleKind;
  page: string;
  text: string;
  severity: 'error' | 'warning';
  check?: string;
  markers: Marker[];
  /** Required in a sidecar (`checkSidecars`) */
  web?: Web;
  fix?: string;
  source?: string;
}

export interface WhenNot {
  text: string;
  use: string;
}

export interface RulesFile {
  version: string;
  rules: Rule[];
  whenNot: Record<string, WhenNot[]>;
}

const numberOf = (id: string) => Number(/-(\d+)$/.exec(id)?.[1] ?? 0);

const kindIndex = (kind: string) =>
  KINDS.findIndex(([candidate]) => candidate === kind);

export const sortRules = <T extends Pick<Rule, 'id' | 'kind'>>(rules: T[]) =>
  [...rules].sort(
    (a, b) =>
      kindIndex(a.kind) - kindIndex(b.kind) || numberOf(a.id) - numberOf(b.id),
  );

export const isOpen = (rule: Pick<Rule, 'markers'>) =>
  rule.markers.includes('open');

export const flags = (rule: Pick<Rule, 'severity' | 'markers'>) =>
  [
    ...(rule.severity === 'error' ? ['(error)'] : []),
    ...rule.markers.map(marker => `[${marker}]`),
  ].join(' ');

export const ruleInline = (rule: Rule) =>
  [`**${rule.id}**`, flags(rule), rule.text].filter(Boolean).join(' ');

export const RULE_ITEM = /^- \*\*[A-Z]-[A-Z0-9-]+-\d+\*\* .*$/;

const WHEN_NOT = 'When not';

export const whenNotItem = (entry: WhenNot) =>
  `- ${entry.text} (\`blip docs ${entry.use}\`)`;

export const rulesMarkdown = (
  rules: readonly Rule[],
  whenNot: readonly WhenNot[] = [],
) => {
  const shown = sortRules(rules.filter(rule => !isOpen(rule)));
  const groups = [
    ...KINDS.map(([kind, label]) => ({
      label,
      items: shown.filter(rule => rule.kind === kind).map(ruleItem),
    })),
    { label: WHEN_NOT, items: whenNot.map(whenNotItem) },
  ].filter(group => group.items.length > 0);
  return groups
    .map(group =>
      [
        ...(groups.length > 1 ? [`**${group.label}**`, ''] : []),
        ...group.items,
      ].join('\n'),
    )
    .join('\n\n');
};

const ruleItem = (rule: Rule) => `- ${ruleInline(rule)}`;

const LABEL = new RegExp(
  `^\\*\\*(?:${[...KINDS.map(([, label]) => label), WHEN_NOT].join('|')})\\*\\*$`,
);

export const reasoningOf = (markdown: string, id: string) => {
  const sections = markdown.split(/^(?=##\s)/m);
  const section = sections.find(part => part.includes(`**${id}**`));
  if (!section) return null;
  let inWhenNot = false;
  const kept = section.split('\n').filter(line => {
    if (line === `**${WHEN_NOT}**`) {
      inWhenNot = true;
      return false;
    }
    if (inWhenNot && (line === '' || line.startsWith('- '))) return false;
    inWhenNot = false;
    return !RULE_ITEM.test(line) && !LABEL.test(line);
  });
  return (
    kept
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  );
};
