import { usePixels } from '@sebald/blip-ui';
import type { ReactNode, Ref } from 'react';

import { WIDE_GAP } from './art-pixel';
import { px, useBoardMost, useTopRow } from './sprite';
import { cn } from './styles.utils';
import { useTallBoard } from './use-tall-board';

/** The most the wide column takes, in stage pixels: wider, its lines are hard to follow */
const COLUMN_MOST = 240;

/** Between the wide column's parts: `section` with room, down to `related` (`useAir`) */
const COLUMN_GAP =
  'gap-[calc(--theme(--spacing-related)_+_(--theme(--spacing-section)_-_--theme(--spacing-related))_*_var(--air,1))]';

/** The actions apart from the keys under them: `regular`, down to `related` */
const FOOT_GAP =
  'gap-[calc(--theme(--spacing-related)_+_(--theme(--spacing-regular)_-_--theme(--spacing-related))_*_var(--air,1))]';

interface BoardLayoutProps {
  /** Cells a side */
  size: number;
  /** The answer is out: the controls can't be reached any more */
  isOver: boolean;
  stageRef: Ref<HTMLDivElement>;
  /** The column beside the wide board */
  columnRef: Ref<HTMLDivElement>;
  /** Around the ghost's words on a phone, where they may lie over the faces */
  wordsRef: Ref<HTMLDivElement>;
  title: ReactNode;
  goal: ReactNode;
  /** The ghost put away, before the goal on the wide board */
  resting: ReactNode;
  plan: ReactNode;
  cast: ReactNode;
  ghostSays: ReactNode;
  statements: ReactNode;
  actions: ReactNode;
  legend: ReactNode;
  /** The floating bubbles */
  children: ReactNode;
}

/**
 * Where the board's parts go, wide and on a phone. One component for both, or
 * turning a phone would mount the floor plan again
 */
export const BoardLayout = ({
  size,
  isOver,
  stageRef,
  columnRef,
  wordsRef,
  title,
  goal,
  resting,
  plan,
  cast,
  ghostSays,
  statements,
  actions,
  legend,
  children,
}: BoardLayoutProps) => {
  const { tall } = usePixels();
  const { heading, legend: hasLegend } = useTallBoard();
  const topHeight = useTopRow();
  const most = useBoardMost(size);
  return (
    <div
      className={cn('absolute inset-0', !tall && 'm-auto box-content p-edge')}
      style={
        // Only as large as what is in it, or in a very large window the
        // ghost goes to a corner far from the board
        tall
          ? undefined
          : {
              maxWidth: `calc(${most.width} + ${px(WIDE_GAP + COLUMN_MOST)})`,
              maxHeight: `calc(${px(topHeight)} + ${most.height})`,
            }
      }
    >
      {tall ? (
        <div
          ref={stageRef}
          className="absolute inset-0 flex flex-col items-center"
        >
          <div className={cn('w-full shrink-0', heading && 'py-joined')}>
            {title}
            {/* Else the statements start with it, and here it is only read out */}
            <div className={heading ? undefined : 'sr-only'}>{goal}</div>
          </div>
          <div className="relative shrink-0">{plan}</div>
          <div
            className={cn('w-full shrink-0', heading ? 'py-[6px]' : 'py-px')}
          >
            {cast}
          </div>
          {ghostSays ? (
            // From the bar up, over the faces if it is long: the bar stays put
            <div className="relative min-h-0 w-full flex-1">
              <div
                ref={wordsRef}
                // The ghost's head may reach over a face, which is an answer
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 min-h-full"
              >
                {ghostSays}
              </div>
            </div>
          ) : (
            statements
          )}
          <div className="w-full shrink-0" inert={isOver}>
            {hasLegend && <div className="px-window">{legend}</div>}
            {actions}
          </div>
        </div>
      ) : (
        <div
          ref={stageRef}
          className="absolute inset-0 grid justify-center gap-x-section p-edge"
          style={{
            // Not `auto`, which shrinks below the board where the two don't fit at their most: the board would run under the faces
            gridTemplate: `${px(topHeight)} minmax(0, 1fr) / max-content minmax(0, ${px(COLUMN_MOST)})`,
          }}
        >
          {/* As wide as the board and the column under it, whatever its words: they don't count for the board's own column */}
          <div className="col-span-2 flex w-0 min-w-full items-baseline justify-between gap-section whitespace-nowrap">
            {title}
            <div className="relative">
              {resting}
              {goal}
            </div>
          </div>
          <div className="relative self-start">{plan}</div>
          <div
            ref={columnRef}
            className={cn('flex min-h-0 min-w-0 flex-col', COLUMN_GAP)}
          >
            {cast}
            {ghostSays && (
              // Room for the bubble's tail under the names
              <div className="pt-regular">{ghostSays}</div>
            )}
            {statements}
            <div className={cn('flex flex-col', FOOT_GAP)} inert={isOver}>
              {actions}
              <div className="pt-related">{legend}</div>
            </div>
          </div>
        </div>
      )}
      {/* After the stage, never in it: they measure it as they mount, and its ref is set only once its children are */}
      {children}
    </div>
  );
};
