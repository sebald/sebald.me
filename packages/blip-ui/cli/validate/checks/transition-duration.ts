import { MOTION_MS } from '../../../src/foundations/motion.ts';
import type { Check } from '../check.ts';
import { anchorOf, styleTransitions, transitionsOf } from '../motion.ts';

/** Seconds or milliseconds in a CSS value, in ms */
const durations = (value: string) =>
  [...value.matchAll(/(?<![\w-])(\d*\.?\d+)(ms|s)\b/g)].map(m =>
    m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1]),
  );

/** F-MOTION-4: a transition longer than 300 ms, or with no duration set */
export default {
  name: 'transition-duration',
  run: context => [
    ...transitionsOf(context)
      .filter(t => t.ms.length === 0 || t.ms.some(ms => ms > MOTION_MS))
      .map(t => ({
        ...anchorOf(t),
        message:
          t.ms.length === 0
            ? `${t.transitions.join(' ')} has no duration: set one of ${MOTION_MS} ms or under (duration-150).`
            : `duration ${Math.max(...t.ms)} ms is longer than ${MOTION_MS}: a UI element moves in ${MOTION_MS} ms or under.`,
      })),
    ...styleTransitions(context)
      .filter(s => durations(String(s.literal)).some(ms => ms > MOTION_MS))
      .map(s => ({
        anchor: s.element.node,
        at: s.node,
        scope: 'own' as const,
        message: `transition: '${s.literal}' takes longer than ${MOTION_MS} ms.`,
      })),
  ],
} satisfies Check;
