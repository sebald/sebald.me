import type { Check, Fault } from '../check.ts';
import { at, blip, inside } from '../helpers.ts';

/** C-SETTING-1, C-SETTING-6: a bare `Setting` in a `Picker` or a `Form` */
export default {
  name: 'setting-not-alone',
  run: context =>
    blip(context, 'Setting').flatMap((el): Fault[] => {
      if (inside(context, el, 'Picker'))
        return [
          at(
            el,
            'A bare Setting in a Picker has no keys or click: make it a PickerSetting.',
            'C-SETTING-1',
          ),
        ];
      if (inside(context, el, 'Form'))
        return [
          at(
            el,
            'A bare Setting in a Form has no keys or click: make it a Stepper.',
            'C-SETTING-6',
          ),
        ];
      return [];
    }),
} satisfies Check;
