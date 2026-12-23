import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cliRefsToPaths,
  readmeFor,
  ruleLeftovers,
  stripRules,
} from './lib/docs-setup.mjs';

const rulesFile = {
  rules: [
    {
      id: 'C-BUTTON-1',
      kind: 'C',
      page: 'button',
      text: 'Put a Button in an Actions.',
      severity: 'warning',
      markers: [],
    },
    {
      id: 'A-BUTTON-1',
      kind: 'A',
      page: 'button',
      text: 'Say why a Button is locked.',
      severity: 'warning',
      markers: ['review'],
    },
    {
      id: 'C-WINDOW-1',
      kind: 'C',
      page: 'window',
      text: 'Build a menu window from a Title.',
      severity: 'error',
      markers: [],
    },
  ],
  whenNot: {
    button: [{ text: 'A list of places is a Picker.', use: 'picker' }],
  },
};

const page = `# Button

A button. Its window is a menu: **C-WINDOW-1** (error) Build a menu window from a Title. It is pressed.

## Rules

**Components**

- **C-BUTTON-1** Put a Button in an Actions.

**Accessibility**

- **A-BUTTON-1** [review] Say why a Button is locked.

**When not**

- A list of places is a Picker. (\`blip docs picker\`)

## The pixel

It draws in pixels.
`;

test('stripRules takes out the rule lists, inline rules, When not and the headings left empty', () => {
  const out = stripRules('button', page, rulesFile);
  assert.equal(
    out,
    `# Button

A button. Its window is a menu: It is pressed.

## The pixel

It draws in pixels.
`,
  );
  assert.deepEqual(ruleLeftovers(out, rulesFile), []);
});

test('stripRules drops a When not label whose list is gone, even above an example', () => {
  const withExample = `# Button

It is pressed.

**When not**

- A list of places is a Picker. (\`blip docs picker\`)

Example \`button/basic\`:
`;
  assert.equal(
    stripRules('button', withExample, rulesFile),
    `# Button

It is pressed.

Example \`button/basic\`:
`,
  );
});

test('ruleLeftovers finds an id or a rule text', () => {
  assert.deepEqual(ruleLeftovers('see (`C-PICKER-4`)', rulesFile), [
    'C-PICKER-4',
  ]);
  assert.deepEqual(ruleLeftovers('Put a Button in an Actions.', rulesFile), [
    'text of C-BUTTON-1',
  ]);
});

test('cliRefsToPaths points at the files the CLI would print', () => {
  assert.equal(
    cliRefsToPaths(
      'a Picker (`blip docs picker`), as in `blip examples shop/buy-and-sell`',
    ),
    'a Picker (`docs/pages/picker.md`), as in `docs/examples/shop/buy-and-sell.tsx`',
  );
});

test('readmeFor keeps use and theming and names only what the setup has', () => {
  const readme = `# Blip UI

## Use

Import it.

## Docs

\`pnpm exec blip\` lists the pages.

## Coding agents

\`pnpm exec blip init\` sets it up.
`;
  for (const docs of ['pages', 'no-rules', 'rules-only', 'none']) {
    const out = readmeFor(readme, docs);
    assert.match(out, /## Use\n\nImport it\./);
    assert.doesNotMatch(out, /blip init|pnpm exec blip|Coding agents/);
  }
  assert.match(readmeFor(readme, 'pages'), /rules\.json/);
  assert.doesNotMatch(readmeFor(readme, 'no-rules'), /rules/);
  assert.doesNotMatch(readmeFor(readme, 'rules-only'), /pages\//);
  assert.doesNotMatch(readmeFor(readme, 'none'), /## Docs/);
});
