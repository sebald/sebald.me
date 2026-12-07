/**
 * Every example as a consumer gets it from `blip examples` (its relative
 * imports rewritten to the package, as the pack step does) passes
 * `blip validate`. Read with their relative imports, the validator sees none
 * of the kit in them and they pass unchecked.
 *
 * `KNOWN` are the findings the examples had when this test came
 * (`docs/blip-harness/tasks/examples-validate.md` sorts them out): the test
 * fails on any other finding and on a listed one gone, so the list only
 * shrinks.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { exampleAt, rewriteImports } from '../build/examples.ts';
import { parseExports } from '../build/exports.ts';
import { checkSource, formatFinding } from './findings.ts';
import { MANIFEST, RULES, ROOT } from './test-context.ts';

const SRC = join(ROOT, 'src');

const KNOWN: Record<string, string[]> = {
  'components/bitmap-text/examples/result.tsx': ['F-LENGTH-3'],
  'components/controls/examples/toolbar.tsx': ['C-CONTROLS-2'],
  'components/icon-button/examples/sound-toggle.tsx': ['C-CONTROLS-2'],
  'components/picker/examples/scrolling-list.tsx': [
    'F-LENGTH-3',
    'F-LENGTH-3',
    'F-LENGTH-3',
  ],
  'components/picker/examples/two-menus.tsx': ['C-WINDOW-6', 'C-WINDOW-6'],
  'components/speech-bubble/examples/above-speaker.tsx': [
    'F-LENGTH-3',
    'F-LENGTH-3',
  ],
  'components/stamp/examples/on-a-face.tsx': ['F-LENGTH-3', 'F-LENGTH-3'],
  'components/text/examples/screen-heading.tsx': ['F-LENGTH-3'],
};
const exported = new Set(
  parseExports(readFileSync(join(SRC, 'index.ts'), 'utf8')).map(e => e.name),
);
const examples = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .map(file => file.split('\\').join('/'))
  .filter(path => exampleAt(path))
  .sort();

describe('examples pass blip validate', () => {
  it('finds the examples, and every one KNOWN names', () => {
    assert.ok(examples.length > 0);
    for (const path of Object.keys(KNOWN)) assert.ok(examples.includes(path));
  });

  for (const path of examples)
    it(path, () => {
      const source = rewriteImports(
        readFileSync(join(SRC, path), 'utf8'),
        path,
        exported,
        '@sebald/blip-ui',
      );
      const result = checkSource(path, source, {
        rules: RULES,
        manifest: MANIFEST,
      });
      assert.ok(result.ok, `${path} does not parse`);
      const known = KNOWN[path] ?? [];
      const rules = result.findings.map(f => f.rule).sort();
      assert.deepEqual(
        rules,
        known,
        rules.length > known.length
          ? result.findings.map(formatFinding).join('\n')
          : `${path}: fewer findings than KNOWN lists; take them off it`,
      );
    });
});
