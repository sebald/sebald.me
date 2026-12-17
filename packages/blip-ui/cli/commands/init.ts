import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { DEFAULT_CONFIG } from '../config.ts';
import type { Docs } from '../docs-dir.ts';
import { table } from '../help.ts';
import type { Args, Io } from '../io.ts';
import { REVIEWER } from './review.ts';

/**
 * The lines a project's `CLAUDE.md` gets, the same the eval's runs have
 * (`evals/blip/run-lib.mjs`, `claudeMd`). Without the second one agents never
 * found `validate`
 */
export const CLAUDE_MD_LINES = [
  "Blip UI's docs, examples and rules: `pnpm exec blip`",
  "`pnpm exec blip validate <file>` checks a file against Blip's rules",
] as const;

/** The name the project's copy of the skill goes by */
export const PLAN_SKILL = 'blip-plan';

/** The plugin's plan skill, beside the package's `docs/` */
const pluginSkill = (docsDir: string) =>
  join(dirname(docsDir), 'plugin', 'skills', 'plan', 'SKILL.md');

/**
 * The project's own copy of the plugin's plan skill, named `blip-plan`. A
 * plugin in `node_modules` can't be enabled from a project's settings (Q6);
 * a skill in `.claude/skills` loads everywhere, headless runs in a folder
 * never trusted included. A copy, not a pointer, so the agent reads it in one
 * step; `blip init` after an update brings it up to date
 */
export const projectSkill = (pluginText: string) =>
  pluginText.replace(/^name: plan(\r?)$/m, `name: ${PLAN_SKILL}$1`);

const SKILL = `.claude/skills/${PLAN_SKILL}/SKILL.md`;

const COMMAND = {
  type: 'command',
  command: 'cd "$CLAUDE_PROJECT_DIR" && node_modules/.bin/blip validate --hook',
  timeout: 30,
} as const;

/**
 * The hooks `blip init --hook` adds, the same the eval's `cli-hook` runs have
 * (`evals/blip/run-lib.mjs`, `HOOKS`), one command for all: when the user
 * sends a message, where the turn starts is recorded; after each edit, the
 * edited file is checked; when the agent ends its turn, every source changed
 * in it, for an agent that writes files through the shell and never edits.
 * Findings go back to the agent. The binary directly,
 * not through a package manager: it starts once per edit
 */
export const HOOKS = {
  UserPromptSubmit: { hooks: [COMMAND] },
  PostToolUse: { matcher: 'Edit|Write', hooks: [COMMAND] },
  Stop: { hooks: [COMMAND] },
} as const;

const REVIEW = {
  type: 'command',
  command: 'cd "$CLAUDE_PROJECT_DIR" && node_modules/.bin/blip review --hook',
  timeout: 30,
} as const;

/**
 * The hooks of `blip init --reviewer`, the same the eval's `reviewer` runs
 * have: each edit is checked as before, and `blip review` takes the turn's
 * start, to keep the user's message too, and its end, to ask for the reviewer
 */
export const REVIEWER_HOOKS = {
  UserPromptSubmit: { hooks: [REVIEW] },
  PostToolUse: HOOKS.PostToolUse,
  Stop: { hooks: [REVIEW] },
} as const;

type Hooks = typeof HOOKS | typeof REVIEWER_HOOKS;

/** The project's own copy of the plugin's reviewer, like `projectSkill` */
export const projectReviewer = (pluginText: string) =>
  pluginText.replace(/^name: reviewer(\r?)$/m, `name: ${REVIEWER}$1`);

const AGENT = `.claude/agents/${REVIEWER}.md`;

const pluginReviewer = (docsDir: string) =>
  join(dirname(docsDir), 'plugin', 'agents', 'reviewer.md');

type Settings = { hooks?: Record<string, unknown> };

/**
 * `.claude/settings.json` with the hooks added beside what it has, each one
 * its event lacks; null when all are there already. The reviewer's take the
 * place of `blip validate`'s where both would run at once, and stay when
 * `--hook` is asked for later. Throws when the file isn't a JSON object
 */
export const withHook = (
  text: string | null,
  wanted: Hooks = HOOKS,
): string | null => {
  const settings: Settings = text === null ? {} : JSON.parse(text);
  if (!settings || typeof settings !== 'object' || Array.isArray(settings))
    throw new Error('not a JSON object');
  const hooks = { ...settings.hooks };
  let added = false;
  const has = (entry: unknown, { command }: { command: string }) =>
    JSON.stringify(entry).includes(JSON.stringify(command));
  for (const [event, hook] of Object.entries(wanted)) {
    const had = Array.isArray(hooks[event]) ? (hooks[event] as unknown[]) : [];
    const [own] = hook.hooks;
    if (has(had, own) || has(had, REVIEW)) continue;
    const kept =
      own === REVIEW
        ? had.filter(
            entry => JSON.stringify(entry) !== JSON.stringify(HOOKS.Stop),
          )
        : had;
    hooks[event] = [...kept, hook];
    added = true;
  }
  if (!added) return null;
  return `${JSON.stringify({ ...settings, hooks }, null, 2)}\n`;
};

const SETTINGS = '.claude/settings.json';

const read = (path: string) =>
  existsSync(path) ? readFileSync(path, 'utf8') : null;

/** A line as compared: trimmed, and `/.blip`, `.blip/` and `.blip` alike */
const key = (line: string) => line.trim().replace(/^\/|\/$/g, '');

/** `text` with the `lines` it lacks appended, null when it has them all */
const appended = (text: string | null, lines: readonly string[]) => {
  const has = new Set((text ?? '').split('\n').map(key));
  const missing = lines.filter(line => !has.has(key(line)));
  if (missing.length === 0) return null;
  const eol = text?.includes('\r\n') ? '\r\n' : '\n';
  const head = text ? text.replace(/(\r?\n)*$/, eol + eol) : '';
  return `${head}${missing.join(eol)}${eol}`;
};

/**
 * Sets a game's project up for coding agents: the plan skill, the lines in
 * `CLAUDE.md`, `blip.config.json` and `.blip/` kept out of git. It writes
 * only what is missing or out of date, so a second run changes nothing
 */
export const initCommand = (_docs: Docs, args: Args, io: Io) => {
  if (args.positionals.length > 0) {
    io.err('blip init takes no words: blip init [--hook]');
    return 2;
  }
  const source = io.docsDir && read(pluginSkill(io.docsDir));
  if (!source) {
    io.err(
      'The plan skill is missing from this install: no plugin/ next to the docs.',
    );
    return 2;
  }
  const reviewer = args.reviewer
    ? io.docsDir && read(pluginReviewer(io.docsDir))
    : null;
  if (args.reviewer && !reviewer) {
    io.err(
      'The reviewer is missing from this install: no plugin/ next to the docs.',
    );
    return 2;
  }
  const hooked = args.hook || args.reviewer;
  let hook: string | null = null;
  if (hooked)
    try {
      hook = withHook(
        read(join(io.cwd, SETTINGS)),
        args.reviewer ? REVIEWER_HOOKS : HOOKS,
      );
    } catch (error) {
      io.err(`${SETTINGS}: ${(error as Error).message}`);
      return 2;
    }
  const skill = projectSkill(source);
  const copy = read(join(io.cwd, SKILL));
  const changes = [
    {
      file: SKILL,
      does:
        copy === null
          ? 'the plan skill'
          : 'the plan skill, replacing an older or edited copy',
      text: copy === skill ? null : skill,
    },
    {
      file: 'CLAUDE.md',
      does: 'the lines naming blip',
      text: appended(read(join(io.cwd, 'CLAUDE.md')), CLAUDE_MD_LINES),
    },
    {
      file: 'blip.config.json',
      does: 'the rules turned off, none yet',
      text: existsSync(join(io.cwd, 'blip.config.json'))
        ? null
        : `${JSON.stringify({ rules: DEFAULT_CONFIG.rules }, null, 2)}\n`,
    },
    {
      file: '.gitignore',
      does: ".blip/, blip's event log",
      text: appended(read(join(io.cwd, '.gitignore')), ['.blip/']),
    },
    ...(hooked
      ? [
          {
            file: SETTINGS,
            does: args.reviewer
              ? 'the hooks: blip validate after each edit, a review when a turn that changed the UI ends'
              : 'the hooks: blip validate after each edit and when the agent ends its turn',
            text: hook,
          },
        ]
      : []),
    ...(reviewer
      ? [
          {
            file: AGENT,
            does: 'the reviewer',
            text:
              read(join(io.cwd, AGENT)) === projectReviewer(reviewer)
                ? null
                : projectReviewer(reviewer),
          },
        ]
      : []),
  ];
  const written = changes.filter(c => c.text !== null);
  for (const { file, text } of written) {
    const path = join(io.cwd, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text!);
  }
  if (args.json)
    io.out(
      JSON.stringify({
        written: written.map(c => c.file),
        unchanged: changes.filter(c => c.text === null).map(c => c.file),
      }),
    );
  else if (written.length === 0) io.out('Already set up: nothing changed.');
  else
    io.out(
      [
        'Wrote',
        ...table(written.map(c => [c.file, c.does] as const)),
        '',
        'Run blip init again after updating Blip UI: it brings the skill up to date.',
      ].join('\n'),
    );
  return 0;
};
