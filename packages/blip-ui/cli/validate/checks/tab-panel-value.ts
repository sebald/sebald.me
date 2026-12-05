import type { Check, Fault } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** C-TABS-1: a `Tab` or `TabPanel` without a value, or a value with no partner */
export default {
  name: 'tab-panel-value',
  run: context =>
    blip(context, 'Tabs').flatMap(tabs => {
      const inner = context.descendants(tabs).filter(
        el =>
          el.blip &&
          ['Tab', 'TabPanel'].includes(el.name) &&
          // A nested Tabs checks its own
          context.ancestors(el).find(a => a.blip && a.name === 'Tabs') === tabs,
      );
      const faults: Fault[] = [];
      const values = {
        Tab: new Map<unknown, number>(),
        TabPanel: new Map<unknown, number>(),
      };
      let computed = false;
      for (const el of inner) {
        if (!el.attrs.has('value')) {
          if (!el.spread)
            faults.push(
              at(
                el,
                `This ${el.name} has no value: a Tab opens the TabPanel of the same value.`,
              ),
            );
          continue;
        }
        const value = context.value(el, 'value');
        if (value === undefined) computed = true;
        const map = values[el.name as 'Tab' | 'TabPanel'];
        map.set(value, (map.get(value) ?? 0) + 1);
      }
      if (computed) return faults;
      for (const el of inner) {
        const value = context.value(el, 'value');
        if (value === undefined) continue;
        const other = el.name === 'Tab' ? values.TabPanel : values.Tab;
        if (!other.has(value))
          faults.push(
            at(
              el,
              el.name === 'Tab'
                ? `No TabPanel has value="${value}": this Tab opens nothing.`
                : `No Tab has value="${value}": nothing opens this TabPanel.`,
            ),
          );
      }
      return faults;
    }),
} satisfies Check;
