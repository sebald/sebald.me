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

/**
 * The few places a value from outside the scales is right, and why:
 * the touch parts are sized in CSS pixels for a thumb, not in the stage's
 */
const ALLOWED: Record<string, string> = {
  // The tall bar and its buttons: a thumb's size, the same on every phone
  'controls/controls.styles.ts px-2': 'touch',
  'icon-button/icon-button.styles.ts gap-2': 'touch',
  // Shown instead of the stage, outside its pixels
  'stage/stage.styles.ts gap-2': 'outside the stage',
  'stage/stage.styles.ts p-6': 'outside the stage',
  'stage/stage.styles.ts text-sm': 'outside the stage',
  // Set against the letters: the speaker's mark and a ledger's dots on the baseline
  'line/line.styles.ts mt-[0.4em]': 'on the text',
  'ledger/ledger.styles.ts mb-[0.3em]': 'on the text',
  // A picker row's cursor centred on its name's line, over a detail under it
  'picker/picker.styles.ts mt-[calc((1lh-var(--bui-px)*5)/2)]': 'on the text',
  // A border, which a browser draws in whole device pixels, as thin as the letter in it
  'key-cap/key-cap.styles.ts [--cap:max(1px,calc(var(--px)*0.5))]':
    'on the text',
  // The same, a border too: beside a chosen face there is room for no more
  'faces/faces.styles.ts [--line:max(1px,calc(var(--px)*0.5))]': 'on the text',
  // Art on the grid: neighbouring window tabs share their ink column
  'tabs/tabs.styles.ts -ml-(--px)': 'art',
  // The box a tab's label stands in: a height, not a space
  'tabs/tabs.styles.ts [--t-label:calc(var(--bui-px)*9)]': 'a size',
};

const allowed = ({ file, utility }: { file: string; utility: string }) =>
  `${file.replaceAll('\\', '/')} ${utility}` in ALLOWED;

describe('the kit’s styles', () => {
  it('space everything by its role, never a number', () => {
    const off = classes.filter(c => {
      // A part's own length set from a raw step: `[--b-inline:calc(var(--bui-px)*6)]`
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
    const off = classes.filter(
      c =>
        fractionalPixels(c.token) &&
        !allowed({ file: c.file, utility: c.token }),
    );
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

/**
 * Focus is one mark (`foundations/focus.mdx`): `bui-focus` or
 * `bui-focus-line`, or one of the few lines below that each control's
 * row in that table names. A style under a focus variant outside them
 * (an outline of its own, a ring, a fill) fails here.
 */
const FOCUS_ALLOWED: Record<string, string> = {
  // A field's underline: its colour and thickness turn, nothing moves
  'text-field/text-field.styles.ts focus:[--ul:var(--bui-primary)]':
    'underline',
  // A stepper's arrows show, bright, while it has the keys' focus: its second cue, beside its field's cursor
  'stepper/stepper.styles.ts focus-visible:text-(--bui-text-bright)': 'arrows',
  'stepper/stepper.styles.ts group-focus-visible/stepper:opacity-100': 'arrows',
  // A button's cursor, left of it, shows: the menus' mark, on every variant
  'button/button.styles.ts group-focus-visible:opacity-100': 'cursor',
  // A button's word turns `--b-lit` (white, the danger word keeps its colour) with the focus, as with hover: its second cue, beside the cursor
  'button/button.styles.ts focus-visible:text-(--b-lit)': 'word',
  // On paper the word's underline turns solid and thick instead, inside the box: ink stays ink
  'button/button.styles.ts group-focus-visible:decoration-solid': 'underline',
  'button/button.styles.ts group-focus-visible:decoration-[length:var(--b-px)]':
    'underline',
  // An icon button's cursor shows, as a button's
  'icon-button/icon-button.styles.ts group-focus-visible:opacity-100': 'cursor',
  // An action bar button's cursor shows, as an icon button's
  'action-bar/action-bar.styles.ts group-focus-visible:opacity-100': 'cursor',
  // The line under a face's name, below its plate: on brass yellow is 1.53:1
  'nameplate/nameplate.styles.ts bg-(--bui-primary)': 'line',
  // A picker row's cursor shows, in the primary colour
  // A field's cursor shows while its control has the keys' focus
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
    const grows = classes.filter(
      c =>
        // Its frame, not a focus: a portrait takes none
        !c.file.endsWith('portrait.styles.ts') &&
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
    // Whose root is another of the kit's components, marked by that one
    // (Confirm's is a Dialog, TextField's a Field), or parts each marked
    // by its own name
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
