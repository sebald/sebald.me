import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** C-SETTING-2, C-SETTING-7: a `PickerSetting` or `Stepper` without `values` */
export default {
  name: 'setting-values',
  run: context =>
    blip(context, 'PickerSetting', 'Stepper')
      .filter(el => !el.attrs.has('values') && !el.spread)
      .map(el =>
        at(
          el,
          `This ${el.name} has no values: its value’s box can’t fit the longest one, so the row shifts as it steps.`,
          el.name === 'Stepper' ? 'C-SETTING-7' : 'C-SETTING-2',
        ),
      ),
} satisfies Check;
