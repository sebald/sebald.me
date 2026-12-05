/**
 * The transitions in a file's class strings, as the three motion checks
 * read them: per string, its transition classes, whether it names one of
 * the kit's curves and its durations (`motion.ts`'s rule, per class string)
 */
import { MOTION_EASE } from '../../src/foundations/motion.ts';
import type { ClassString, Context } from './context.ts';
import { tokensOf } from './context.ts';

export interface Transition {
  string: ClassString;
  /** `transition`, `transition-opacity`, … as written */
  transitions: string[];
  eased: boolean;
  /** The durations in ms; empty when none is set */
  ms: number[];
}

export const transitionsOf = (context: Context): Transition[] =>
  context.classes.flatMap(string => {
    const tokens = tokensOf(string.value);
    const transitions = tokens
      .filter(
        t =>
          /^transition(?:-|$)/.test(t.utility) &&
          t.utility !== 'transition-none',
      )
      .map(t => t.token);
    if (transitions.length === 0) return [];
    return [
      {
        string,
        transitions,
        eased: tokens.some(t =>
          (MOTION_EASE as readonly string[]).includes(t.utility),
        ),
        ms: tokens.flatMap(t => {
          const m = /^duration-(?:(\d+)|\[(\d+)ms\]|\[([\d.]+)s\])$/.exec(
            t.utility,
          );
          if (!m) return [];
          return [
            m[1] ? Number(m[1]) : m[2] ? Number(m[2]) : Number(m[3]) * 1000,
          ];
        }),
      },
    ];
  });

/** A style's `transition` shorthand, split into its parts */
export const styleTransitions = (context: Context) =>
  context.styles.filter(
    s =>
      s.key === 'transition' &&
      typeof s.literal === 'string' &&
      s.literal !== 'none',
  );

export const anchorOf = (t: Transition) => ({
  anchor: t.string.owner,
  at: t.string.node,
  tag: t.string.element?.name ?? 'class',
});
