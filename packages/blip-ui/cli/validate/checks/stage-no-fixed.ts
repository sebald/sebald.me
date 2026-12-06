import type { Check, Fault } from '../check.ts';
import { type Element, tokensOf } from '../context.ts';
import { PACKAGE } from '../context.ts';
import { at, blip, inside } from '../helpers.ts';

/**
 * C-STAGE-8: a `position: fixed` element in the Stage. A file that renders
 * a Stage is checked inside it; a file that only imports Blip's parts is a
 * screen, which the Stage holds, and is checked whole
 */
export default {
  name: 'stage-no-fixed',
  run: context => {
    const hasStage = blip(context, 'Stage').length > 0;
    if (!hasStage && !context.imports.some(i => i.source === PACKAGE))
      return [];
    const inStage = (el: Element) => !hasStage || inside(context, el, 'Stage');
    const faults: Fault[] = [];
    for (const c of context.classes) {
      if (!c.element || !inStage(c.element)) continue;
      const fixed = tokensOf(c.value).find(t => t.utility === 'fixed');
      if (fixed)
        faults.push({
          ...at(
            c.element,
            `${fixed.token} inside the Stage: fixed is placed by the window, not the stage, so it escapes its scale and edges; use absolute.`,
          ),
          at: c.node,
          // Inside the Stage or not is decided by its ancestors
          scope: 'element',
        });
    }
    for (const s of context.styles)
      if (s.key === 'position' && s.literal === 'fixed' && inStage(s.element))
        faults.push({
          anchor: s.element.node,
          at: s.node,
          scope: 'element',
          message:
            "position: 'fixed' inside the Stage escapes its scale and edges; use absolute.",
        });
    return faults;
  },
} satisfies Check;
