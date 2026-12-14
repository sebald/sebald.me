import { utilityOf } from '../../../src/foundations/classes.ts';
import type { Check } from '../check.ts';
import { anchorOf, styleTransitions, transitionsOf } from '../motion.ts';

/** F-MOTION-2: `transition` or `transition-all` instead of named properties */
export default {
  name: 'transition-properties',
  run: context => [
    ...transitionsOf(context).flatMap(t =>
      t.transitions
        .filter(token =>
          ['transition', 'transition-all'].includes(utilityOf(token)),
        )
        .map(token => ({
          ...anchorOf(t),
          message: `${token} moves every property that changes: name what moves (transition-opacity, transition-[translate]).`,
        })),
    ),
    ...styleTransitions(context)
      .filter(s => /^\s*all\b|,\s*all\b/.test(String(s.literal)))
      .map(s => ({
        anchor: s.element.node,
        at: s.node,
        scope: 'own' as const,
        message: `transition: '${s.literal}' moves every property: name what moves.`,
      })),
  ],
} satisfies Check;
