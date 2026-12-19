import type { Check } from '../check.ts';
import type { Element } from '../context.ts';
import { at, blip, componentOf, exclusive } from '../helpers.ts';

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
