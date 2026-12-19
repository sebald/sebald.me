import type { Check } from '../check.ts';
import { blip, componentOf, keyHandlers } from '../helpers.ts';

const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const PRESS = ['Enter', ' ', 'Space', 'Spacebar'];

export default {
  name: 'no-own-arrow-keys',
  run: context => {
    if (blip(context, 'Picker', 'Form').length === 0) return [];
    const holding = (names: string[]) =>
      new Set(blip(context, ...names).map(el => componentOf(context, el.node)));
    const menus = holding(['Picker', 'Form']);
    const lines = holding(['Typewriter']);
    return keyHandlers(context).flatMap(({ anchor, keys }) => {
      const component = componentOf(context, anchor);
      const skipsLine =
        component !== undefined &&
        lines.has(component) &&
        !menus.has(component);
      const owned = ARROWS.concat(skipsLine ? [] : PRESS).filter(key =>
        keys.has(key),
      );
      return owned.length > 0
        ? [
            {
              anchor,
              message: `Handles ${owned.map(k => (k === ' ' ? 'Space' : k)).join(', ')} itself: the Picker and the Form own them; useKeys is for Escape and the screen’s own keys.`,
              tag: 'keys',
            },
          ]
        : [];
    });
  },
} satisfies Check;
