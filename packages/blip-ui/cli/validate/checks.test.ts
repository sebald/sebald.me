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

import { CHECKS } from './checks/index.ts';
import { checkSource } from './findings.ts';
import { MANIFEST, RULES } from './test-context.ts';

const FIXTURES = join(import.meta.dirname, 'fixtures');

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
