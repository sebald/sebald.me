import type { Check, Fault } from '../check.ts';
import { tokensOf } from '../context.ts';

/** F-MOTION-5: an animation without a stop under reduced motion */
export default {
  name: 'motion-reduce-guard',
  run: ({ classes }) =>
    classes.flatMap((c): Fault[] => {
      const tokens = tokensOf(c.value);
      const guarded = tokens.some(t =>
        /(?:^|:)motion-reduce:animate-none$/.test(t.token),
      );
      return tokens
        .filter(
          t =>
            t.utility.startsWith('animate-') &&
            t.utility !== 'animate-none' &&
            !/(?:^|:)motion-safe:/.test(t.token) &&
            !guarded,
        )
        .map(t => ({
          anchor: c.owner,
          at: c.node,
          message: `${t.token} keeps moving under reduced motion: add motion-reduce:animate-none, or write it motion-safe:${t.token}.`,
          tag: c.element?.name ?? 'class',
        }));
    }),
} satisfies Check;
