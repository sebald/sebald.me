import type { Check } from '../check.ts';
import type { Element } from '../context.ts';
import { at, blip, componentOf, exclusive } from '../helpers.ts';

/**
 * C-BUTTON-3: a second primary `Button` in one component, a screen's. A
 * `Button` with no `variant` is primary; one whose variant is worked out at
 * run time is left alone, and two on the branches of one `cond ? a : b`
 * never show together
 */
export default {
  name: 'one-primary-button',
  run: context => {
    const seen = new Map<unknown, Element[]>();
    return blip(context, 'Button')
      .filter(el => {
        if (el.spread) return false;
        const variant = el.attrs.has('variant')
          ? context.value(el, 'variant')
          : 'primary';
        if (variant !== 'primary') return false;
        const component = componentOf(context, el.node);
        const before = seen.get(component) ?? [];
        seen.set(component, [...before, el]);
        return before.some(other => !exclusive(context, other, el));
      })
      .map(el =>
        at(
          el,
          'A second primary Button on this screen: one is primary, the others secondary.',
        ),
      );
  },
} satisfies Check;
