import type { CSSProperties } from 'react';

import { GROUND } from '../lib/ground';

/**
 * Blip UI's roles, set on Postmortem's stage (spec, Site wiring). Every
 * one Pushback's stylesheet sets on any `[data-stage]` is set here too,
 * since its values come from Pushback's own palette, which only its
 * stage has. Blip UI's night palette until the game has colours of its own
 */
export const PALETTE = {
  '--bui-font': 'var(--font-mono), ui-monospace, monospace',
  '--bui-ground': GROUND,
  '--bui-ink': '#0b0d16',
  '--bui-surface': '#131829',
  '--bui-surface-light': '#232b4a',
  '--bui-surface-shade': '#0a0d1a',
  '--bui-frame': '#b7b09d',
  '--bui-frame-dim': '#4a5066',
  '--bui-frame-inner': '#1c2236',
  '--bui-text': '#c9c4b4',
  '--bui-text-bright': '#d6d1c2',
  '--bui-text-selected': '#ffffff',
  '--bui-heading': '#f3eedc',
  '--bui-muted': '#8a92b8',
  '--bui-dim': '#5c6488',
  '--bui-empty': '#0f1433',
  '--bui-empty-dots': '#19224f',
  '--bui-paper': '#f6f3e8',
  '--bui-paper-shade': '#cfc9b6',
  '--bui-primary': '#f2c14e',
  '--bui-primary-light': '#fff1b8',
  '--bui-primary-shade': '#b8871f',
  '--bui-primary-foreground': '#0b0d16',
  '--bui-neutral': '#8a92b8',
  '--bui-neutral-light': '#d5d9e6',
  '--bui-neutral-shade': '#5c6488',
  '--bui-neutral-foreground': '#0b0d16',
  '--bui-danger': '#d9483b',
  '--bui-danger-light': '#f07a68',
  '--bui-danger-shade': '#9a2c24',
  '--bui-danger-foreground': '#fffdf2',
  '--bui-danger-rim': '#5e1a16',
  '--bui-secondary': '#f0a36f',
  '--bui-secondary-light': '#ffd6b8',
  '--bui-secondary-shade': '#b86a35',
  '--bui-secondary-foreground': '#0b0d16',
  '--bui-info': '#6ec3f2',
  '--bui-info-shade': '#3d8fc9',
  '--bui-spark': '#fffdf2',
  '--bui-paper-foreground': '#0b0d16',
  // 16 px, or what the reader has set in the browser
  '--bui-reading-max': '1rem',
} as const satisfies Record<`--bui-${string}`, string>;

export const paletteStyle = PALETTE as CSSProperties;
