import type { Check, Fault } from '../check.ts';
import { at } from '../helpers.ts';
import { acceptsOf } from '../props.ts';

export default {
  name: 'unknown-prop',
  run: context => {
    const exports = context.manifest?.exports;
    if (!exports) return [];
    return context.elements
      .filter(el => el.blip)
      .flatMap((el): Fault[] => {
        const entry = exports[el.name];
        const accepts = entry && acceptsOf(entry);
        if (!accepts) return [];
        return [...el.attrs.entries()]
          .filter(([name]) => !accepts(name))
          .map(([name, attr]) => ({
            ...at(
              el,
              `${el.name} has no prop ${name}: blip docs ${entry.page ?? el.name} lists what it takes.`,
            ),
            at: attr,
            scope: 'own',
          }));
      });
  },
} satisfies Check;
