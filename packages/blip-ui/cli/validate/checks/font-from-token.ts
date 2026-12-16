import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

/** A font family class: `font-mono`, `font-sans`, `font-serif`, `font-[…]`, `font-(family-name:…)` */
const FAMILY =
  /^font-(?:sans|serif|mono|\[(?!\d+\]|number:|weight:)[^\]]*\]|\(family-name:[^)]*\))$/;
const KIT = 'font-(family-name:--bui-font)';

/** F-TEXT-2: a font of the game's own instead of the kit's (`--bui-font`) */
export default {
  name: 'font-from-token',
  run: context => [
    ...classFaults(
      context,
      (_, utility) =>
        FAMILY.test(utility) && utility !== KIT && utility !== 'font-[inherit]',
      token =>
        `${token} sets a font of its own: the Stage sets the kit's (--bui-font); for another, set --bui-font on the stage.`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        (key === 'fontFamily' || key === 'font') &&
        typeof value === 'string' &&
        !value.includes('--bui-font'),
      key =>
        `${key} sets a font of its own: the Stage sets the kit's (--bui-font); for another, set --bui-font on the stage.`,
    ),
  ],
} satisfies Check;
