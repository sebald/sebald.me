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

/** From the far edge to the tail's centre at least: its half and the stepped corner */
const FAR_CORNER = 7;

type Side = NonNullable<SpeechBubbleProps['side']>;
type Align = NonNullable<SpeechBubbleProps['align']>;

/** One row of the tail, `row` steps wider than the tip to both sides, `from` its edge inwards */
const tailRow = (
  side: Side,
  align: Align,
  offset: number,
  row: number,
  from: number,
  depth: number,
  /** Where the rows of its colour end */
  end: number,
): CSSProperties => {
  const long = px(row * 2 + 1);
  if (side === 'top' || side === 'bottom')
    return {
      [align === 'end' ? 'right' : 'left']: px(offset - row),
      [side]: px(from),
      width: long,
      height: px(depth),
    };
  return {
    // A bubble is as high as its words, which whoever aims the tail can't know
    [align === 'end' ? 'bottom' : 'top']:
      `calc(min(${px(offset)}, 100% - ${px(FAR_CORNER)}) - ${px(row)})`,
    [side]: px(from),
    // On under the wider rows: end to end, two could round apart and show the
    // ground. Above and below, this would move the tail by a screen pixel
    width: px(end - from),
    height: long,
  };
};

export interface SpeechBubbleProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The edge the tail sits on: `top` points up to a speaker above, `bottom`
   * down to one below, `left` and `right` to one beside the bubble
   * @default 'top'
   */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /**
   * The corner the tail is measured from: `end` is the right edge, `start`
   * the left. With the tail on the `left` or `right`, `end` is the bottom
   * edge and `start` the top
   * @default 'end'
   */
  align?: 'start' | 'end';
  /**
   * How far the tail's centre sits from that edge, in stage pixels. On the
   * `left` and `right` it stops before the far corner of a bubble too short
   * for it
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
}: SpeechBubbleProps) => (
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
        style={tailRow(side, align, offset, row, row - 5, 1, 1)}
      />
    ))}
    {TAIL.slice(0, 4).map(row => (
      <span
        key={`paper-${row}`}
        aria-hidden
        className={speechBubble.tailPaper()}
        style={tailRow(side, align, offset, row, row - 3, row === 3 ? 2 : 1, 2)}
      />
    ))}
    {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <p> can't hold a row of buttons: the browser ends it before them */}
    <div role="paragraph" className={speechBubble.text()}>
      <PartsContext value={PARTS}>{children}</PartsContext>
    </div>
  </div>
);
