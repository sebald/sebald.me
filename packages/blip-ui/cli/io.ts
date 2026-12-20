import type { RuleKind } from './rules.ts';

export interface Io {
  docsDir: string | null;
  cwd: string;
  env: Record<string, string | undefined>;
  out: (text: string) => void;
  err: (text: string) => void;
  /** What was piped in: the tool call `blip validate --hook` is handed */
  stdin?: () => string;
}

export interface Args {
  positionals: string[];
  json?: boolean;
  limit?: number;
  section?: string;
  kind?: RuleKind;
  open?: boolean;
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
