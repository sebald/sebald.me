import type { RuleKind } from './rules.ts';

export interface Io {
  /** The package's `docs/`, null when it is missing */
  docsDir: string | null;
  cwd: string;
  env: Record<string, string | undefined>;
  out: (text: string) => void;
  err: (text: string) => void;
  /** What was piped in: the tool call `blip validate --hook` is handed */
  stdin?: () => string;
}

/**
 * What a command reads from its call: its words, and the flags Stricli
 * parsed (each one only on the commands that take it)
 */
export interface Args {
  positionals: string[];
  json?: boolean;
  /** `--limit n` of `blip search` */
  limit?: number;
  /** `--section <name>` of `blip docs` */
  section?: string;
  /** `--kind C|P|A|T|F|X` of `blip rules` */
  kind?: RuleKind;
  /** `--open` of `blip rules` */
  open?: boolean;
  /** `--changed-since <ref>` of `blip validate` */
  changedSince?: string;
  /** `--compiler` of `blip validate` */
  compiler?: boolean;
  /** `--hook` of `blip validate`, `blip review` and `blip init` */
  hook?: boolean;
  /** `--turn <id>` of `blip review` */
  turn?: string;
  /** `--findings` of `blip review` */
  findings?: boolean;
  /** `--reviewer` of `blip init` */
  reviewer?: boolean;
}
