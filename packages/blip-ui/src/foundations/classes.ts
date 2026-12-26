/**
 * The foundations as predicates over one class, shared by the kit's own
 * test (`uniformity.test.ts`) and `blip validate`, which checks a game's
 * classes the same way. Each takes a class's utility (the class without its
 * variants, `utilityOf`) or the whole token, and says whether it breaks
 * the rule.
 */
import { SPACING } from './pixel.ts';

/**
 * A class without its variants (`tall:`, `group-active:`, a parent's
 * `*:data-[slot=legend]:`): what follows the last colon outside brackets
 */
export const utilityOf = (token: string) => {
  let depth = 0;
  let from = 0;
  for (const [at, char] of [...token].entries()) {
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (char === ':' && depth === 0) from = at + 1;
  }
  return token.slice(from);
};

export const SPACES =
  /^-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end)-(.+)$/;

/**
 * A part's own lengths, each made of the stage's pixels: the button's
 * (`--b-*`, of `--bui-px`) and the window tabs' (`--t-*`, the rings in
 * `--px` as the window's, the label's box in `--bui-px`)
 */
const PART_VARS = [
  '(--b-px)',
  '(--b-pad)',
  '(--b-inline)',
  '(--b-x)',
  '(--t-ring)',
  '(--t-over)',
  '(--t-inline)',
  // The screen's: the bottom clears the bar, the top the title
  '(--s-bottom)',
  '(--s-top)',
];

export const RAW_STEP = /--bui-px\)\s*\*|^\(--bui-px\)$/;

const spacingOk = (value: string) => {
  if (['0', 'auto', 'full', 'px'].includes(value)) return true;
  if (/^\d+\/\d+$/.test(value)) return true;
  if (value in SPACING || PART_VARS.includes(value)) return true;
  // A token (art in `(--px)`, `(--bui-bar)`), or arbitrary: roles by
  // --theme(), art in --px, part variables; never a raw step
  return /^[[(]/.test(value) && !RAW_STEP.test(value);
};

export const offScaleSpacing = (utility: string) => {
  const value = SPACES.exec(utility)?.[1];
  return value !== undefined && !spacingOk(value);
};

export const fractionalPixels = (token: string) =>
  /var\(--(?:bui-)?px\)\s*\*\s*\d*\.\d/.test(token) ||
  /var\(--(?:bui-)?px\)\s*\*\s*[\d.]+\s*[+-]\s*[\d.]+px/.test(token);

export const TEXT_SIZES = ['0.75', '0.85', '1', '2'] as const;

/** A size with the game's limit for words to read (`--bui-reading-max`) */
const LIMITED = /^min\(([\d.]+)em,\s*var\(--bui-reading\)\)$/;

/** A size without that limit, which leaves its place on the scale as it is */
export const unlimited = (size: string) => {
  const em = LIMITED.exec(size)?.[1];
  return em === undefined ? size : `${em}em`;
};

export const offScaleText = (utility: string) => {
  const arbitrary = /^text-\[(?:length:)?(.+)\]$/.exec(utility)?.[1];
  const size =
    /^([\d.]+)em$/.exec(unlimited(arbitrary ?? ''))?.[1] ??
    /^text-(xs|sm|base|lg|xl|\dxl)$/.exec(utility)?.[1];
  return (
    size !== undefined && !(TEXT_SIZES as readonly string[]).includes(size)
  );
};

export const ownOpacity = (utility: string) => {
  const value = /^opacity-(\d+)$/.exec(utility)?.[1];
  return value !== undefined && value !== '0' && value !== '100';
};

/** A z-index that is not a layer token; `z-1` lifts a part over its neighbours inside it */
export const ownLayer = (utility: string) => {
  const value = /^-?z-(.+)$/.exec(utility)?.[1];
  return (
    value !== undefined &&
    value !== '1' &&
    !/^\(--bui-layer-[a-z]+\)$/.test(value)
  );
};

/** A clip-path polygon, which the browser blends off the pixel grid */
export const slantedClip = (token: string) => /clip-path:polygon\(/.test(token);
