import type { Check, Fault } from '../check.ts';
import type { Element } from '../context.ts';
import { at, blip, exclusive, owned } from '../helpers.ts';

/** The windows: a `PickerWindow` stacked over a menu is a window of its own */
const WINDOWS = ['Window', 'PickerWindow'];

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
          ['Form', 'TextField', 'Stepper'].includes(el.name) &&
          pickers.some(picker => together(picker, el)),
      );
      const shown = Math.max(
        0,
        ...pickers.map(p => pickers.filter(q => together(p, q)).length),
      );
      if (form)
        return [
          at(
            win,
            `This ${win.name} holds a Picker and a ${form.name}: a window is a menu or a form, never both; open the form in a window of its own.`,
          ),
        ];
      if (shown > 1)
        return [
          at(
            win,
            `This ${win.name} holds ${shown} Pickers: a menu window has one; split it, or make the others PickerGroups.`,
          ),
        ];
      return [];
    }),
} satisfies Check;
