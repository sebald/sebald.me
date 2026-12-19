import { type Transition, transitionOf } from '../../src/foundations/motion.ts';
import type { ClassString, Context } from './context.ts';
import { tokensOf } from './context.ts';

const tokens = (string: ClassString) =>
  tokensOf(string.value).map(t => t.token);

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
