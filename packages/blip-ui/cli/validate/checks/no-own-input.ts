import type { Check } from '../check.ts';
import { at } from '../helpers.ts';

/** What the player types, one line of it */
const TYPED = new Set([
  'text',
  'search',
  'email',
  'password',
  'tel',
  'url',
  'undefined',
]);

/** What the player sets to one of some values */
const SET = new Set(['number', 'range', 'checkbox', 'radio']);

/**
 * C-TEXT-FIELD-4: an `<input>` for text or for a value to set. A type Blip
 * has no part for (`hidden`, `file`, `color`, a date) and one that is computed
 * are left alone; a button's is C-BUTTON-6's
 */
export default {
  name: 'no-own-input',
  run: context =>
    context.elements.flatMap(el => {
      if (el.blip || el.name !== 'input' || el.attrs.has('hidden')) return [];
      const type = String(context.value(el, 'type')).toLowerCase();
      if (type === 'undefined' && (el.attrs.has('type') || el.spread))
        return [];
      const part = TYPED.has(type)
        ? 'a TextField, or a TextInput in a Field'
        : SET.has(type)
          ? 'a Stepper in a form, or a PickerSetting in a menu'
          : null;
      return part
        ? [
            at(
              el,
              `An <input> of its own, without Blip’s label, cursor and sounds: use ${part}.`,
            ),
          ]
        : [];
    }),
} satisfies Check;
