/**
 * Every example as a consumer gets it from `blip examples` (its relative
 * imports rewritten to the package, as the pack step does) passes
 * `blip validate`. Read with their relative imports, the validator sees none
 * of the kit in them and they pass unchecked.
 *
 * `KNOWN` are the findings the examples had when this test came
 * (sorted out in
 * https://github.com/sebald/sebald.me/blob/blip-harness-final/docs/blip-harness/tasks/examples-validate.md):
 * the test fails on any other finding and on a listed one gone, so the list
 * only shrinks.
 */
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { collectExamples } from '../build/examples.ts';
import { PACKAGE } from './context.ts';
import { checkSource, formatFinding } from './findings.ts';
import { EXPORTED, MANIFEST, RULES, ROOT } from './test-context.ts';

const KNOWN: Record<string, string[]> = {
  'components/bitmap-text/examples/result.tsx': ['F-LENGTH-3'],
  'components/controls/examples/toolbar.tsx': ['C-CONTROLS-2'],
  'components/icon-button/examples/sound-toggle.tsx': ['C-CONTROLS-2'],
  'components/key-cap/examples/beside-a-name.tsx': ['C-BUTTON-6'],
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
const examples = collectExamples(join(ROOT, 'src'), EXPORTED, PACKAGE);
const paths = examples.map(example => example.path);

describe('examples pass blip validate', () => {
  it('finds the examples, and every one KNOWN names', () => {
    assert.ok(examples.length > 0);
    assert.deepEqual(
      Object.keys(KNOWN).filter(path => !paths.includes(path)),
      [],
    );
  });

  for (const { path, source } of examples)
    it(path, () => {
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
        `${path}: found ${JSON.stringify(rules)}, KNOWN lists ${JSON.stringify(known)}\n${result.findings.map(formatFinding).join('\n')}`,
      );
    });
});
