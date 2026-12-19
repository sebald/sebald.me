import type { Check, Fault } from '../check.ts';
import { at, keyHandlers } from '../helpers.ts';

/** C-MENUS-AND-FORMS-2: a positive `tabIndex`, or a handler for Tab */
export default {
  name: 'tab-untouched',
  run: context => [
    ...context.elements
      .filter(el => {
        const index = context.value(el, 'tabIndex');
        return typeof index === 'number' && index > 0;
      })
      .map(el =>
        at(
          el,
          `tabIndex={${context.value(el, 'tabIndex')}} sets a Tab order of its own: leave it to reading order (0 or -1, or nothing).`,
        ),
      ),
    ...keyHandlers(context)
      .filter(({ keys }) => keys.has('Tab'))
      .map(({ anchor }): Fault => ({
        anchor,
        message:
          'Handles Tab itself: leave Tab to the browser, so a keyboard and a screen reader reach every control in reading order.',
        tag: 'keys',
      })),
  ],
} satisfies Check;
