/**
 * The transitions in a file, as the three motion checks read them: per
 * element or `cn()` call by `transitionOf` (the kit's own rule), and the
 * `transition` shorthands of inline styles
 */
import { type Transition, transitionOf } from '../../src/foundations/motion.ts';
import type { ClassString, Context } from './context.ts';
import { tokensOf } from './context.ts';

const tokens = (string: ClassString) =>
  tokensOf(string.value).map(t => t.token);

/**
 * One transition per element or `cn()` call: its class strings read
 * together, so a curve or duration in a conditional string counts. Anchored
 * at the string with the transition
 */
export const transitionsOf = (
  context: Context,
): (Transition & { string: ClassString })[] => {
  const byOwner = Map.groupBy(context.classes, string => string.owner);
  return [...byOwner.values()].flatMap(strings => {
    const t = transitionOf(strings.flatMap(tokens));
    if (!t) return [];
    const string = strings.find(s => transitionOf(tokens(s))) ?? strings[0]!;
    return [{ ...t, string }];
  });
};

/** The inline styles with a `transition` shorthand */
export const styleTransitions = (context: Context) =>
  context.styles.filter(
    s =>
      s.key === 'transition' &&
      typeof s.literal === 'string' &&
      s.literal !== 'none',
  );

/**
 * Pointed at the first class string with a transition, but merged across all
 * of the owner's strings: a change to any of them may cause the fault
 */
export const anchorOf = (t: { string: ClassString }) => ({
  anchor: t.string.owner,
  at: t.string.node,
  scope: 'element' as const,
  tag: t.string.element?.name ?? 'class',
});
