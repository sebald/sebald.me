export interface Io {
  /** The package's `docs/`, null when it is missing */
  docsDir: string | null;
  cwd: string;
  env: Record<string, string | undefined>;
  out: (text: string) => void;
  err: (text: string) => void;
}

/** What a command reads from its call, after Stricli has parsed the flags */
export interface Args {
  positionals: string[];
  json: boolean;
  /** `--limit n` of `blip search` */
  limit: number | null;
  /** `--section <name>` of `blip docs` */
  section: string | null;
  /** `--kind C|P|A|T|F|X` of `blip rules` */
  kind: string | null;
  /** `--open` of `blip rules` */
  open: boolean;
}
