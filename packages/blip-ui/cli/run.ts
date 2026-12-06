import {
  type CommandContext,
  type FlagParametersForType,
  buildApplication,
  buildCommand,
  buildRouteMap,
  run as runApplication,
} from '@stricli/core';

import type { Docs } from './docs-dir.ts';
import { loadDocs } from './docs-dir.ts';
import type { Args, Io } from './io.ts';
import { KINDS } from './rules.ts';

/**
 * What every command is given: Stricli's streams, written to the caller's
 * `io`, and the loaded docs. The command sets the exit code (spec 2.4),
 * Stricli its own negative ones for a usage error
 */
interface Context extends CommandContext {
  readonly process: CommandContext['process'] & { exitCode?: number };
  readonly io: Io;
  readonly docs: Docs;
}

type Flags = Omit<Args, 'positionals'>;

/** Exit code when blip itself fails: a command threw */
const CRASHED = 3;

const json = {
  kind: 'boolean',
  brief: 'Answer in JSON',
  optional: true,
} as const;

/**
 * A command of ours, loaded only when it runs: its module stays unread for
 * every other command (the hook starts one process per edit). It takes any
 * number of words and checks them itself, so its messages can name what is
 * missing
 */
const command = <F extends Flags>(
  load: () => Promise<(docs: Docs, args: Args, io: Io) => number>,
  brief: string,
  flags: FlagParametersForType<F, Context>,
) =>
  buildCommand<F, string[], Context>({
    loader: async () => {
      const run = await load();
      return function (this: Context, values, ...positionals) {
        this.process.exitCode = run(
          this.docs,
          { ...values, positionals },
          this.io,
        );
      };
    },
    parameters: {
      flags,
      positional: {
        kind: 'array',
        parameter: { brief: 'words', placeholder: 'words', parse: String },
      },
    },
    docs: { brief },
  });

const routes = buildRouteMap({
  routes: {
    search: command<Pick<Flags, 'json' | 'limit'>>(
      () => import('./commands/search.ts').then(m => m.searchCommand),
      'find pages, rules, examples and exports',
      {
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
          optional: true,
        },
      },
    ),
    docs: command<Pick<Flags, 'json' | 'section'>>(
      () => import('./commands/docs.ts').then(m => m.docsCommand),
      'print a page, one of its sections, or a rule with its fix',
      {
        json,
        section: {
          kind: 'parsed',
          parse: String,
          brief: 'One section, such as props',
          optional: true,
        },
      },
    ),
    examples: command<Pick<Flags, 'json'>>(
      () => import('./commands/examples.ts').then(m => m.examplesCommand),
      'list examples, or print one',
      { json },
    ),
    rules: command<Pick<Flags, 'json' | 'kind' | 'open'>>(
      () => import('./commands/rules.ts').then(m => m.rulesCommand),
      'list the rules',
      {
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
    ),
    validate: command<Pick<Flags, 'json' | 'changedSince'>>(
      () => import('./commands/validate.ts').then(m => m.validateCommand),
      "check a game's files against the rules",
      {
        json,
        changedSince: {
          kind: 'parsed',
          parse: String,
          brief: 'Only findings on lines changed since this git ref',
          optional: true,
        },
      },
    ),
  },
  docs: { brief: "Blip UI's docs, examples and rules" },
});

const application = buildApplication(routes, {
  name: 'blip',
  // A word that starts with a dash goes after `--`: blip search -- -webkit
  scanner: {
    caseStyle: 'allow-kebab-for-camel',
    allowArgumentEscapeSequence: true,
  },
  determineExitCode: () => CRASHED,
});

/** A stream that hands Stricli's lines to `io`, which adds its own newline */
const lines = (write: (text: string) => void) => ({
  write: (text: string) => write(text.replace(/\n$/, '')),
  getColorDepth: () => 1,
});

/** Runs one `blip` call and returns its exit code */
export const run = async (argv: readonly string[], io: Io): Promise<number> => {
  if (!io.docsDir) {
    io.err(
      'The docs are missing from this install: no docs/manifest.json next to the CLI.',
    );
    return 2;
  }
  let docs: Docs;
  try {
    docs = loadDocs(io.docsDir);
  } catch (error) {
    io.err(
      `The docs in ${io.docsDir} can't be read: ${(error as Error).message}`,
    );
    return 2;
  }
  // `--json` is taken anywhere before `--`, and goes after the command for
  // Stricli. `blip`, `blip --json` and `--help` print the index: the docs'
  // list of pages, which says more than a usage line
  const escape = argv.indexOf('--');
  const head = escape === -1 ? argv : argv.slice(0, escape);
  const tail = escape === -1 ? [] : argv.slice(escape);
  const words = head.filter(arg => arg !== '--json');
  const asJson = words.length < head.length;
  if (
    (words.length === 0 && tail.length === 0) ||
    words.some(arg => arg === '--help' || arg === '-h')
  )
    return (await import('./commands/index.ts')).indexCommand(docs, asJson, io);
  const context: Context = {
    process: { stdout: lines(io.out), stderr: lines(io.err) },
    io,
    docs,
  };
  await runApplication(
    application,
    [...words, ...(asJson ? ['--json'] : []), ...tail],
    context,
  );
  const code = context.process.exitCode ?? 0;
  if (code >= 0) return code;
  // Stricli's own: an unknown command or flag, a flag without its value
  io.err('blip --help lists the commands.');
  return 2;
};
