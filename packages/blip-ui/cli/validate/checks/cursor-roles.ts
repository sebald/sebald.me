import type { Check } from '../check.ts';
import { type Element, tokensOf } from '../context.ts';
import { at, isControl } from '../helpers.ts';

const CURSOR_ROLE =
  /-cursor(?:-clear|-apart|-column)?(?:$|\))|--spacing-cursor/;

/**
 * F-SPACING-2: a cursor role (`cursor`, `cursor-clear`, `cursor-apart`,
 * `cursor-column`) spacing something with nothing the cursor can point at
 */
export default {
  name: 'cursor-roles',
  run: context => {
    const focusable = (el: Element) =>
      isControl(el) ||
      (el.blip && el.name === 'Actions') ||
      el.attrs.has('tabIndex');
    return context.classes.flatMap(c => {
      const el = c.element;
      if (!el || c.owner !== el.node) return [];
      const roles = tokensOf(c.value).filter(t => CURSOR_ROLE.test(t.utility));
      if (roles.length === 0) return [];
      if (focusable(el) || context.descendants(el).some(focusable)) return [];
      return [
        {
          ...at(
            el,
            `${roles.map(t => t.token).join(' ')} is the cursor’s room, but nothing here takes the cursor: space it by gap-related, gap-regular or p-window.`,
          ),
          at: c.node,
          // About what the element holds, which an edit inside it changes
          scope: 'element',
        },
      ];
    });
  },
} satisfies Check;
