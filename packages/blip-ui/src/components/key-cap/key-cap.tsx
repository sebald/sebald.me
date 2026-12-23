'use client';

import { useInputKind } from '../../hooks/use-input-kind';
import { keyCap as styles } from './key-cap.styles';

export interface KeyCapProps {
  /** What is printed on the key: `X`, `1`, `Esc` */
  children: string;
  /**
   * Hides it from assistive technology. For a key beside a control that
   * names it in `aria-keyshortcuts`, which would be read twice
   */
  'aria-hidden'?: boolean;
  className?: string;
}

/**
 * A key of the keyboard, drawn as one: what to press for the thing it
 * stands beside. Gone while the player uses touch. It binds nothing, the
 * game does (`useKeys`), and takes the size of the line it is in
 */
export const KeyCap = ({
  'aria-hidden': hidden,
  className,
  children,
}: KeyCapProps) => {
  if (useInputKind() === 'touch') return null;
  return (
    <kbd
      data-slot="key-cap"
      aria-hidden={hidden}
      className={styles.root({ className })}
    >
      {children}
    </kbd>
  );
};
