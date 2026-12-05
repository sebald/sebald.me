import type { Check, Fault } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** C-WINDOW-1: a `Window` that is a menu and a form at once, or two menus */
export default {
  name: 'window-menu-or-form',
  run: context =>
    blip(context, 'Window').flatMap((win): Fault[] => {
      // A nested Window is window-nested's; count only this one's own
      const own = context
        .descendants(win)
        .filter(
          el =>
            el.blip &&
            context.ancestors(el).find(a => a.blip && a.name === 'Window') ===
              win,
        );
      const pickers = own.filter(el => el.name === 'Picker');
      const form = own.find(el =>
        ['Form', 'TextField', 'Stepper'].includes(el.name),
      );
      if (pickers.length > 0 && form)
        return [
          at(
            win,
            `This Window holds a Picker and a ${form.name}: a window is a menu or a form, never both; open the form in a window of its own.`,
          ),
        ];
      if (pickers.length > 1)
        return [
          at(
            win,
            `This Window holds ${pickers.length} Pickers: a menu window has one; split it, or make the others PickerGroups.`,
          ),
        ];
      return [];
    }),
} satisfies Check;
