import {
  type CommandContext,
  ExitCode,
  buildApplication,
  buildCommand,
  buildRouteMap,
  run as runApplication,
} from '@stricli/core';

import type { Docs } from './docs-dir.ts';
import { loadDocs } from './docs-dir.ts';
import type { Args, Io } from './io.ts';
import { isKind } from './rules.ts';

/**
 * What every command is given: Stricli's streams, written to the caller's
 * `io`, and the loaded docs. The process's exit code is set by the command
 * (0, 1 for findings of severity error, 2 for a usage error, spec 2.4)
 */
interface Context extends CommandContext {
  readonly process: CommandContext['process'] & {
    exitCode?: number | string | null;
  };
  readonly io: Io;
  readonly docs: Docs;
}

type Command = (docs: Docs, args: Args, io: Io) => number;

const json = {
  kind: 'boolean',
  brief: 'Answer in JSON',
  optional: true,
} as const;

const words = (placeholder: string) =>
  ({
    kind: 'array',
    parameter: { brief: placeholder, placeholder, parse: String },
  }) as const;

/**
 * A command of ours, loaded only when it runs: its module stays unread for
 * every other command (the hook starts one process per edit). The command
 * checks its own positionals so its messages can name what is missing
 */
const command = <F extends Record<string, unknown>>(
  load: () => Promise<Command>,
  brief: string,
  flags: Record<string, unknown>,
  toArgs: (flags: F) => Partial<Args> = () => ({}),
) =>
  buildCommand({
    loader: async () => {
      const run = await load();
      return function (
        this: Context,
        values: F & { json?: boolean },
        ...positionals: string[]
      ) {
        this.process.exitCode = run(
          this.docs,
          {
            positionals,
            json: values.json ?? false,
            limit: null,
            section: null,
            kind: null,
            open: false,
            ...toArgs(values),
          },
          this.io,
        );
      };
    },
    parameters: {
      // oxlint-disable-next-line typescript/no-explicit-any
      flags: { json, ...flags } as any,
      positional: words('words'),
    },
    docs: { brief },
  });

const wholeNumber = (value: string) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1)
    throw new Error('--limit takes a whole number, 1 or more');
  return n;
};

const kind = (value: string) => {
  if (!isKind(value)) throw new Error('--kind takes one of C, P, A, T, F, X');
  return value;
};

const routes = buildRouteMap({
  routes: {
    search: command<{ limit?: number }>(
      () => import('./commands/search.ts').then(m => m.searchCommand),
      'find pages, rules, examples and exports',
      {
        limit: {
          kind: 'parsed',
          parse: wholeNumber,
          brief: 'At most this many hits',
          optional: true,
        },
      },
      values => ({ limit: values.limit ?? null }),
    ),
    docs: command<{ section?: string }>(
      () => import('./commands/docs.ts').then(m => m.docsCommand),
      'print a page, one of its sections, or a rule with its fix',
      {
        section: {
          kind: 'parsed',
          parse: String,
          brief: 'One section, such as props',
          optional: true,
        },
      },
      values => ({ section: values.section ?? null }),
    ),
    examples: command(
      () => import('./commands/examples.ts').then(m => m.examplesCommand),
      'list examples, or print one',
      {},
    ),
    rules: command<{ kind?: string; open?: boolean }>(
      () => import('./commands/rules.ts').then(m => m.rulesCommand),
      'list the rules',
      {
        kind: {
          kind: 'parsed',
          parse: kind,
          brief: 'Only rules of this kind',
          optional: true,
        },
        open: {
          kind: 'boolean',
          brief: 'Include the open questions',
          optional: true,
        },
      },
      values => ({ kind: values.kind ?? null, open: values.open ?? false }),
    ),
  },
  docs: { brief: "Blip UI's docs, examples and rules" },
});

const application = buildApplication(routes, {
  name: 'blip',
  scanner: { caseStyle: 'original' },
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
  // `blip`, `blip --json` and `--help` anywhere print the index: the docs'
  // list of pages, which says more than a usage line
  const rest = argv.filter(arg => arg !== '--json');
  if (rest.length === 0 || argv.some(arg => arg === '--help' || arg === '-h')) {
    const { indexCommand } = await import('./commands/index.ts');
    return indexCommand(docs, argv.includes('--json'), io);
  }
  const context: Context = {
    process: { stdout: lines(io.out), stderr: lines(io.err) },
    io,
    docs,
  };
  await runApplication(application, argv, context);
  const code = Number(context.process.exitCode ?? 0);
  if (code >= 0) return code === ExitCode.CommandRunError ? 1 : code;
  // Stricli's own: an unknown command or flag, a flag without its value
  io.err('blip --help lists the commands.');
  return 2;
};
