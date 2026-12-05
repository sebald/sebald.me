import { ownOpacity } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

/** F-DISABLED-1: a fade of the game's own (`opacity-50`) instead of `bui-disabled` */
export default {
  name: 'disabled-not-opacity',
  run: context => [
    ...classFaults(
      context,
      (_, utility) => ownOpacity(utility),
      token =>
        `${token} fades it by an opacity of its own: what cannot be used now is bui-disabled, one look across the game.`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        key === 'opacity' && Number(value) > 0 && Number(value) < 1,
      (_, value) =>
        `opacity: ${value} fades it by an opacity of its own: what cannot be used now is bui-disabled.`,
    ),
  ],
} satisfies Check;
