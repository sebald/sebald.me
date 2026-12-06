import type { Check, Fault } from '../check.ts';
import { tokensOf } from '../context.ts';

/** Stopped, or hidden, under reduced motion */
const GUARD = /(?:^|:)motion-reduce:(?:animate-none|hidden)$/;

/**
 * F-MOTION-5: an animation without a stop under reduced motion. The stop
 * may be in any class string of the same element or `cn()` call (one
 * joined to it by `+`, a `cn()` argument of its own)
 */
export default {
  name: 'motion-reduce-guard',
  run: ({ classes }) => {
    const guarded = new Set(
      classes
        .filter(c => tokensOf(c.value).some(t => GUARD.test(t.token)))
        .map(c => c.owner),
    );
    return classes
      .filter(c => !guarded.has(c.owner))
      .flatMap((c): Fault[] =>
        tokensOf(c.value)
          .filter(
            t =>
              t.utility.startsWith('animate-') &&
              t.utility !== 'animate-none' &&
              !/(?:^|:)motion-safe:/.test(t.token),
          )
          .map(t => ({
            anchor: c.owner,
            at: c.node,
            // The stop may be in another class string of the same owner
            scope: 'element',
            message: `${t.token} keeps moving under reduced motion: add motion-reduce:animate-none, or write it motion-safe:${t.token}.`,
            tag: c.element?.name ?? 'class',
          })),
      );
  },
} satisfies Check;
