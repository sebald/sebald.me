import type { Check } from '../check.ts';
import type { Context, Element } from '../context.ts';
import { at, blip, textOf } from '../helpers.ts';

const BACK = /^back$/i;

const wordsOf = (context: Context, el: Element) => [
  textOf(el),
  context.value(el, 'label'),
  // Its key is part of the name a screen reader says
  String(context.value(el, 'aria-label') ?? '').replace(/\s*\(Esc\)$/, ''),
];

/** C-MENUS-AND-FORMS-4: a control named just "Back" */
export default {
  name: 'names-the-place',
  run: context =>
    blip(context, 'PickerItem', 'Button', 'IconButton', 'ControlsButton')
      .filter(el =>
        wordsOf(context, el).some(
          word => typeof word === 'string' && BACK.test(word.trim()),
        ),
      )
      .map(el =>
        at(
          el,
          `This ${el.name} is named “Back”, which does not say where to: say “Back to” and the place, as its own title names it, or Close or Cancel in a window over a screen.`,
        ),
      ),
} satisfies Check;
