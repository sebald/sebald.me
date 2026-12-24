'use client';

import type { CSSProperties, ReactNode } from 'react';

import { useInputKind } from '../../hooks/use-input-kind';
import { useShownWayOut } from '../../hooks/way-out';
import { usePixels } from '../../providers/pixels';
import { IconButton } from '../icon-button/icon-button';
import { ControlsLayout, type Layout } from './controls-layout';
import { controls } from './controls.styles';

export interface ControlsProps {
  /**
   * Its buttons (`IconButton`, `IconToggle`), each with the `slot` it
   * fills: `leave` (Back, Pause) or `system` (the sound, fullscreen). None where a screen's
   * `WayOut` is all it shows
   */
  children?: ReactNode;
  /**
   * On the wide stage: show the corners for touch only (the keyboard has
   * its keys), or on every input. The tall bar always shows
   * @default 'touch'
   */
  show?: 'touch' | 'always';
  className?: string;
  /** Inline styles: where a game's own row of the top is (a duel's faces in the corners) */
  style?: CSSProperties;
}

/**
 * The touch versions of a game's keys. Each button says what it is by
 * its `slot`, and Controls places it: what leaves (`leave`: Back, Pause)
 * at the start, the game's switches (`system`: the sound, fullscreen) at
 * the end. On the tall stage a bar along the bottom, `--bui-bar` tall and
 * sized for a thumb; on a wide stage, for touch, small pixel buttons in
 * the top corners. The buttons take their look from where they are.
 *
 * A screen's `WayOut` is its `leave` button on the bar, without being
 * written here again.
 *
 * Controls knows no keys. The game binds Esc and M (see `useKeys`) and
 * its buttons call the same actions.
 */
export const Controls = ({
  children,
  show = 'touch',
  className,
  style,
}: ControlsProps) => {
  const { tall } = usePixels();
  const kind = useInputKind();
  const wayOut = useShownWayOut();
  const layout: Layout = tall ? 'bar' : 'corner';
  if (layout === 'corner' && show === 'touch' && kind !== 'touch') return null;
  return (
    <ControlsLayout value={layout}>
      <div
        data-slot="controls"
        data-layout={layout}
        className={controls.root({ layout, className })}
        style={style}
      >
        {layout === 'bar' && wayOut && (
          <IconButton
            slot="leave"
            icon="back"
            label={wayOut.place}
            aria-label={wayOut.place}
            aria-keyshortcuts="Escape"
            onClick={wayOut.leave}
          />
        )}
        {children}
      </div>
    </ControlsLayout>
  );
};
