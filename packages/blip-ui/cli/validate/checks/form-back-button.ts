import type { Check, Fault } from '../check.ts';
import { at, blip, textOf } from '../helpers.ts';

/**
 * C-BUTTON-1: a `PickerItem` inside a `Form`, or a form's Back that is not
 * the secondary `Button` beside a submit
 */
export default {
  name: 'form-back-button',
  run: context =>
    blip(context, 'Form').flatMap(form => {
      const inner = context.descendants(form);
      const faults: Fault[] = inner
        .filter(el => el.blip && el.name === 'PickerItem')
        .map(el =>
          at(
            el,
            'A PickerItem inside a Form: a form’s Back is a secondary Button in its Actions, beside the main one.',
          ),
        );
      const buttons = inner.filter(el => el.blip && el.name === 'Button');
      // Without a submit the screen applies each change: Back is the main one
      if (!buttons.some(b => context.value(b, 'type') === 'submit'))
        return faults;
      for (const b of buttons)
        if (
          /^back$/i.test(textOf(b) ?? '') &&
          context.value(b, 'variant') !== 'secondary'
        )
          faults.push(
            at(
              b,
              'This form’s Back is not the secondary Button: beside a submit, Back is variant="secondary".',
            ),
          );
      return faults;
    }),
} satisfies Check;
