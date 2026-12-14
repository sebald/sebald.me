import { SPACES } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

/** `--px`, the art's pixel, not `--bui-px` */
const ART_PX = /(?<![\w-])--px\b/;
const SPACE_KEY =
  /^(?:gap|rowGap|columnGap|(?:margin|padding)(?:Top|Right|Bottom|Left|Inline|Block)?)$/;

/** F-LENGTH-3: spacing counted in `--px`, which a phone's tall stage thins */
export default {
  name: 'length-unit-role',
  run: context => [
    ...classFaults(
      context,
      (_, utility) => SPACES.test(utility) && ART_PX.test(utility),
      token =>
        `${token} counts spacing in --px, the art’s pixel, which a phone’s tall stage thins: take a role (gap-related, p-window).`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        SPACE_KEY.test(key) && typeof value === 'string' && ART_PX.test(value),
      (key, value) =>
        `${key}: '${value}' counts spacing in --px, the art’s pixel, which a phone’s tall stage thins: count it in --bui-px.`,
    ),
  ],
} satisfies Check;
