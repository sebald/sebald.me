/**
 * Every command at its edges, as an agent meets them first: `--help`, a
 * made-up flag, a missing argument and `--json` piped. Each checks the exit
 * code, the stream and that stdout parses. The examples are run against
 * the real docs by the docs build (`build/index.ts`); one that reads a
 * game's files here, in a git repository of its own
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { rootHelp } from './help.ts';
import { run } from './run.ts';
import { EXIT_CODES, exampleArgv, SPECS } from './spec.ts';

const root = mkdtempSync(join(tmpdir(), 'blip-edge-'));
const docsDir = join(root, 'docs');
// `blip init` copies the plan skill from the plugin beside the docs
symlinkSync(join(import.meta.dirname, '..', 'plugin'), join(root, 'plugin'));
mkdirSync(join(docsDir, 'pages'), { recursive: true });
writeFileSync(join(docsDir, 'pages', 'dialog.md'), '# Dialog\n\nA window.\n');
writeFileSync(
  join(docsDir, 'manifest.json'),
  JSON.stringify({
    version: '0.0.0',
    pages: [
      {
        id: 'dialog',
        kind: 'component',
        title: 'Dialog',
        summary: 'A window.',
        file: 'pages/dialog.md',
        exports: ['Dialog'],
        rules: [],
        examples: [],
      },
    ],
    exports: { Dialog: { page: 'dialog', kind: 'component' } },
    examples: [],
  }),
);
writeFileSync(join(root, 'a.tsx'), 'export const A = () => <div />;\n');

const call = async (argv: string[], cwd = root) => {
  const out: string[] = [];
  const err: string[] = [];
  const code = await run(argv, {
    docsDir,
    cwd,
    env: { BLIP_EVENTS: 'off' },
    out: text => out.push(text),
    err: text => err.push(text),
  });
  return { code, out: out.join('\n'), err: err.join('\n') };
};

/** A call of each command that succeeds on the docs above */
const OK: Record<string, string[]> = {
  search: ['dialog'],
  docs: ['dialog'],
  examples: [],
  rules: [],
  validate: ['a.tsx'],
  review: [],
  init: [],
};

describe('every command at its edges', () => {
  for (const spec of SPECS) {
    describe(spec.name, () => {
      it('prints its own help: usage, every flag, the example; exit 0 on stdout', async () => {
        const { code, out, err } = await call([spec.name, '--help']);
        assert.equal(code, 0);
        assert.equal(err, '');
        assert.match(out, new RegExp(`^blip ${spec.name}\\b`), out);
        for (const flag of Object.keys(spec.flags))
          assert.ok(out.includes(`--${flag}`), `--${flag}`);
        assert.ok(out.includes(spec.example));
        const json = JSON.parse(
          (await call([spec.name, '--help', '--json'])).out,
        ) as { example: string };
        assert.equal(json.example, spec.example);
      });

      it('rejects a made-up flag: exit 2, stderr only', async () => {
        const { code, out, err } = await call([
          spec.name,
          ...OK[spec.name]!,
          '--made-up',
        ]);
        assert.equal(code, 2);
        assert.equal(out, '');
        assert.match(err, /--made-up/);
        assert.match(err, /blip --help/);
      });

      // `<words…>` must be given, `[<page>]` may be left out
      if (spec.words.startsWith('<'))
        it('rejects a missing argument: exit 2, stderr only', async () => {
          const { code, out, err } = await call([spec.name]);
          assert.equal(code, 2);
          assert.equal(out, '');
          assert.notEqual(err, '');
        });

      it('answers --json with JSON on stdout', async () => {
        const { code, out } = await call([
          spec.name,
          ...OK[spec.name]!,
          '--json',
        ]);
        assert.equal(code, 0);
        assert.doesNotThrow(() => JSON.parse(out), out);
      });
    });
  }

  it('suggests a flag as it is typed, not by its name in the code', async () => {
    const { code, err } = await call([
      'validate',
      'a.tsx',
      '--chnged-since',
      'HEAD',
    ]);
    assert.equal(code, 2);
    assert.match(err, /did you mean --changed-since\?/);
    assert.doesNotMatch(err, /changedSince/);
  });

  it('keeps the root help short: every command and the exit codes', async () => {
    const { code, out } = await call(['--help']);
    assert.equal(code, 0);
    assert.equal(out, rootHelp(false));
    for (const spec of SPECS)
      assert.equal(
        new RegExp(`blip ${spec.name}\\b`).test(out),
        !spec.hidden,
        spec.name,
      );
    for (const [code, means] of EXIT_CODES)
      assert.ok(out.includes(`${code}  ${means}`), String(code));
    // A stand-in for the 250-token budget (o200k), with no tokenizer here:
    // English runs about 4 characters a token, and a run of spaces (the
    // table's padding) about one
    const length = out.replace(/ {2,}/g, ' ').length;
    assert.ok(length < 850, `${length} characters`);
    assert.ok(JSON.parse((await call(['--help', '--json'])).out).exitCodes);
  });

  it('answers --help without the docs', async () => {
    const out: string[] = [];
    const code = await run(['docs', '--help'], {
      docsDir: null,
      cwd: root,
      env: { BLIP_EVENTS: 'off' },
      out: text => out.push(text),
      err: () => {},
    });
    assert.equal(code, 0);
    assert.match(out.join('\n'), /^blip docs /);
  });

  for (const spec of SPECS.filter(s => s.exampleReadsGame))
    it(`runs ${spec.name}'s example as written, in a game's repository`, async () => {
      const cwd = mkdtempSync(join(tmpdir(), 'blip-edge-game-'));
      const git = (...args: string[]) =>
        execFileSync('git', args, { cwd, stdio: 'ignore' });
      git('init', '-q');
      git('config', 'user.email', 'test@example.com');
      git('config', 'user.name', 'Test');
      mkdirSync(join(cwd, 'src'));
      writeFileSync(
        join(cwd, 'src', 'a.tsx'),
        'export const A = () => <div />;\n',
      );
      git('add', '.');
      git('commit', '-qm', 'first');
      const { code, err } = await call(exampleArgv(spec), cwd);
      assert.equal(code, 0, err);
    });
});
