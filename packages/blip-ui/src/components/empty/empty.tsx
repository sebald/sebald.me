'use client';

import {
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import { building } from '../../utils/dev';
import { TitleIdContext } from '../parts/parts';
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
 * What a menu window shows in a `Picker`'s place when the list has no rows,
 * so the cursor is never on nothing: a line saying why it is empty, an
 * optional line on what fills it, an optional action as a `Picker` of one
 * or two rows (the way on, Back). Plain markup with no keys of its own: the
 * action is a `Picker` and takes the focus as any row does. It is a group
 * named by its window's `Title` and described by its lines, so a screen
 * reader can say why with the list's name (set once mounted). Put it in `Actions`
 * under a `Title`, where the `Picker` would be, and keep the window's
 * `Legend`.
 */
export const Empty = ({ children, className }: EmptyProps) => {
  const titleId = useContext(TitleIdContext);
  const root = useRef<HTMLDivElement>(null);
  const prefix = useId();

  const warned = useRef(false);

  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    // Its lines, at any depth but not a Picker's own
    const lines = [
      ...box.querySelectorAll<HTMLElement>('[data-slot=text]'),
    ].filter(line => !line.closest('[data-slot=picker]'));
    lines.forEach((line, at) => {
      if (!line.id) line.id = `${prefix}-${at}`;
    });
    const ids = lines.map(line => line.id).join(' ');
    if (ids && box.getAttribute('aria-describedby') !== ids)
      box.setAttribute('aria-describedby', ids);
    if (!ids) box.removeAttribute('aria-describedby');
    if (!building() || warned.current) return;
    if (!lines.length) {
      warned.current = true;
      console.error(
        'Blip UI: an Empty with no line. Say why the list is empty in a Text, its first child.',
      );
    }
    for (const picker of box.querySelectorAll('[data-slot=picker]'))
      if (!picker.querySelector('[data-slot=picker-item]')) {
        warned.current = true;
        console.error(
          'Blip UI: an Empty with a Picker that has no rows. Give it the action and Back as rows, or leave the Picker out.',
        );
      }
  });

  return (
    <div
      ref={root}
      // A group only where a title names it (in a `Content` there is none)
      role={titleId ? 'group' : undefined}
      aria-labelledby={titleId}
      data-slot="empty"
      className={styles.root({ className })}
    >
      {children}
    </div>
  );
};
