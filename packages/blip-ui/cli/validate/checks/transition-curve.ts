import { MOTION_EASE } from '../../../src/foundations/motion.ts';
import type { Check } from '../check.ts';
import { anchorOf, styleTransitions, transitionsOf } from '../motion.ts';

/** F-MOTION-3: a transition off the kit's curves */
export default {
  name: 'transition-curve',
  run: context => [
    ...transitionsOf(context)
      .filter(t => !t.eased)
      .map(t => ({
        ...anchorOf(t),
        message: `${t.transitions.join(' ')} has no curve of the kit’s: add ${MOTION_EASE.join(' or ')}.`,
      })),
    ...styleTransitions(context)
      .filter(s => !/var\(--ease-bui-(?:out|in-out)\)/.test(String(s.literal)))
      .map(s => ({
        anchor: s.element.node,
        at: s.node,
        scope: 'own' as const,
        message: `transition: '${s.literal}' is off the kit’s curves: var(--ease-bui-out) or var(--ease-bui-in-out).`,
      })),
  ],
} satisfies Check;
