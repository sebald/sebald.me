import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  RAW_STEP,
  fractionalPixels,
  offScaleSpacing,
  offScaleText,
  ownLayer,
  ownOpacity,
  slantedClip,
  utilityOf,
} from './classes';
import { glidingArt, transitionFaults } from './motion';
import { SPACING } from './pixel';

const ROOT = join(import.meta.dirname, '../components');

const classes = readdirSync(ROOT, { recursive: true, encoding: 'utf8' })
  .filter(
    file =>
      /\.tsx?$/.test(file) &&
      !/\.(stories|test)\.tsx?$/.test(file) &&
      !file.includes('/examples/'),
  )
  .flatMap(file =>
    [
      ...readFileSync(join(ROOT, file), 'utf8').matchAll(
        /'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g,
      ),
    ]
      .flatMap(match => (match[1] ?? match[2] ?? match[3]!).split(/\s+/))
      .filter(Boolean)
      .map(token => ({ file, token, utility: utilityOf(token) })),
  );

const ALLOWED: Record<string, string> = {
  'controls/controls.styles.ts px-2': 'touch',
  'icon-button/icon-button.styles.ts gap-2': 'touch',
  'stage/stage.styles.ts gap-2': 'outside the stage',
  'stage/stage.styles.ts p-6': 'outside the stage',
  'stage/stage.styles.ts text-sm': 'outside the stage',
  'line/line.styles.ts mt-[0.4em]': 'on the text',
  'ledger/ledger.styles.ts mb-[0.3em]': 'on the text',
  'picker/picker.styles.ts mt-[calc((1lh-var(--bui-px)*5)/2)]': 'on the text',
  'tabs/tabs.styles.ts -ml-(--px)': 'art',
  'stamp/stamp.styles.ts opacity-70': 'art',
};

const allowed = ({ file, utility }: { file: string; utility: string }) =>
  `${file.replaceAll('\\', '/')} ${utility}` in ALLOWED;

describe('the kit’s styles', () => {
  it('space everything by its role, never a number', () => {
    const off = classes.filter(c => {
      const part =
        /^\[--[bts]-[\w-]+:/.test(c.utility) && RAW_STEP.test(c.utility);
      return (offScaleSpacing(c.utility) || part) && !allowed(c);
    });
    assert.deepEqual(
      off.map(c => `${c.file}: ${c.token}`),
      [],
      `spacing is a role (${Object.keys(SPACING).join(', ')}): gap-related, p-window, --theme(--spacing-cursor); foundations/spacing.mdx`,
    );
  });

  it('count stage pixels in whole pixels, with no CSS pixels added', () => {
    const off = classes.filter(c => fractionalPixels(c.token));
    assert.deepEqual(
      off.map(c => `${c.file}: ${c.token}`),
      [],
    );
  });

  it('size text from one scale: 0.75em, 0.85em, 1em and 2em', () => {
    const off = classes.filter(c => offScaleText(c.utility) && !allowed(c));
    assert.deepEqual(
      off.map(c => `${c.file}: ${c.token}`),
      [],
    );
  });

  it('move a UI element smoothly: named properties, the kit’s curve, 300 ms at most', () => {
    assert.deepEqual(
      readdirSync(ROOT, { recursive: true, encoding: 'utf8' })
        .filter(
          file => /\.tsx?$/.test(file) && !/\.(stories|test)\.tsx?$/.test(file),
        )
        .flatMap(file =>
          transitionFaults(readFileSync(join(ROOT, file), 'utf8')).map(
            fault => `${file}: ${fault}`,
          ),
        ),
      [],
    );
  });

  it('move art like a sprite: keyframes in steps', () => {
    assert.deepEqual(
      glidingArt(readFileSync(join(ROOT, '../styles.css'), 'utf8')),
      [],
    );
  });

  it('draw shapes on the pixel grid, never a slanted clip the browser blends', () => {
    const slanted = classes
      .filter(({ token }) => slantedClip(token))
      .map(({ file, token }) => `${file}: ${token}`);
    assert.deepEqual(slanted, []);
  });

  it('show what is off one way, bui-disabled', () => {
    const off = classes.filter(c => ownOpacity(c.utility) && !allowed(c));
    assert.deepEqual(
      off.map(c => `${c.file}: ${c.token}`),
      [],
      'a disabled state is bui-disabled, not an opacity of its own',
    );
  });

  it('stack the layers over a screen by the tokens, --bui-layer-*', () => {
    const off = classes.filter(c => ownLayer(c.utility));
    assert.deepEqual(
      off.map(c => `${c.file}: ${c.token}`),
      [],
      'a layer over the screen is z-(--bui-layer-note|controls|dialog)',
    );
  });
});

const FOCUS_ALLOWED: Record<string, string> = {
  'text-field/text-field.styles.ts focus:[--ul:var(--bui-primary)]':
    'underline',
  'stepper/stepper.styles.ts focus-visible:text-(--bui-text-bright)': 'arrows',
  'stepper/stepper.styles.ts group-focus-visible/stepper:opacity-100': 'arrows',
  'button/button.styles.ts group-focus-visible:opacity-100': 'cursor',
  'button/button.styles.ts focus-visible:text-(--b-lit)': 'word',
  'icon-button/icon-button.styles.ts group-focus-visible:opacity-100': 'cursor',
  'field/field.styles.ts [@media(hover:hover),(pointer:fine)]:group-has-[:focus-visible]/field:opacity-100':
    'cursor',
};

const FOCUS_VARIANT =
  /(?:^|:|-|\[:?)focus(?:ed|-visible|-within)?\]?(?:\/[\w-]+)?:/;

describe('the kit’s focus', () => {
  const focused = classes.filter(c => FOCUS_VARIANT.test(c.token));

  it('looks one way: the mark, or a line the table names', () => {
    const off = focused.filter(
      c =>
        !['bui-focus', 'bui-focus-line', 'outline-none'].includes(c.utility) &&
        !(`${c.file.replaceAll('\\', '/')} ${c.utility}` in FOCUS_ALLOWED) &&
        !(`${c.file.replaceAll('\\', '/')} ${c.token}` in FOCUS_ALLOWED),
    );
    assert.deepEqual(
      off.map(c => `${c.file}: ${c.token}`),
      [],
      'focus is bui-focus or bui-focus-line, inside the box (foundations/focus.mdx)',
    );
  });

  it('is never an outline outside the box', () => {
    const grows = classes.filter(c =>
      /^(?:outline-(?:offset-)?\d|outline-solid|-?outline-offset)/.test(
        c.utility,
      ),
    );
    assert.deepEqual(
      grows.map(c => `${c.file}: ${c.token}`),
      [],
    );
  });

  it('has a row in the focus table for every control that shows it', () => {
    const page = readFileSync(join(import.meta.dirname, 'focus.mdx'), 'utf8');
    const missing = [
      ...new Set(
        focused.map(c =>
          c.file
            .split('/')[0]!
            .replace(/(^|-)(\w)/g, (_, __, letter: string) =>
              letter.toUpperCase(),
            ),
        ),
      ),
    ].filter(name => !page.includes(`| \`${name}\``));
    assert.deepEqual(missing, [], 'add the control to the table');
  });
});

describe('the kit’s components', () => {
  it('mark their root with their name, so a parent can place them', () => {
    const COMPOSED = new Set(['confirm', 'parts', 'text-field']);
    const unmarked = readdirSync(ROOT).filter(
      name =>
        !COMPOSED.has(name) &&
        !readFileSync(join(ROOT, name, `${name}.tsx`), 'utf8').includes(
          `data-slot="${name}"`,
        ),
    );
    assert.deepEqual(unmarked, [], 'each root has data-slot="<component>"');
  });
});
