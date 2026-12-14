import type { Check } from '../check.ts';
import { classFaults } from '../helpers.ts';

/** F-SPACING-3: `var(--spacing-<role>)` in a calc instead of `--theme(…)` */
export default {
  name: 'spacing-theme-in-calc',
  run: context =>
    classFaults(
      context,
      token => /var\(--spacing-[\w-]+\)/.test(token),
      token =>
        `${token} reads a role by var(), which takes the page root’s --bui-px, not the stage’s: write --theme(--spacing-<role>).`,
    ),
} satisfies Check;
