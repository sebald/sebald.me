/**
 * `blip validate --compiler` end to end: a project in a temp folder, Blip's
 * own source as its package, and the repo's `tsc`
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';

import { validateCommand } from '../commands/validate.ts';
import type { Docs } from '../docs-dir.ts';
import { readOutput } from './compiler.ts';
import type { Finding } from './findings.ts';
import { MANIFEST, ROOT, RULES } from './test-context.ts';

const docs = { rules: RULES, manifest: MANIFEST } as unknown as Docs;

const CONFIG = {
  compilerOptions: {
    target: 'ESNext',
    lib: ['dom', 'dom.iterable', 'esnext'],
    types: [],
    strict: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    module: 'esnext',
    moduleResolution: 'bundler',
    jsx: 'react-jsx',
  },
  include: ['src'],
};

const project = (
  files: Record<string, string>,
  { typescript = true }: { typescript?: boolean } = {},
) => {
  const cwd = mkdtempSync(join(tmpdir(), 'blip-compiler-'));
  const all: Record<string, string> = {
    'tsconfig.json': JSON.stringify(CONFIG),
    ...files,
  };
  for (const [name, text] of Object.entries(all)) {
    mkdirSync(dirname(join(cwd, name)), { recursive: true });
    writeFileSync(join(cwd, name), text);
  }
  mkdirSync(join(cwd, 'node_modules', '@sebald'), { recursive: true });
  symlinkSync(ROOT, join(cwd, 'node_modules', '@sebald', 'blip-ui'));
  for (const name of ['react', '@types', ...(typescript ? ['typescript'] : [])])
    symlinkSync(
      join(ROOT, 'node_modules', name),
      join(cwd, 'node_modules', name),
    );
  return cwd;
};

const validate = (cwd: string, files: string[], compiler = true) => {
  const out: string[] = [];
  const err: string[] = [];
  const code = validateCommand(
    docs,
    { positionals: files, json: true, compiler },
    {
      docsDir: null,
      cwd,
      env: { BLIP_EVENTS: 'off' },
      out: text => out.push(text),
      err: text => err.push(text),
    },
  );
  const result = out.length > 0 ? JSON.parse(out.join('\n')) : null;
  return {
    code,
    err: err.join('\n'),
    result,
    findings: (result?.findings ?? []) as Finding[],
  };
};

/** One screen, its JSX on line 4 */
const screen = (jsx: string, before = '') => `import * as B from 'react';
import { Button, Dialog, IconButton, Picker, PickerItem, Stepper } from '@sebald/blip-ui';
${before.replaceAll('\n', ' ')}
export const S = () => ${jsx};
`;

/** The type findings of one screen, as `rule: message` */
const of = (jsx: string, before?: string) =>
  validate(project({ 'src/s.tsx': screen(jsx, before) }), ['src/s.tsx'])
    .findings.filter(f => /^(?:X-|TS)/.test(f.rule))
    .map(f => `${f.rule}: ${f.message}`);

describe('blip validate --compiler', () => {
  it('names the allowed values for a variant that comes from a variable', () => {
    const [finding, ...rest] = of(
      '<Button variant={kind}>Go</Button>',
      'const kind: string = "danger";',
    );
    assert.equal(
      finding,
      'X-VALUE-1: Button’s variant is one of "primary", "secondary", "destructive"; here it can be string.',
    );
    assert.deepEqual(rest, []);
  });

  it('names the required props that are missing, with what they take', () => {
    const [finding] = of('<IconButton onClick={() => {}} />');
    assert.match(
      finding!,
      /^X-REQUIRED-1: IconButton needs aria-label \(string\), icon \("back", /,
    );
  });

  it('gives an unknown export and an unknown prop the closest name', () => {
    const { findings } = validate(
      project({
        'src/s.tsx': `import { Buton } from '@sebald/blip-ui';\nexport const S = () => <Buton />;\n`,
      }),
      ['src/s.tsx'],
    );
    assert.deepEqual(
      findings.map(f => [f.rule, f.message]),
      [
        [
          'X-IMPORT-1',
          '@sebald/blip-ui exports no Buton: the closest name is Button.',
        ],
      ],
    );
    // Found by the fast pass too, and said once
    const props = of('<Button varian="primary">Go</Button>');
    assert.equal(props.length, 1);
    assert.match(props[0]!, /^X-PROP-1: .*the closest is variant/);
  });

  it('says what a callback and a list take', () => {
    const [callback] = of(
      '<Dialog open onOpenChange={(n: number) => {}}>Hi</Dialog>',
    );
    assert.match(
      callback!,
      /^X-TYPE-1: Dialog’s onOpenChange takes \(open: boolean\) => void; this is \(n: number\) => void\./,
    );
    // Two wrong entries are one finding about the prop
    const list = of(
      '<Stepper aria-label="Music" values={[1, 2]} value="1" onValueChange={() => {}} />',
    );
    assert.equal(list.length, 1);
    assert.match(
      list[0]!,
      /^X-TYPE-1: Stepper’s values holds number where string belongs/,
    );
  });

  it('says what stands wrong between the tags', () => {
    const [finding] = of(
      '<Picker aria-label="x">{day}</Picker>',
      'const day = new Date();',
    );
    assert.match(finding!, /^X-TYPE-1: Picker can’t hold this: .*Date/);
  });

  it('passes an error that isn’t about Blip on once, unchanged', () => {
    const inHandler = of('<Button onClick={() => { nope(); }}>Go</Button>');
    assert.deepEqual(inHandler, ["TS2304: Cannot find name 'nope'."]);
    const inBody = of(
      '<Button onClick={() => { const n: number = "a"; }}>Go</Button>',
    );
    assert.deepEqual(inBody, [
      "TS2322: Type 'string' is not assignable to type 'number'.",
    ]);
    const onTag = of('<div foo="x" />');
    assert.equal(onTag.length, 1);
    assert.match(onTag[0]!, /^TS2322: [^\n]+\n {2}Property 'foo' does not/);
  });

  it('keeps to the files asked for, and counts the errors in others', () => {
    const cwd = project({
      'src/s.tsx': screen('<Button>Go</Button>'),
      'src/other.ts': 'export const n: number = "a";\n',
    });
    const { code, findings, result } = validate(cwd, ['src/s.tsx']);
    assert.equal(code, 0);
    assert.deepEqual(findings, []);
    assert.equal(result.typeErrorsElsewhere, 1);
  });

  it('leaves the fast pass’s findings and their fingerprints as they are', () => {
    const cwd = project({
      'src/s.tsx': screen(
        '<><Button variant={kind}>A</Button><Button variant="danger">B</Button></>',
        'const kind: string = "x";',
      ),
    });
    const fast = validate(cwd, ['src/s.tsx'], false);
    const full = validate(cwd, ['src/s.tsx']);
    assert.equal('typeErrorsElsewhere' in fast.result, false);
    assert.ok(full.findings.length > fast.findings.length);
    const known = new Set(full.findings.map(f => f.fingerprint));
    assert.equal(known.size, full.findings.length);
    for (const f of fast.findings) assert.ok(known.has(f.fingerprint));
  });

  describe('never calls unchecked files clean', () => {
    it('without typescript: exit 2, and what is missing', () => {
      const cwd = project(
        { 'src/s.tsx': screen('<Button>Go</Button>') },
        { typescript: false },
      );
      const { code, err } = validate(cwd, ['src/s.tsx']);
      assert.equal(code, 2);
      assert.match(err, /typescript is not installed/);
    });

    it('when another file does not parse, which stops tsc', () => {
      const cwd = project({
        'src/s.tsx': screen('<Button variant={1}>Go</Button>'),
        'src/broken.ts': 'const b = ;\n',
      });
      const { code, err } = validate(cwd, ['src/s.tsx']);
      assert.equal(code, 2);
      assert.match(err, /src\/broken\.ts:1 does not parse/);
    });

    it('when no config includes the file', () => {
      const cwd = project({
        'src/s.tsx': screen('<Button>Go</Button>'),
        'demo/d.tsx': screen('<Button variant={1}>Go</Button>'),
      });
      const alone = validate(cwd, ['demo/d.tsx']);
      assert.equal(alone.code, 2);
      assert.match(alone.err, /checked none of these files/);
      const both = validate(cwd, ['src/s.tsx', 'demo/d.tsx']);
      assert.deepEqual(both.result.notTypeChecked, ['demo/d.tsx']);
    });

    it('when the config only names others, as Vite’s does: it checks those', () => {
      const cwd = project({
        'tsconfig.json': JSON.stringify({
          files: [],
          references: [{ path: './tsconfig.app.json' }],
        }),
        'tsconfig.app.json': JSON.stringify(CONFIG),
        'src/s.tsx': screen(
          '<Button variant={kind}>Go</Button>',
          'const kind: string = "x";',
        ),
      });
      const { findings } = validate(cwd, ['src/s.tsx']);
      assert.deepEqual(
        findings.map(f => f.rule),
        ['X-VALUE-1'],
      );
    });
  });
});

describe('readOutput', () => {
  it('reads located errors with their indented lines, errors of no file and the files', () => {
    const { errors, global, files } = readOutput(
      [
        'src/a (1).tsx(3,7): error TS2322: First.',
        '  Second.',
        '    Third.',
        "error TS2688: Cannot find type definition file for 'nope'.",
        '  The file is in the program because:',
        '/game/src/a (1).tsx',
      ].join('\n'),
      '/game',
    );
    assert.deepEqual(errors, [
      {
        path: '/game/src/a (1).tsx',
        line: 3,
        column: 7,
        code: 'TS2322',
        message: 'First.\n  Second.\n    Third.',
      },
    ]);
    assert.equal(global.length, 1);
    assert.deepEqual([...files], ['/game/src/a (1).tsx']);
  });
});
