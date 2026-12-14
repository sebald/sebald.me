import type { Check, Fault } from '../check.ts';
import { at } from '../helpers.ts';

/** X-VALUE-1: a prop given a value outside the values it lists */
export default {
  name: 'value-outside-values',
  run: context => {
    const exports = context.manifest?.exports;
    if (!exports) return [];
    return context.elements
      .filter(el => el.blip)
      .flatMap((el): Fault[] =>
        (exports[el.name]?.props ?? []).flatMap(prop => {
          if (prop.values.length === 0) return [];
          const value = context.value(el, prop.name);
          if (typeof value !== 'string' || prop.values.includes(value))
            return [];
          return [
            {
              ...at(
                el,
                `${el.name}’s ${prop.name} is one of ${prop.values.map(v => `"${v}"`).join(', ')}, not "${value}".`,
              ),
              at: el.attrs.get(prop.name)!,
              scope: 'own',
            },
          ];
        }),
      );
  },
} satisfies Check;
