import type { RuleKind } from './rules.ts';

export interface Io {
  docsDir: string | null;
  cwd: string;
  env: Record<string, string | undefined>;
  out: (text: string) => void;
  err: (text: string) => void;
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
  hook?: boolean;
}
