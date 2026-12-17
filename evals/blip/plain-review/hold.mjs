// The plain reviewer's hook (`no-cli-review`), copied into a run as
// `.claude/hooks/review.mjs`. It does what `blip review --hook` does, without
// Blip: where a turn starts it keeps the user's message and the commit, and
// when a turn that changed a UI file ends it holds it once and asks for the
// reviewer. The wording is `blip review --hook`'s (a test keeps it equal).

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = '.claude/review';
const REQUEST = `${DIR}/request.md`;
const START = `${DIR}/start`;

const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const git = (...args) =>
  execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const input = JSON.parse(readFileSync(0, 'utf8'));

if (input.hook_event_name === 'UserPromptSubmit') {
  mkdirSync(join(cwd, DIR), { recursive: true });
  writeFileSync(join(cwd, REQUEST), `${input.prompt ?? ''}\n`);
  writeFileSync(join(cwd, START), git('rev-parse', 'HEAD'));
} else if (
  input.hook_event_name === 'Stop' &&
  input.stop_hook_active !== true
) {
  const start = readFileSync(join(cwd, START), 'utf8');
  const uiFiles = (...args) =>
    git(...args)
      .split('\n')
      .filter(file => /\.[jt]sx$/.test(file));
  const added = uiFiles('ls-files', '--others', '--exclude-standard');
  const files = [
    ...uiFiles('diff', '--name-only', '--diff-filter=d', start),
    ...added,
  ];
  if (files.length > 0) {
    console.error(
      [
        `This turn changed the UI (${files.join(', ')}). Before you finish, have it reviewed: start the agent \`ui-reviewer\`, not in the background, with this prompt:`,
        `Review this turn. The user's request is in ${REQUEST}. What changed: git diff ${start} -- src${added.length > 0 ? `, and the new files ${added.join(', ')}` : ''}`,
        'Add what the user said earlier in the conversation, where it matters for the change. Wait for its report, then finish with a short summary for the user: what you did, what the reviewer fixed, and what needs their decision.',
      ].join('\n\n'),
    );
    process.exitCode = 2;
  }
}
