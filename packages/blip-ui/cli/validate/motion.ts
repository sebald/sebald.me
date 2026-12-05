/**
 * The transitions in a file, as the three motion checks read them: per
 * class string by `transitionOf` (the kit's own rule), and the `transition`
 * shorthands of inline styles
 */
import { type Transition, transitionOf } from '../../src/foundations/motion.ts';
import type { ClassString, Context } from './context.ts';
import { tokensOf } from './context.ts';

export const transitionsOf = (
  context: Context,
): (Transition & { string: ClassString })[] =>
  context.classes.flatMap(string => {
    const t = transitionOf(tokensOf(string.value).map(t => t.token));
    return t ? [{ ...t, string }] : [];
  });

/** The inline styles with a `transition` shorthand */
export const styleTransitions = (context: Context) =>
  context.styles.filter(
    s =>
      s.key === 'transition' &&
      typeof s.literal === 'string' &&
      s.literal !== 'none',
  );

export const anchorOf = (t: { string: ClassString }) => ({
  anchor: t.string.owner,
  at: t.string.node,
  tag: t.string.element?.name ?? 'class',
});
