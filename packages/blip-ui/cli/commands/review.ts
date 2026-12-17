import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

import { loadConfig } from '../config.ts';
import type { Docs } from '../docs-dir.ts';
import { recordEvent } from '../events.ts';
import type { Args, Io } from '../io.ts';
import { isOpen, rulesMarkdown } from '../rules.ts';
import { oneLine } from '../search.ts';
import type { Changed } from '../validate/changed.ts';
import { insideOf, startTurn, turnChanges } from '../validate/turn.ts';
import { validateCommand } from './validate.ts';

/** The name the project's copy of the plugin's reviewer goes by */
export const REVIEWER = 'blip-reviewer';

/**
 * Where the packet is written, in the project: the rules alone are longer
 * than what an agent is shown of a command's output. One per folder, written
 * again by each review
 */
export const PACKET = join('.blip', 'review.md');

/** A file that draws something; a turn without one has nothing to review */
const UI = /\.[jt]sx$/;

/** The user's message of a session's turn, kept beside the turn's start */
const requestPath = (cwd: string, turn: string) =>
  join(
    tmpdir(),
    `blip-request-${createHash('sha1').update(`${cwd}\0${turn}`).digest('hex').slice(0, 16)}.txt`,
  );

/** Never throws: a review without the message says so */
export const keepRequest = (cwd: string, turn: string, text: string) => {
  try {
    // The user's own words: nobody else's to read
    writeFileSync(requestPath(cwd, turn), text, { mode: 0o600 });
  } catch {}
};

const requestOf = (cwd: string, turn: string | undefined) => {
  if (turn === undefined) return null;
  try {
    return readFileSync(requestPath(cwd, turn), 'utf8').trim() || null;
  } catch {
    return null;
  }
};

/** `1-4, 9` */
const ranges = (lines: Changed) => {
  if (lines === 'all') return 'all lines';
  const out: [number, number][] = [];
  for (const line of [...lines].sort((a, b) => a - b)) {
    const last = out.at(-1);
    if (last && line === last[1] + 1) last[1] = line;
    else out.push([line, line]);
  }
  return `lines ${out.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ')}`;
};

/** `validate --compiler` on the turn's lines; without the types where `tsc` can't run */
const findingsOf = (docs: Docs, lines: Map<string, Changed>, io: Io) => {
  const call = (compiler: boolean) => {
    const out: string[] = [];
    const code = validateCommand(
      docs,
      { positionals: [...lines.keys()], compiler },
      { ...io, out: text => out.push(text), err: text => out.push(text) },
      lines,
    );
    return { code, text: out.join('\n') };
  };
  const typed = call(true);
  if (typed.code < 2) return typed;
  const plain = call(false);
  return { ...plain, text: `${typed.text}\n\n${plain.text}` };
};

/**
 * Every rule no check covers, by page, with each page's when-not list. All of
 * them, not only those of the parts in use: what is wrong is often the part
 * that isn't there (docs/blip-harness/tasks/reviewer.md)
 */
const rulesToRead = (docs: Docs, off: readonly string[]) =>
  docs.manifest.pages
    .map(({ id }) => {
      const rules = docs.rules
        .filter(
          rule =>
            rule.page === id &&
            !rule.check &&
            !isOpen(rule) &&
            !off.includes(rule.id),
        )
        // `[review]` on every line here says nothing
        .map(rule => ({ ...rule, markers: [] }));
      const whenNot = docs.whenNot[id] ?? [];
      return rules.length + whenNot.length > 0
        ? `### ${id}\n\n${rulesMarkdown(rules, whenNot)}`
        : null;
    })
    .filter(Boolean)
    .join('\n\n');

const packet = (
  docs: Docs,
  {
    request,
    files,
    findings,
    off,
  }: {
    request: string | null;
    files: string[];
    findings: string;
    off: readonly string[];
  },
) =>
  [
    '# The turn to review',
    '## What the user asked for',
    request ?? 'Not recorded.',
    '## What changed',
    files.join('\n'),
    '## What `blip validate` finds on those lines',
    findings,
    '## What Blip has',
    'Open one with `pnpm exec blip docs <id>`.',
    docs.manifest.pages
      .map(page => `- ${page.id}: ${oneLine(page.summary, 120)}`)
      .join('\n'),
    '## The rules no check covers',
    rulesToRead(docs, off),
  ].join('\n\n') + '\n';

/** The hook's input from stdin, {} when it isn't a JSON object */
const hookInput = (raw: string): Record<string, unknown> => {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value
      : {};
  } catch {
    return {};
  }
};

/**
 * `blip review --hook`, run by Claude Code. When the user sends a message it
 * records where the turn starts, as `blip validate --hook` does, and the
 * message. When the agent ends a turn that changed a UI file it holds the
 * stop once (exit 2, the text on stderr goes to the agent) and asks for the
 * reviewer. A turn without such a file, and every turn with `reviewer: false`
 * in `blip.config.json`, gets `blip validate --hook`'s own check instead
 */
const hookCommand = (docs: Docs, io: Io) => {
  const raw = io.stdin?.() ?? '';
  const input = hookInput(raw);
  const turn = String(input.session_id ?? '');
  if (input.hook_event_name === 'UserPromptSubmit') {
    startTurn(io.cwd, turn);
    keepRequest(io.cwd, turn, String(input.prompt ?? ''));
    return 0;
  }
  if (input.hook_event_name !== 'Stop' || input.stop_hook_active === true)
    return 0;
  let wanted = true;
  try {
    wanted = loadConfig(io.cwd).reviewer;
  } catch {}
  const files = [...turnChanges(io.cwd, turn).lines.keys()].filter(file =>
    UI.test(file),
  );
  if (!wanted || files.length === 0)
    return validateCommand(
      docs,
      { positionals: [], hook: true },
      { ...io, stdin: () => raw },
    );
  recordEvent(io.cwd, io.env, {
    event: 'review-asked',
    session: turn,
    files: files.length,
  });
  io.err(
    [
      `This turn changed the UI (${files.map(file => insideOf(io.cwd, file)).join(', ')}). Before you finish, have it reviewed: start the agent \`${REVIEWER}\`, not in the background, with this prompt:`,
      `Review this turn. Start with: pnpm exec blip review --turn ${turn}`,
      'Add what the user said earlier in the conversation, where it matters for the change. Wait for its report, then finish with a short summary for the user: what you did, what the reviewer fixed, and what needs their decision.',
    ].join('\n\n'),
  );
  return 2;
};

/**
 * `blip review`: the turn's packet, written to `.blip/review.md`, and what
 * changed and what `validate` finds printed. `--findings` prints the findings
 * only, for a second look after fixing. Without `--turn` the changes are
 * those since the last commit
 */
export const reviewCommand = (docs: Docs, args: Args, io: Io): number => {
  if (args.positionals.length > 0) {
    io.err('blip review takes no words: blip review [--findings]');
    return 2;
  }
  if (args.hook) return hookCommand(docs, io);
  let config;
  try {
    config = loadConfig(io.cwd);
  } catch (error) {
    io.err(`blip.config.json: ${(error as Error).message}`);
    return 2;
  }
  const { lines } = turnChanges(io.cwd, args.turn ?? '');
  const files = [...lines].map(
    ([file, changed]) => `${relative(io.cwd, file)}  ${ranges(changed)}`,
  );
  if (files.length === 0) {
    io.out(args.json ? JSON.stringify({ files: [] }) : 'Nothing changed.');
    return 0;
  }
  const { text: findings } = findingsOf(docs, lines, io);
  recordEvent(io.cwd, io.env, {
    event: 'review',
    files: files.length,
    findingsOnly: args.findings === true,
    session: args.turn ?? null,
  });
  if (args.findings) {
    io.out(args.json ? JSON.stringify({ files, findings }) : findings);
    return 0;
  }
  const path = join(io.cwd, PACKET);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(
    path,
    packet(docs, {
      request: requestOf(io.cwd, args.turn),
      files,
      findings,
      off: config.rules.off,
    }),
  );
  io.out(
    args.json
      ? JSON.stringify({ packet: PACKET, files, findings })
      : [
          `Read ${PACKET}: what the user asked for, what changed, and the rules to judge it by.`,
          files.join('\n'),
          findings,
        ].join('\n\n'),
  );
  return 0;
};
