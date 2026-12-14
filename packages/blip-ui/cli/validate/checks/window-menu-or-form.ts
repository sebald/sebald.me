import type { Check, Fault } from '../check.ts';
import type { Element } from '../context.ts';
import { at, blip, exclusive, owned, WINDOWS } from '../helpers.ts';

/** What makes a window a form */
const FORM_PARTS = ['Form', 'TextField', 'Stepper'];

/** C-WINDOW-1: a window that is a menu and a form at once, or two menus */
export default {
  name: 'window-menu-or-form',
  run: context =>
    blip(context, ...WINDOWS).flatMap((win): Fault[] => {
      // A window inside (nested, or stacked over an item) checks its own
      const own = owned(context, win, ...WINDOWS).filter(el => el.blip);
      // Two branches of a `cond ? a : b` never render together (an Empty's
      // Picker or the list's)
      const together = (a: Element, b: Element) => !exclusive(context, a, b);
      const pickers = own.filter(el => el.name === 'Picker');
      const form = own.find(
        el =>
          FORM_PARTS.includes(el.name) && pickers.some(p => together(p, el)),
      );
      if (form)
        return [
          at(
            win,
            `This ${win.name} holds a Picker and a ${form.name}: a window is a menu or a form, never both; open the form in a window of its own.`,
          ),
        ];
      const two = pickers.some((p, i) =>
        pickers.slice(i + 1).some(q => together(p, q)),
      );
      if (two)
        return [
          at(
            win,
            `This ${win.name} holds more than one Picker: a menu window has one; split it, or make the others PickerGroups.`,
          ),
        ];
      return [];
    }),
} satisfies Check;
