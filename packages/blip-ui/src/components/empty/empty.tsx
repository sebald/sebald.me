'use client';

import { type ReactNode, useId } from 'react';

import { DescribedByContext } from '../parts/parts';
import { Text } from '../text/text';
import { empty as styles } from './empty.styles';

export interface EmptyProps {
  /** One line: why the list is empty, and, if the action or the screen does not show it, what fills it in the same sentence: `No quests yet. Talk to people in town.` */
  why: string;
  /** The action, optional: a `Picker` with the one way on (and the way back) */
  children?: ReactNode;
  className?: string;
}

/**
 * What a menu window shows when the list has no rows, so the cursor is never
 * on nothing: one line saying why it is empty (and what fills it, in the
 * same sentence, where nothing else shows it), an optional action as a `Picker` of one or two rows (the way on, the way back).
 * It draws the line itself, so it looks the same everywhere, and the
 * action's list is described by it: a screen reader that reaches the list
 * hears its name, then why it is empty. The action is a `Picker` and takes
 * the keys and the focus as any row does. With an action it goes in
 * `Actions` where the `Picker` would be; with the line alone, in a `Content`.
 * It places nothing: the window's parts place what is in it.
 */
export const Empty = ({ why, children, className }: EmptyProps) => {
  const id = useId();
  const line = `${id}-why`;
  return (
    <div data-slot="empty" className={styles.root({ className })}>
      <Text id={line}>{why}</Text>
      <DescribedByContext value={line}>{children}</DescribedByContext>
    </div>
  );
};
