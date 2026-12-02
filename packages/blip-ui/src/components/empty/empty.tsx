import type { ReactNode } from 'react';

import { empty as styles } from './empty.styles';

export interface EmptyProps {
  /**
   * Its lines and its action, in this order: a `Text` saying why the list is
   * empty, optionally a `Text size="small"` saying what fills it, optionally
   * a `Picker` with the one way on (and Back)
   */
  children: ReactNode;
  className?: string;
}

/**
 * What a menu window shows when the list has no rows, so the cursor is never
 * on nothing: a line saying why it is empty, an optional line on what fills
 * it, an optional action as a `Picker` of one or two rows (the way on, Back).
 * Plain markup with no keys of its own: the action is a `Picker` and takes
 * the keys and the focus as any row does. With an action it goes in
 * `Actions` where the `Picker` would be; with lines only, in a `Content`.
 * It places nothing: the window's parts place what is in it. Its lines are
 * text in reading order, ahead of the action, which the window's `Title`
 * names.
 */
export const Empty = ({ children, className }: EmptyProps) => (
  <div data-slot="empty" className={styles.root({ className })}>
    {children}
  </div>
);
