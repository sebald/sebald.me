/**
 * The `blip` commands, defined once: Stricli's routes (`run.ts`), the root
 * help, each command's help and the index's list (`help.ts`) are all read
 * from here, so they can't drift apart
 */
import type { CommandContext, FlagParametersForType } from '@stricli/core';

import type { Docs } from './docs-dir.ts';
import type { Args, Io } from './io.ts';
import { KINDS } from './rules.ts';

/**
 * What every command is given: Stricli's streams, written to the caller's
 * `io`, and the loaded docs. The command sets the exit code (spec 2.4),
 * Stricli its own negative ones for a usage error
 */
export interface Context extends CommandContext {
  readonly process: CommandContext['process'] & { exitCode?: number };
  readonly io: Io;
  readonly docs: Docs;
}

/** `changedSince` as it is typed: `changed-since` */
type Kebab<S extends string> = S extends `${infer H}${infer T}`
  ? `${H extends Lowercase<H> ? H : `-${Lowercase<H>}`}${Kebab<T>}`
  : S;

/**
 * The flags as they are typed, `Args`' names in kebab case: Stricli's
 * messages, its suggestions and our help all print them so
 */
type Named = Omit<Args, 'positionals'>;
export type Flags = { [K in keyof Named as Kebab<K>]: Named[K] };

export type CommandFn = (docs: Docs, args: Args, io: Io) => number;

/** One command: how it runs, and what its help says */
export interface Spec<F extends Flags = Flags> {
  name: string;
  /** Its words, after `blip <name>`: `<words…>`, `[<page> | <id>]`, none */
  words: string;
  /** What it does, one line */
  brief: string;
  /** One call that runs as written in a game's folder */
  example: string;
  /**
   * The example reads or writes a game's files, not only the docs: the docs
   * build runs the others, the edge test these, in a repository of its own
   */
  exampleReadsGame?: true;
  /**
   * For a hook or an agent that is told of it: in neither the index nor the
   * root help, so an agent in a project without it isn't led there
   */
  hidden?: true;
  load: () => Promise<CommandFn>;
  flags: FlagParametersForType<F, Context>;
}

/** The example's words after `blip`, as `run` takes them */
export const exampleArgv = (spec: Spec) => spec.example.split(' ').slice(1);

/** The exit codes, the same for every command */
export const EXIT_CODES = [
  [0, 'done, a search without hits too'],
  [1, 'validate found an error'],
  [2, 'usage error, or no such page or file'],
  [3, 'blip itself failed'],
] as const;

const json = {
  kind: 'boolean',
  brief: 'Answer in JSON',
  optional: true,
} as const;

const spec = <F extends Flags>(s: Spec<F>) => s as unknown as Spec;

export const SPECS: readonly Spec[] = [
  spec<Pick<Flags, 'json' | 'limit'>>({
    name: 'search',
    words: '<words…>',
    brief: 'find pages, rules, examples, exports',
    example: 'blip search picker focus --limit 5',
    load: () => import('./commands/search.ts').then(m => m.searchCommand),
    flags: {
      json,
      limit: {
        kind: 'parsed',
        parse: value => {
          const n = Number(value);
          if (!Number.isInteger(n) || n < 1)
            throw new Error('takes a whole number, 1 or more');
          return n;
        },
        brief: 'At most this many hits',
        placeholder: 'n',
        optional: true,
      },
    },
  }),
  spec<Pick<Flags, 'json' | 'section'>>({
    name: 'docs',
    words: '<page | export | rule-id>',
    brief: 'print a page, one section or a rule',
    example: 'blip docs picker --section props',
    load: () => import('./commands/docs.ts').then(m => m.docsCommand),
    flags: {
      json,
      section: {
        kind: 'parsed',
        parse: String,
        brief: 'Only this section, such as props',
        placeholder: 'name',
        optional: true,
      },
    },
  }),
  spec<Pick<Flags, 'json'>>({
    name: 'examples',
    words: '[<page> | <id>]',
    brief: 'list examples, or print one',
    example: 'blip examples picker',
    load: () => import('./commands/examples.ts').then(m => m.examplesCommand),
    flags: { json },
  }),
  spec<Pick<Flags, 'json' | 'kind' | 'open'>>({
    name: 'rules',
    words: '[<page>]',
    brief: 'list the rules',
    example: 'blip rules picker --kind C',
    load: () => import('./commands/rules.ts').then(m => m.rulesCommand),
    flags: {
      json,
      kind: {
        kind: 'enum',
        values: KINDS.map(([kind]) => kind),
        brief: 'Only rules of this kind',
        optional: true,
      },
      open: {
        kind: 'boolean',
        brief: 'Include the open questions',
        optional: true,
      },
    },
  }),
  spec<Pick<Flags, 'json' | 'changed-since' | 'compiler' | 'hook'>>({
    name: 'validate',
    words: '<files | folders…>',
    brief: 'check files against the rules',
    example: 'blip validate src --changed-since HEAD',
    exampleReadsGame: true,
    load: () => import('./commands/validate.ts').then(m => m.validateCommand),
    flags: {
      json,
      'changed-since': {
        kind: 'parsed',
        parse: String,
        brief:
          'Only findings touched by changes since this git revision: a class, style or prop by its own lines, an element by any line inside it',
        placeholder: 'rev',
        optional: true,
      },
      compiler: {
        kind: 'boolean',
        brief:
          'Also run the project’s tsc: its errors about Blip as findings with what is allowed, the others as they are',
        optional: true,
        // For the reviewer: too slow for every edit, so not in the overview
        hidden: true,
      },
      hook: {
        kind: 'boolean',
        brief:
          'As a Claude Code hook: the edited file from the tool call on stdin, or on Stop the lines changed in the turn; its findings on stderr with exit 2, nothing when it has none or lies outside this folder',
        optional: true,
        // For Claude Code, not the agent: `blip init --hook` writes it
        hidden: true,
      },
    },
  }),
  spec<Pick<Flags, 'json' | 'turn' | 'findings' | 'hook'>>({
    name: 'review',
    words: '',
    brief: 'write what a reviewer needs to judge a change to .blip/review.md',
    example: 'blip review',
    exampleReadsGame: true,
    hidden: true,
    load: () => import('./commands/review.ts').then(m => m.reviewCommand),
    flags: {
      json,
      turn: {
        kind: 'parsed',
        parse: String,
        brief:
          'The turn to review, as the hook names it; without it, the changes since the last commit',
        placeholder: 'id',
        optional: true,
      },
      findings: {
        kind: 'boolean',
        brief: 'Only what blip validate finds on the changed lines',
        optional: true,
      },
      hook: {
        kind: 'boolean',
        brief:
          'As a Claude Code hook: holds the end of a turn that changed the UI once and asks for the reviewer',
        optional: true,
        hidden: true,
      },
    },
  }),
  spec<Pick<Flags, 'json' | 'hook' | 'reviewer'>>({
    name: 'init',
    words: '',
    brief: 'set a game up for coding agents',
    example: 'blip init',
    exampleReadsGame: true,
    load: () => import('./commands/init.ts').then(m => m.initCommand),
    flags: {
      json,
      hook: {
        kind: 'boolean',
        brief:
          'Also Claude Code hooks in .claude/settings.json: blip validate after each edit and when the agent ends its turn, its findings handed to the agent',
        optional: true,
      },
      reviewer: {
        kind: 'boolean',
        brief:
          'Also the hooks and a reviewer agent: a turn that changed the UI ends with a review',
        optional: true,
        // Not measured yet (docs/blip-harness/tasks/reviewer.md)
        hidden: true,
      },
    },
  }),
];
