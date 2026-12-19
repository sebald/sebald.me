import type { Check } from '../check.ts';
import { at, blip, holds } from '../helpers.ts';

const INPUT = [
  'Picker',
  'Form',
  'TextField',
  'Stepper',
  'PickerItem',
  'PickerSetting',
];

export default {
  name: 'window-legend',
  run: context =>
    blip(context, 'Window')
      .filter(
        win => holds(context, win, ...INPUT) && !holds(context, win, 'Legend'),
      )
      .map(win =>
        at(
          win,
          'This Window takes input but has no Legend: name its keys (↑↓ choose, Enter confirm) and what a tap does.',
        ),
      ),
} satisfies Check;
