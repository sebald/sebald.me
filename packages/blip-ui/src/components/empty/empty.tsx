'use client';

import { type ReactNode, useId } from 'react';

import { DescribedByContext } from '../parts/parts';
import { Text } from '../text/text';
import { empty as styles } from './empty.styles';

export interface EmptyProps {
  /** Why the list is empty: `Nothing to sell. Your pack is empty.` */
  why: string;
  /** What fills it, optional: `Buy something first, or find loot.` */
  fills?: string;
  /** The action, optional: a `Picker` with the one way on (and Back) */
  children?: ReactNode;
  className?: string;
}

/**
 * What a menu window shows when the list has no rows, so the cursor is never
 * on nothing: a line saying why it is empty, an optional line on what fills
 * it, an optional action as a `Picker` of one or two rows (the way on, Back).
 * It draws the lines itself, so they look the same everywhere, and the
 * action's list is described by them: a screen reader that reaches the list
 * hears its name, then why it is empty. The action is a `Picker` and takes
 * the keys and the focus as any row does. With an action it goes in
 * `Actions` where the `Picker` would be; with lines only, in a `Content`.
 * It places nothing: the window's parts place what is in it.
 */
export const Empty = ({ why, fills, children, className }: EmptyProps) => {
  const id = useId();
  const described = [`${id}-why`, ...(fills ? [`${id}-fills`] : [])].join(' ');
  return (
    <div data-slot="empty" className={styles.root({ className })}>
      <Text id={`${id}-why`} variant="statement">
        {why}
      </Text>
      {fills && (
        <Text id={`${id}-fills`} size="small">
          {fills}
        </Text>
      )}
      <DescribedByContext value={described}>{children}</DescribedByContext>
    </div>
  );
};
