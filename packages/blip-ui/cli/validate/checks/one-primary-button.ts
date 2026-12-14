import type { Check } from '../check.ts';
import { at, blip, componentOf } from '../helpers.ts';

/**
 * C-BUTTON-3: a second primary `Button` in one component, a screen's. A
 * `Button` with no `variant` is primary; one whose variant is worked out at
 * run time is left alone
 */
export default {
  name: 'one-primary-button',
  run: context => {
    const seen = new Set<unknown>();
    return blip(context, 'Button')
      .filter(el => {
        if (el.spread) return false;
        const variant = el.attrs.has('variant')
          ? context.value(el, 'variant')
          : 'primary';
        if (variant !== 'primary') return false;
        const component = componentOf(context, el.node);
        if (!seen.has(component)) {
          seen.add(component);
          return false;
        }
        return true;
      })
      .map(el =>
        at(
          el,
          'A second primary Button on this screen: one is primary, the others secondary.',
        ),
      );
  },
} satisfies Check;
