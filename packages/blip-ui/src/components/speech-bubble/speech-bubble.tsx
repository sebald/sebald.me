'use client';

import type { CSSProperties, HTMLAttributes } from 'react';

import { CORNERS, rounded } from '../../foundations/corners';
import { px } from '../../foundations/pixel';
import { PartsContext, type PartsValue } from '../parts/parts';
import { speechBubble } from './speech-bubble.styles';

const PARTS: PartsValue = { choices: true, ground: 'paper' };

const TAIL = [0, 1, 2, 3, 4];

/** How far the tail's tip reaches past the bubble's edge, in stage pixels */
export const TAIL_REACH = TAIL.length;

export interface SpeechBubbleProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The edge the tail sits on: `top` points up to a speaker above, `bottom`
   * down to one below
   * @default 'top'
   */
  side?: 'top' | 'bottom';
  /**
   * The corner the tail is measured from: `end` is the right edge, `start`
   * the left
   * @default 'end'
   */
  align?: 'start' | 'end';
  /**
   * How far the tail's centre sits from that edge, in stage pixels
   * @default 10
   */
  offset?: number;
}

/**
 * A comic speech bubble on the stage's pixel grid: paper, ink letters, an
 * ink outline with stepped corners, a row of dithered shade along the
 * bottom and a stair-stepped tail pointing to whoever is speaking. The tail
 * reaches `TAIL_REACH` stage pixels past the edge, leave room for it. A
 * `Portrait` among its children stands at the start of the words, an
 * `Actions` under them holds the answers, its `Button`s drawn as words in
 * ink.
 */
export const SpeechBubble = ({
  side = 'top',
  align = 'end',
  offset = 10,
  className,
  style,
  children,
  ...props
}: SpeechBubbleProps) => {
  const along = align === 'end' ? 'right' : 'left';
  return (
    <div
      data-slot="speech-bubble"
      className={speechBubble.root({ className })}
      style={style}
      {...props}
    >
      <span
        aria-hidden
        className={speechBubble.ink()}
        style={{ clipPath: rounded(CORNERS[1]) }}
      />
      <span
        aria-hidden
        className={speechBubble.paper()}
        style={{
          clipPath: rounded(CORNERS[2]),
          background: `repeating-conic-gradient(var(--bui-paper-shade) 0 25%, var(--bui-paper) 0 50%) left bottom / ${px(2)} ${px(2)} repeat-x, var(--bui-paper)`,
          backgroundSize: `${px(2)} ${px(2)}, auto`,
        }}
      />
      {TAIL.map(row => (
        <span
          key={`ink-${row}`}
          aria-hidden
          className={speechBubble.tailInk()}
          style={
            {
              [along]: px(offset - row),
              [side]: px(row - 5),
              width: px(row * 2 + 1),
            } as CSSProperties
          }
        />
      ))}
      {TAIL.slice(0, 4).map(row => (
        <span
          key={`paper-${row}`}
          aria-hidden
          className={speechBubble.tailPaper()}
          style={
            {
              [along]: px(offset - row),
              [side]: px(row - 3),
              width: px(row * 2 + 1),
              height: px(row === 3 ? 2 : 1),
            } as CSSProperties
          }
        />
      ))}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <p> can't hold a row of buttons: the browser ends it before them */}
      <div role="paragraph" className={speechBubble.text()}>
        <PartsContext value={PARTS}>{children}</PartsContext>
      </div>
    </div>
  );
};
