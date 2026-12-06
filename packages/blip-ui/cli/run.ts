import {
  type Command,
  buildApplication,
  buildCommand,
  buildRouteMap,
  run as runApplication,
  text_en,
} from '@stricli/core';

import type { Docs } from './docs-dir.ts';
import { loadDocs } from './docs-dir.ts';
import { commandHelp, kebab, rootHelp } from './help.ts';
import type { Io } from './io.ts';
import { type Context, type Flags, SPECS, type Spec } from './spec.ts';

/** Exit code when blip itself fails: a command threw */
const CRASHED = 3;

/**
 * A command of ours, loaded only when it runs: its module stays unread for
 * every other command (the hook starts one process per edit). It takes any
 * number of words and checks them itself, so its messages can name what is
 * missing
 */
const command = (spec: Spec): Command<Context> =>
  buildCommand<Flags, string[], Context>({
    loader: async () => {
      const run = await spec.load();
      return function (this: Context, values, ...positionals: string[]) {
        this.process.exitCode = run(
          this.docs,
          { ...values, positionals },
          this.io,
        );
      };
    },
    parameters: {
      flags: spec.flags,
      positional: {
        kind: 'array',
        parameter: { brief: 'words', placeholder: 'words', parse: String },
      },
    },
    docs: { brief: spec.brief },
  });

const routes = buildRouteMap({
  routes: Object.fromEntries(SPECS.map(spec => [spec.name, command(spec)])),
  docs: { brief: "Blip UI's docs, examples and rules" },
});

/** `--changedSince` in Stricli's messages as it is typed: `--changed-since` */
const typed = (message: string) =>
  message.replace(
    /--([a-z]+[A-Z][A-Za-z]*)/g,
    (_, name: string) => `--${kebab(name)}`,
  );

const application = buildApplication(routes, {
  name: 'blip',
  // A word that starts with a dash goes after `--`: blip search -- -webkit
  scanner: {
    caseStyle: 'allow-kebab-for-camel',
    allowArgumentEscapeSequence: true,
  },
  localization: {
    loadText: () => ({
      ...text_en,
      exceptionWhileParsingArguments: (exc, ansiColor) =>
        typed(text_en.exceptionWhileParsingArguments(exc, ansiColor)),
    }),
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
  // `--json` is taken anywhere before `--`, and goes after the command for
  // Stricli
  const escape = argv.indexOf('--');
  const head = escape === -1 ? argv : argv.slice(0, escape);
  const tail = escape === -1 ? [] : argv.slice(escape);
  const words = head.filter(arg => arg !== '--json');
  const asJson = words.length < head.length;

  // `--help` anywhere: the command's own, or the root's. Neither reads the
  // docs, so they answer even from a broken install
  if (words.some(arg => arg === '--help' || arg === '-h')) {
    const spec = SPECS.find(s => s.name === words[0]);
    io.out(spec ? commandHelp(spec, asJson) : rootHelp(asJson));
    return 0;
  }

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
  // `blip` and `blip --json` print the index: the docs' list of pages
  if (words.length === 0 && tail.length === 0)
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
