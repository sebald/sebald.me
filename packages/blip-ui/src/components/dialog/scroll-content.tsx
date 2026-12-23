'use client';

import { type ComponentProps, useContext, useRef } from 'react';

import { ReachContext, useKeydown } from '../../hooks/key-layer';
import { overflows, useScroll } from '../../hooks/use-scroll';
import { ScrollRail } from '../picker/picker';
import { scrollContent as styles } from './dialog.styles';

const LINES = 2;
/** A page less what stays in sight, so the eye finds its line again */
const PAGE = 0.85;

/** Up and down are the page's own: a menu with a row to go to, or a form */
const hasRows = (page: Element | null) =>
  (page?.querySelectorAll('[data-slot=picker-item]').length ?? 0) > 1 ||
  Boolean(page?.querySelector('[data-slot=form]'));

/**
 * A `Content` that is read and may be higher than its room: it scrolls by
 * wheel, touch and keys, with a menu's rail beside it. Its keys are the
 * layer's, not the focus's, as a menu's are: a player on a pad has
 * nothing to focus in a text
 */
export const ScrollContent = ({
  children,
  ...props
}: ComponentProps<'div'>) => {
  const view = useRef<HTMLDivElement>(null);
  const scroll = useScroll(view, children);
  const more = overflows(scroll);
  const inReach = useContext(ReachContext);

  useKeydown(event => {
    const element = view.current;
    if (!element) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const line = parseFloat(getComputedStyle(element).lineHeight) * LINES;
    const page = element.clientHeight * PAGE;
    const steps: Record<string, number> = {
      PageDown: page,
      PageUp: -page,
      ...(!hasRows(element.closest('[data-slot=window-body]')) && {
        ArrowDown: line,
        s: line,
        ArrowUp: -line,
        w: -line,
      }),
    };
    const by = steps[event.key];
    if (by === undefined) return;
    event.preventDefault();
    element.scrollTop += by;
  }, more && inReach);

  return (
    <div data-slot="scroll-content" className={styles.root()}>
      {/* Not a stop of its own (Chrome makes a box that scrolls one): the
          keys reach it wherever the focus is */}
      <div ref={view} tabIndex={-1} className={styles.view()}>
        <div {...props}>{children}</div>
      </div>
      {more && <ScrollRail scroll={scroll} />}
    </div>
  );
};
