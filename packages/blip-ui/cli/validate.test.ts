/**
 * `blip validate` end to end, on files in a temp folder: the changed lines
 * of a git repository, `rules.off`, a file that does not parse, and the
 * time a 200-line file takes. The rules come from the sidecars, so no pack
 * step is needed.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { parseExports } from './build/exports.ts';
import { loadSidecars } from './build/sidecars.ts';
import { validateCommand } from './commands/validate.ts';
import type { Docs } from './docs-dir.ts';
import type { Io } from './io.ts';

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

describe('blip validate', () => {
  it('reports a fault in an element with a changed line, not one in an untouched element', () => {
    const cwd = folder();
    git(cwd, 'init', '-q');
    git(cwd, 'config', 'user.email', 'test@example.com');
    git(cwd, 'config', 'user.name', 'Test');
    writeFileSync(join(cwd, 'both.tsx'), TWO_DIALOGS);
    git(cwd, 'add', '.');
    git(cwd, 'commit', '-qm', 'first');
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
