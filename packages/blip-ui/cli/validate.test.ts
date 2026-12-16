/**
 * `blip validate` end to end, on files in a temp folder: the changed lines
 * of a git repository, `rules.off`, a file that does not parse, and the
 * time a 200-line file takes. The rules come from the sidecars, so no pack
 * step is needed.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { parseExports } from './build/exports.ts';
import { loadSidecars } from './build/sidecars.ts';
import { validateCommand } from './commands/validate.ts';
import type { Docs } from './docs-dir.ts';
import type { Io } from './io.ts';
import { MAX_FILES } from './validate/turn.ts';

const ROOT = join(import.meta.dirname, '..');

const docs = {
  rules: loadSidecars(join(ROOT, 'src')).flatMap(s => s.rules),
  manifest: {
    version: '0.0.0',
    pages: [],
    examples: [],
    exports: Object.fromEntries(
      parseExports(readFileSync(join(ROOT, 'src', 'index.ts'), 'utf8')).map(
        entry => [entry.name, { page: null, kind: entry.kind }],
      ),
    ),
  },
} as unknown as Docs;

const folder = () => mkdtempSync(join(tmpdir(), 'blip-validate-'));

const validate = (cwd: string, args: string[], changedSince?: string) => {
  const out: string[] = [];
  const err: string[] = [];
  const io: Io = {
    docsDir: null,
    cwd,
    env: {},
    out: text => out.push(text),
    err: text => err.push(text),
  };
  const code = validateCommand(
    docs,
    { positionals: args, json: true, changedSince },
    io,
  );
  return {
    code,
    result: out.length > 0 ? JSON.parse(out.join('\n')) : null,
    err: err.join('\n'),
  };
};

const events = (cwd: string) =>
  readFileSync(join(cwd, '.blip', 'events.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .map(line => JSON.parse(line) as Record<string, unknown>);

/** Two Dialogs without a Title, each its own element */
const TWO_DIALOGS = `import { Content, Dialog } from '@sebald/blip-ui';

export const Both = () => (
  <>
    <Dialog open>
      <Content>First.</Content>
    </Dialog>
    <Dialog open>
      <Content>Second.</Content>
    </Dialog>
  </>
);
`;

const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', args, { cwd, stdio: 'ignore' });

/** A repository with the files committed */
const repo = (files: Record<string, string>) => {
  const cwd = folder();
  git(cwd, 'init', '-q');
  git(cwd, 'config', 'user.email', 'test@example.com');
  git(cwd, 'config', 'user.name', 'Test');
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(cwd, name, '..'), { recursive: true });
    writeFileSync(join(cwd, name), text);
  }
  git(cwd, 'add', '.');
  git(cwd, 'commit', '-qm', 'first');
  return cwd;
};

const lines = (result: { findings: { line: number }[] }) =>
  result.findings.map(f => f.line);

describe('blip validate', () => {
  it('reports a fault in an element with a changed line, not one in an untouched element', () => {
    const cwd = repo({ 'both.tsx': TWO_DIALOGS });
    writeFileSync(
      join(cwd, 'both.tsx'),
      TWO_DIALOGS.replace('Second.', 'Second, changed.'),
    );

    const all = validate(cwd, ['both.tsx']);
    assert.deepEqual(
      all.result.findings.map((f: { line: number }) => f.line),
      [5, 8],
    );
    const changed = validate(cwd, ['both.tsx'], 'HEAD');
    assert.equal(changed.code, 1);
    assert.deepEqual(
      changed.result.findings.map((f: { rule: string; line: number }) => [
        f.rule,
        f.line,
      ]),
      [['C-DIALOG-1', 8]],
    );
  });

  it("reports a class's fault only when its own lines change, not for an edit beside it", () => {
    const panel = `export const Panel = () => (
  <div className="bg-red-500 p-window">
    <p>Hi</p>
  </div>
);
`;
    const cwd = repo({ 'panel.tsx': panel });
    // An edit inside the div: the template's colour is not the edit's fault
    writeFileSync(join(cwd, 'panel.tsx'), panel.replace('Hi', 'Hello'));
    assert.deepEqual(validate(cwd, ['panel.tsx'], 'HEAD').result.findings, []);
    // A colour written on a changed line is
    writeFileSync(
      join(cwd, 'panel.tsx'),
      panel.replace('<p>Hi</p>', '<p className="text-white">Hi</p>'),
    );
    assert.deepEqual(
      validate(cwd, ['panel.tsx'], 'HEAD').result.findings.map(
        (f: { rule: string; line: number; scope: string }) => [
          f.rule,
          f.line,
          f.scope,
        ],
      ),
      [['F-COLOUR-1', 3, 'own']],
    );
  });

  it("reports a class's fault that depends on more than its lines for an edit elsewhere in the element", () => {
    const menu = `import { Button } from '@sebald/blip-ui';
import { cn } from './cn';

export const Menu = () => (
  <div className="p-cursor">
    <Button>Go</Button>
    <span
      className={cn(
        'animate-bui-blink',
        'motion-reduce:animate-none',
      )}
    />
  </div>
);
`;
    const cwd = repo({ 'menu.tsx': menu });
    // The only control removed, the guard dropped: neither class line changes
    writeFileSync(
      join(cwd, 'menu.tsx'),
      menu
        .replace('    <Button>Go</Button>\n', '')
        .replace("        'motion-reduce:animate-none',\n", ''),
    );
    assert.deepEqual(
      validate(cwd, ['menu.tsx'], 'HEAD')
        .result.findings.map((f: { rule: string; scope: string }) => [
          f.rule,
          f.scope,
        ])
        .sort(),
      [
        ['F-MOTION-5', 'element'],
        ['F-SPACING-2', 'element'],
      ],
    );
  });

  it('reports nothing for a rule in rules.off, and logs one rules-off event', () => {
    const cwd = folder();
    writeFileSync(join(cwd, 'both.tsx'), TWO_DIALOGS);
    writeFileSync(
      join(cwd, 'blip.config.json'),
      JSON.stringify({ rules: { off: ['C-DIALOG-1'] } }),
    );
    const { code, result } = validate(cwd, ['both.tsx']);
    assert.equal(code, 0);
    assert.deepEqual(result.findings, []);
    assert.deepEqual(result.rulesOff, { 'C-DIALOG-1': 2 });
    const off = events(cwd).filter(e => e.event === 'rules-off');
    assert.deepEqual(
      off.map(e => [e.rule, e.count]),
      [['C-DIALOG-1', 2]],
    );
  });

  it('checks nothing in a file that does not parse, and exits 0', () => {
    const cwd = folder();
    writeFileSync(
      join(cwd, 'cut.tsx'),
      TWO_DIALOGS.slice(0, TWO_DIALOGS.indexOf('</Dialog>')),
    );
    const { code, result } = validate(cwd, ['cut.tsx']);
    assert.equal(code, 0);
    assert.deepEqual(result.findings, []);
    assert.deepEqual(result.parseFailed, ['cut.tsx']);
    assert.ok(events(cwd).some(e => e.event === 'parse-failed'));
  });

  it('finds the changed lines of a file whose name has a space', () => {
    const cwd = repo({ 'two dialogs.tsx': TWO_DIALOGS });
    writeFileSync(
      join(cwd, 'two dialogs.tsx'),
      TWO_DIALOGS.replace('Second.', 'Second, changed.'),
    );
    assert.deepEqual(
      lines(validate(cwd, ['two dialogs.tsx'], 'HEAD').result),
      [8],
    );
  });

  it('counts a moved, unchanged file as unchanged', () => {
    const cwd = repo({ 'both.tsx': TWO_DIALOGS });
    mkdirSync(join(cwd, 'moved'));
    git(cwd, 'mv', 'both.tsx', 'moved/both.tsx');
    const { code, result } = validate(cwd, ['moved/both.tsx'], 'HEAD');
    assert.equal(code, 0);
    assert.deepEqual(result.findings, []);
  });

  it('exits 2 on a revision the repository does not have, never reporting everything', () => {
    const cwd = repo({ 'both.tsx': TWO_DIALOGS });
    const { code, result, err } = validate(cwd, ['both.tsx'], 'no-such-rev');
    assert.equal(code, 2);
    assert.equal(result, null);
    assert.match(err, /unknown revision no-such-rev/);
  });

  it('scopes each file by its own repository, and a file outside any as all changed', () => {
    const cwd = repo({ 'both.tsx': TWO_DIALOGS });
    const outside = folder();
    writeFileSync(join(outside, 'loose.tsx'), TWO_DIALOGS);
    const { result } = validate(
      cwd,
      ['both.tsx', join(outside, 'loose.tsx')],
      'HEAD',
    );
    assert.deepEqual(
      result.findings.map((f: { file: string }) =>
        f.file.endsWith('loose.tsx'),
      ),
      [true, true],
    );
  });

  it('answers --json with findings, parseFailed and rulesOff', () => {
    const cwd = folder();
    writeFileSync(join(cwd, 'both.tsx'), TWO_DIALOGS);
    const { result } = validate(cwd, ['both.tsx']);
    assert.deepEqual(Object.keys(result).sort(), [
      'findings',
      'parseFailed',
      'rulesOff',
    ]);
    assert.deepEqual(Object.keys(result.findings[0]).sort(), [
      'anchor',
      'attempts',
      'column',
      'endLine',
      'file',
      'fingerprint',
      'fix',
      'line',
      'message',
      'ref',
      'rule',
      'scope',
      'severity',
    ]);
  });

  it('takes a folder for its sources', () => {
    const cwd = folder();
    mkdirSync(join(cwd, 'src', 'ui'), { recursive: true });
    writeFileSync(join(cwd, 'src', 'ui', 'both.tsx'), TWO_DIALOGS);
    writeFileSync(join(cwd, 'src', 'notes.md'), '# not a source');
    const { result } = validate(cwd, ['src']);
    assert.deepEqual(lines(result), [5, 8]);
  });

  it('checks a 200-line file in under 300 ms', () => {
    const cwd = folder();
    const rows = Array.from(
      { length: 18 },
      (_, i) => `      <Window>
        <Title>Window ${i}</Title>
        <Content className="p-window text-[0.85em]">Line ${i}</Content>
        <Actions>
          <Picker>
            <PickerItem id="a${i}" onSelect={go}>Go</PickerItem>
          </Picker>
        </Actions>
        <Legend keys={[['Enter', 'confirm']]} touch="Tap a line" />
        <div className="flex gap-related transition-opacity duration-150 ease-bui-out" />
      </Window>`,
    );
    const source = `import { Actions, Content, Legend, Picker, PickerItem, Stage, Title, Window } from '@sebald/blip-ui';

export const Many = ({ go }: { go: () => void }) => (
  <Stage>
    <>
${rows.join('\n')}
    </>
  </Stage>
);
`;
    assert.ok(source.split('\n').length >= 190, 'about 200 lines');
    writeFileSync(join(cwd, 'many.tsx'), source);
    const started = performance.now();
    const { code } = validate(cwd, ['many.tsx']);
    const ms = performance.now() - started;
    assert.equal(code, 0);
    assert.ok(ms < 300, `${Math.round(ms)} ms`);
  });
});

describe('blip validate --hook', () => {
  const hook = (cwd: string, stdin: string) => {
    const out: string[] = [];
    const err: string[] = [];
    const code = validateCommand(
      docs,
      { positionals: [], hook: true },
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
  const call = (file_path: string) =>
    JSON.stringify({ tool_name: 'Edit', tool_input: { file_path } });

  it('hands the findings of the edited file to the agent with exit 2', () => {
    const cwd = folder();
    mkdirSync(join(cwd, 'src'));
    writeFileSync(join(cwd, 'src', 'menu.tsx'), TWO_DIALOGS);
    const { code, out, err } = hook(cwd, call(join(cwd, 'src', 'menu.tsx')));
    assert.equal(code, 2);
    assert.equal(out, '');
    assert.match(err, /^blip validate src\/menu\.tsx: 2 errors, 0 warnings\./);
    assert.match(err, /src\/menu\.tsx:\d+/);
    const last = events(cwd).at(-1)!;
    assert.equal(last.event, 'validate');
    assert.equal(last.hook, true);
  });

  it('says nothing with exit 0 for a clean file, one elsewhere, or no file', () => {
    const cwd = folder();
    mkdirSync(join(cwd, 'src'));
    writeFileSync(join(cwd, 'src', 'ok.tsx'), 'export const A = () => null;\n');
    writeFileSync(join(cwd, 'notes.md'), TWO_DIALOGS);
    const outside = join(folder(), 'menu.tsx');
    writeFileSync(outside, TWO_DIALOGS);
    for (const stdin of [
      call(join(cwd, 'src', 'ok.tsx')),
      call('src/ok.tsx'),
      call(join(cwd, 'notes.md')),
      call(outside),
      call(join(cwd, 'src', 'gone.tsx')),
      JSON.stringify({ tool_input: {} }),
      'not json',
      '',
    ])
      assert.deepEqual(hook(cwd, stdin), { code: 0, out: '', err: '' }, stdin);
  });

  it("says nothing for a file that doesn't parse yet", () => {
    const cwd = folder();
    writeFileSync(join(cwd, 'half.tsx'), 'export const A = () => <div>;\n');
    assert.deepEqual(hook(cwd, call(join(cwd, 'half.tsx'))), {
      code: 0,
      out: '',
      err: '',
    });
  });

  const stop = (active = false) =>
    JSON.stringify({
      hook_event_name: 'Stop',
      session_id: 's',
      stop_hook_active: active,
    });
  const prompt = JSON.stringify({
    hook_event_name: 'UserPromptSubmit',
    session_id: 's',
  });
  const silent = { code: 0, out: '', err: '' };
  const commit = (cwd: string) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=t',
        '-c',
        'user.email=t@example.com',
        'commit',
        '-qam',
        'x',
      ],
      { cwd },
    );

  it('on Stop, checks the lines changed since the last commit, written any way', () => {
    const cwd = repo({
      'src/old.tsx': TWO_DIALOGS,
      'src/kept.tsx': 'export const A = () => null;\n',
    });
    // Written through the shell, never edited: one new file, one changed
    writeFileSync(join(cwd, 'src', 'new.tsx'), TWO_DIALOGS);
    writeFileSync(
      join(cwd, 'src', 'kept.tsx'),
      'export const A = () => null;\n' + TWO_DIALOGS,
    );
    writeFileSync(join(cwd, 'notes.md'), TWO_DIALOGS);
    const { code, err } = hook(cwd, stop());
    assert.equal(code, 2);
    assert.match(err, /^blip validate 2 changed files: 4 errors, 0 warnings\./);
    assert.match(err, /src\/new\.tsx:\d+/);
    assert.match(err, /src\/kept\.tsx:\d+/);
    // The committed file's findings are not the agent's
    assert.doesNotMatch(err, /src\/old\.tsx/);
    assert.equal(events(cwd).at(-1)!.hook, true);
  });

  it('on Stop, lets the turn end the second time, or with nothing changed', () => {
    const cwd = repo({ 'src/old.tsx': TWO_DIALOGS });
    assert.deepEqual(hook(cwd, stop()), { code: 0, out: '', err: '' });
    writeFileSync(join(cwd, 'src', 'new.tsx'), TWO_DIALOGS);
    assert.deepEqual(hook(cwd, stop(true)), { code: 0, out: '', err: '' });
    // Outside a repository nothing is known to be changed
    const loose = folder();
    writeFileSync(join(loose, 'menu.tsx'), TWO_DIALOGS);
    assert.deepEqual(hook(loose, stop()), { code: 0, out: '', err: '' });
  });

  it("on Stop, leaves out what was uncommitted before the user's message", () => {
    const cwd = repo({ 'src/ok.tsx': 'export const A = () => null;\n' });
    writeFileSync(join(cwd, 'src', 'mine.tsx'), TWO_DIALOGS);
    writeFileSync(join(cwd, 'src', 'ok.tsx'), TWO_DIALOGS);
    assert.deepEqual(hook(cwd, prompt), silent);
    assert.deepEqual(hook(cwd, stop()), silent);
    // The agent adds to a file that was changed before: only its lines count
    writeFileSync(
      join(cwd, 'src', 'mine.tsx'),
      TWO_DIALOGS +
        TWO_DIALOGS.replace(/^import.*\n/, '').replace('Both', 'More'),
    );
    const { code, err } = hook(cwd, stop());
    assert.equal(code, 2);
    assert.match(err, /^blip validate src\/mine\.tsx: 2 errors, 0 warnings\./);
    assert.equal(events(cwd).at(-1)!.changedSince, 'turn');
    // The next message starts a new turn
    assert.deepEqual(hook(cwd, prompt), silent);
    assert.deepEqual(hook(cwd, stop()), silent);
  });

  it('on Stop, still checks what the agent committed in the turn', () => {
    const cwd = repo({ 'src/ok.tsx': 'export const A = () => null;\n' });
    hook(cwd, prompt);
    writeFileSync(join(cwd, 'src', 'ok.tsx'), TWO_DIALOGS);
    commit(cwd);
    assert.equal(hook(cwd, stop()).code, 2);
  });

  it("on Stop, doesn't repeat what it said after an edit in the turn", () => {
    const cwd = repo({ 'src/ok.tsx': 'export const A = () => null;\n' });
    hook(cwd, prompt);
    writeFileSync(join(cwd, 'src', 'ok.tsx'), TWO_DIALOGS);
    assert.equal(hook(cwd, call(join(cwd, 'src', 'ok.tsx'))).code, 2);
    assert.deepEqual(hook(cwd, stop()), silent);
    writeFileSync(join(cwd, 'src', 'new.tsx'), TWO_DIALOGS);
    const { err } = hook(cwd, stop());
    assert.match(err, /src\/new\.tsx:\d+/);
    assert.doesNotMatch(err, /src\/ok\.tsx/);
  });

  it('on Stop, checks new files in a repository without a commit', () => {
    const cwd = folder();
    execFileSync('git', ['init', '-q'], { cwd });
    writeFileSync(join(cwd, 'mine.tsx'), TWO_DIALOGS);
    hook(cwd, prompt);
    assert.deepEqual(hook(cwd, stop()), silent);
    writeFileSync(join(cwd, 'new.tsx'), TWO_DIALOGS);
    const { code, err } = hook(cwd, stop());
    assert.equal(code, 2);
    assert.match(err, /^blip validate new\.tsx: 2 errors/);
  });

  it('on Stop, skips more changed sources than a turn writes', () => {
    const cwd = repo({ 'src/ok.tsx': 'export const A = () => null;\n' });
    const fill = () => {
      mkdirSync(join(cwd, 'dist'));
      for (let i = 0; i <= MAX_FILES; i++)
        writeFileSync(join(cwd, 'dist', `${i}.tsx`), TWO_DIALOGS);
    };
    hook(cwd, prompt);
    fill();
    assert.deepEqual(hook(cwd, stop()), silent);
    // There before the message: the copies would be as many
    hook(cwd, prompt);
    assert.deepEqual(hook(cwd, stop()), silent);
  });

  it('takes no files beside it', () => {
    const cwd = folder();
    const code = validateCommand(
      docs,
      { positionals: ['src'], hook: true },
      { docsDir: null, cwd, env: {}, out: () => {}, err: () => {} },
    );
    assert.equal(code, 2);
  });
});
