import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';

import { reviewPrompt } from '../../../evals/blip/run-lib.mjs';
import { PACKET, reviewCommand } from './commands/review.ts';
import type { Docs } from './docs-dir.ts';
import type { Rule } from './rules.ts';

const rule = (id: string, page: string, more: Partial<Rule> = {}): Rule => ({
  id,
  kind: 'C',
  page,
  text: `Text of ${id}.`,
  severity: 'warning',
  markers: [],
  ...more,
});

const page = (id: string) => ({
  id,
  kind: 'component' as const,
  title: id,
  summary: `What ${id} is.`,
  file: `pages/${id}.md`,
});

const docs = {
  manifest: {
    version: '0.0.0',
    pages: [page('dialog'), page('picker'), page('empty')],
    exports: { Dialog: { props: [] }, Title: { props: [] } },
    examples: [],
  },
  pages: [],
  exports: [],
  examples: [],
  rules: [
    rule('C-DIALOG-1', 'dialog', { check: 'dialog-title', severity: 'error' }),
    rule('C-DIALOG-2', 'dialog'),
    rule('C-PICKER-1', 'picker', { markers: ['review'] }),
    rule('C-PICKER-2', 'picker', { markers: ['open'] }),
    rule('C-PICKER-3', 'picker'),
  ],
  whenNot: { picker: [{ text: 'One choice only', use: 'button' }] },
  markdown: () => '',
  source: () => '',
} as unknown as Docs;

const OK = 'export const A = () => <div />;\n';
const NO_TITLE = `import { Dialog } from '@sebald/blip-ui';
export const A = () => <Dialog open>Sure?</Dialog>;
`;

const write = (cwd: string, files: Record<string, string>) => {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), text);
  }
};

const game = (files: Record<string, string> = { 'src/a.tsx': OK }) => {
  const cwd = mkdtempSync(join(tmpdir(), 'blip-review-'));
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd, stdio: 'ignore' });
  write(cwd, { '.gitignore': '.blip/\n', ...files });
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('add', '.');
  git('commit', '-qm', 'first');
  return cwd;
};

const review = (cwd: string, args = {}, stdin = '') => {
  const out: string[] = [];
  const err: string[] = [];
  const code = reviewCommand(
    docs,
    { positionals: [], ...args },
    {
      docsDir: null,
      cwd,
      env: {},
      out: text => out.push(text),
      err: text => err.push(text),
      stdin: () => stdin,
    },
  );
  return { code, out: out.join('\n'), err: err.join('\n') };
};

let sessions = 0;
/** A session of its own: what a turn keeps lies in the shared temp folder */
const session = (cwd: string) => {
  const session_id = `s${process.pid}-${++sessions}`;
  const hook = (input: object) =>
    review(cwd, { hook: true }, JSON.stringify({ session_id, ...input }));
  return {
    id: session_id,
    prompt: (prompt: string) =>
      hook({ hook_event_name: 'UserPromptSubmit', prompt }),
    stop: (stop_hook_active = false) =>
      hook({ hook_event_name: 'Stop', stop_hook_active }),
  };
};

const silent = { code: 0, out: '', err: '' };
const events = (cwd: string) =>
  readFileSync(join(cwd, '.blip/events.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .map(line => JSON.parse(line) as Record<string, unknown>);

describe('blip review --hook', () => {
  it('holds a turn that changed the UI once, naming the agent and the turn', () => {
    const cwd = game();
    const turn = session(cwd);
    assert.deepEqual(turn.prompt('Add a shop'), silent);
    write(cwd, { 'src/shop.tsx': OK });
    const { code, out, err } = turn.stop();
    assert.equal(code, 2);
    assert.equal(out, '');
    assert.match(err, /`blip-reviewer`, not in the background/);
    assert.match(err, /src\/shop\.tsx/);
    assert.ok(err.includes(`\n${reviewPrompt(turn.id)}\n`));
    assert.equal(events(cwd).at(-1)!.event, 'review-asked');
    // The stop after it ends the turn, whatever was done in between
    write(cwd, { 'src/shop.tsx': NO_TITLE });
    assert.deepEqual(turn.stop(true), silent);
  });

  it('leaves a turn without a UI file to validate’s own check', () => {
    const cwd = game({ 'src/a.tsx': OK, 'src/data.ts': 'export {};\n' });
    const turn = session(cwd);
    turn.prompt('Change the prices');
    assert.deepEqual(turn.stop(), silent);
    write(cwd, { 'src/data.ts': 'export const a = 1;\n' });
    assert.deepEqual(turn.stop(), silent);
  });

  it('never asks with reviewer: false, and still reports what validate finds', () => {
    const cwd = game({
      'src/a.tsx': OK,
      'blip.config.json': '{ "reviewer": false }',
    });
    const turn = session(cwd);
    turn.prompt('Add a shop');
    write(cwd, { 'src/shop.tsx': OK });
    assert.deepEqual(turn.stop(), silent);
    write(cwd, { 'src/shop.tsx': NO_TITLE });
    const { code, err } = turn.stop();
    assert.equal(code, 2);
    assert.match(err, /C-DIALOG-1/);
    assert.doesNotMatch(err, /blip-reviewer/);
  });

  it('is silent on input that is no hook’s', () => {
    for (const stdin of ['', '[]', '{', '{"hook_event_name":"PostToolUse"}'])
      assert.deepEqual(review(game(), { hook: true }, stdin), silent, stdin);
  });
});

describe('blip review', () => {
  it('writes the packet: the request, the lines, the findings, every unchecked rule', () => {
    const cwd = game({ 'src/a.tsx': OK, 'src/mine.tsx': OK });
    // The user's own work before the turn is not up for review
    write(cwd, { 'src/mine.tsx': NO_TITLE });
    const turn = session(cwd);
    turn.prompt('Ask before the sale.\nGold stays visible.');
    write(cwd, { 'src/a.tsx': NO_TITLE });
    const { code, out } = review(cwd, { turn: turn.id });
    assert.equal(code, 0);
    assert.match(out, /^Read \.blip\/review\.md/);
    const text = readFileSync(join(cwd, PACKET), 'utf8');
    assert.match(text, /Ask before the sale\.\nGold stays visible\./);
    assert.match(text, /src\/a\.tsx {2}lines 1-2/);
    assert.doesNotMatch(text, /mine\.tsx/);
    assert.match(text, /src\/a\.tsx:2:\d+ {2}error {2}C-DIALOG-1/);
    // All pages, also those of parts the change doesn't use
    assert.match(text, /- empty: What empty is\./);
    const rules = text.slice(text.indexOf('## The rules no check covers'));
    assert.match(rules, /### dialog\n\n- \*\*C-DIALOG-2\*\*/);
    assert.match(rules, /### picker[^#]*C-PICKER-1[^#]*C-PICKER-3/);
    assert.match(rules, /One choice only \(`blip docs button`\)/);
    // Checked, open, and pages without a rule are left out
    assert.doesNotMatch(rules, /C-DIALOG-1|C-PICKER-2|### empty/);
  });

  it('leaves out a rule the project turned off', () => {
    const cwd = game({
      'src/a.tsx': OK,
      'blip.config.json': '{ "rules": { "off": ["C-PICKER-3"] } }',
    });
    write(cwd, { 'src/a.tsx': NO_TITLE });
    review(cwd);
    assert.doesNotMatch(readFileSync(join(cwd, PACKET), 'utf8'), /C-PICKER-3/);
  });

  it('says that types were not checked where tsc can’t run', () => {
    const cwd = game();
    write(cwd, { 'src/b.tsx': NO_TITLE });
    const { out } = review(cwd, { findings: true });
    assert.match(out, /^--compiler: /);
    assert.match(out, /C-DIALOG-1/);
  });

  it('--findings follows the fixes and writes no packet', () => {
    const cwd = game();
    const turn = session(cwd);
    turn.prompt('x');
    write(cwd, { 'src/b.tsx': NO_TITLE });
    const args = { turn: turn.id, findings: true };
    assert.match(review(cwd, args).out, /C-DIALOG-1/);
    write(cwd, { 'src/b.tsx': OK });
    assert.match(review(cwd, args).out, /No findings in 1 file/);
    assert.equal(existsSync(join(cwd, PACKET)), false);
  });

  it('without a turn, reviews what changed since the last commit', () => {
    const cwd = game();
    assert.equal(review(cwd).out, 'Nothing changed.');
    write(cwd, { 'src/b.tsx': OK });
    review(cwd);
    const text = readFileSync(join(cwd, PACKET), 'utf8');
    assert.match(text, /Not recorded\./);
    assert.match(text, /src\/b\.tsx {2}all lines/);
  });
});
