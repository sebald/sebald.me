/**
 * Every check against its two fixtures (`fixtures/<check>/`): `fault.tsx`
 * yields exactly the findings its `// expect: <rule> @ <line>` comments name,
 * `clean.tsx` yields none of that check's. The rules come from the sidecars,
 * the manifest from `src/index.ts` and the props snapshot, so no pack step is
 * needed.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { parseExports } from '../build/exports.ts';
import type { Manifest } from '../build/manifest.ts';
import { loadSidecars } from '../build/sidecars.ts';
import { CHECKS } from './checks/index.ts';
import { checkSource } from './findings.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const FIXTURES = join(import.meta.dirname, 'fixtures');

export const RULES = loadSidecars(join(ROOT, 'src')).flatMap(s => s.rules);

const props = JSON.parse(
  readFileSync(join(ROOT, 'cli', 'build', 'props.snapshot.json'), 'utf8'),
) as Record<string, { htmlProps: string | null; props: [] }>;

export const MANIFEST: Manifest = {
  version: '0.0.0',
  pages: [],
  examples: [],
  exports: Object.fromEntries(
    parseExports(readFileSync(join(ROOT, 'src', 'index.ts'), 'utf8')).map(
      entry => [
        entry.name,
        {
          page: null,
          kind: entry.kind,
          ...(props[entry.name] ?? {}),
        },
      ],
    ),
  ),
};

const expected = (source: string) =>
  [...source.matchAll(/\/\/ expect: ([A-Z]+-[A-Z0-9-]+-\d+) @ (\d+)/g)]
    .map(match => `${match[1]} @ ${match[2]}`)
    .sort();

const run = (check: (typeof CHECKS)[number], file: string) => {
  const source = readFileSync(file, 'utf8');
  const result = checkSource(file, source, {
    rules: RULES,
    manifest: MANIFEST,
    checks: [check],
  });
  assert.ok(result.ok, `${file} does not parse`);
  return { source, findings: result.findings };
};

describe('checks', () => {
  for (const check of CHECKS) {
    describe(check.name, () => {
      const dir = join(FIXTURES, check.name);

      it('reports each fault in fault.tsx', () => {
        const file = join(dir, 'fault.tsx');
        assert.ok(existsSync(file), `fixtures/${check.name}/fault.tsx`);
        const { source, findings } = run(check, file);
        const want = expected(source);
        assert.ok(want.length > 0, 'fault.tsx names its findings');
        assert.deepEqual(
          findings.map(f => `${f.rule} @ ${f.line}`).sort(),
          want,
          findings.map(f => `${f.line}: ${f.message}`).join('\n'),
        );
        for (const f of findings) assert.ok(f.message.length > 0);
      });

      it('reports nothing in clean.tsx', () => {
        const file = join(dir, 'clean.tsx');
        assert.ok(existsSync(file), `fixtures/${check.name}/clean.tsx`);
        const { findings } = run(check, file);
        assert.deepEqual(
          findings.map(f => `${f.rule} @ ${f.line}: ${f.message}`),
          [],
        );
      });
    });
  }
});
