import { fractionalPixels } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

/** A CSS-pixel length: `12px`, not the `px` of `var(--px)` */
const CSS_PX = /(?<![\w-])\d*\.?\d+px\b/;
/** Sizes counted on Tailwind's own scale, in rem: `w-12`, `h-4.5` (not `min-h-0`) */
const SIZE = /^-?(?:w|h|size|min-w|max-w|min-h|max-h)-(?!0$)\d+(?:\.\d+)?$/;
const LENGTH_KEY =
  /^(?:width|height|(?:min|max)(?:Width|Height)|top|right|bottom|left|inset|gap|rowGap|columnGap|(?:margin|padding)(?:Top|Right|Bottom|Left|Inline|Block)?|fontSize|borderWidth|borderRadius)$/;

/**
 * F-LENGTH-1: a length in CSS pixels (or on Tailwind's rem scale) instead
 * of stage pixels; a part under `touch:`, sized for a thumb, is the exception.
 * CSS pixels added to stage pixels are whole-stage-pixels'
 */
export default {
  name: 'length-in-stage-pixels',
  run: context => [
    ...classFaults(
      context,
      (token, utility) =>
        !/(?:^|:)touch:/.test(token) &&
        !fractionalPixels(token) &&
        ((/\[/.test(utility) && CSS_PX.test(utility)) || SIZE.test(utility)),
      token =>
        `${token} is a length in CSS pixels: count it in stage pixels, calc(var(--bui-px) * n) for a control, var(--px) for art, or a spacing role.`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        LENGTH_KEY.test(key) &&
        ((typeof value === 'number' && value !== 0) ||
          (typeof value === 'string' &&
            CSS_PX.test(value) &&
            !fractionalPixels(value))),
      (key, value) =>
        `${key}: ${typeof value === 'number' ? value : `'${value}'`} is a length in CSS pixels: count it in stage pixels, calc(var(--bui-px) * n).`,
    ),
  ],
} satisfies Check;
