'use client';

import type { CSSProperties, PropsWithChildren } from 'react';

import { px } from '../../foundations/pixel';
import { usePixels } from '../../providers/pixels';
import { BitmapText } from '../bitmap-text/bitmap-text';
import { bitmapTextSize } from '../bitmap-text/bitmap-text.layout';
import { text as styles } from './text.styles';

interface BaseProps extends PropsWithChildren {
  className?: string;
  style?: CSSProperties;
}

export interface HeadingProps extends BaseProps {
  /** The heading level; the stage's own title is the page's h1 */
  level?: 2 | 3;
}

/** A heading: a screen's title in a window, a pool's name, a chosen name */
export const Heading = ({
  level = 2,
  className,
  style,
  children,
}: HeadingProps) => {
  const Tag = `h${level}` as const;
  return (
    <Tag
      data-slot="heading"
      className={styles.heading({ className })}
      style={style}
    >
      {children}
    </Tag>
  );
};

/** Where a screen's title sits: its top, in stage pixels */
const TITLE_TOP = 8;

/** Whether a title fits across a stage in `medium` letters, three stage pixels a letter pixel */
const fitsMedium = (title: string, columns: number) =>
  bitmapTextSize(title, 3).width <= columns;

export interface ScreenTitleProps {
  /** The title: letters, digits and marks from `BITMAP_GLYPHS`, in capitals */
  children: string;
  /** A hint under it saying what the screen is for */
  blurb?: string;
  className?: string;
}

/**
 * A menu screen's title, centred along the stage's top in the bitmap
 * letters (`BitmapText`), in the primary colour, with an optional line
 * under it; on the tall stage, whose stage pixel is small, the letters
 * are `medium`, or `default` when the title is too long for that. The
 * heading itself is there for assistive technology;
 * the letters are drawn over it.
 */
export const ScreenTitle = ({
  blurb,
  className,
  children,
}: ScreenTitleProps) => {
  const { tall, columns } = usePixels();
  return (
    <header
      data-slot="screen-title"
      className={styles.title({ className })}
      style={{ top: px(TITLE_TOP) }}
    >
      <h2 className={styles.titleText()}>{children}</h2>
      <BitmapText
        size={tall && fitsMedium(children, columns) ? 'medium' : 'default'}
      >
        {children}
      </BitmapText>
      {/* The letters run to the stage's sides; the line under them keeps
          the edge's inset, in a `Screen` or straight on the stage */}
      {blurb && (
        <Text size="small" className="px-edge">
          {blurb}
        </Text>
      )}
    </header>
  );
};

export interface TextProps extends BaseProps {
  /** For something to point at (`aria-describedby`), as `Empty` does for its lines */
  id?: string;
  /**
   * What the line is for: `hint`, a quieter paragraph (a prompt over the
   * options, a blurb, a hint); `call`, the call to act right now, inline,
   * bold, in the primary colour and blinking at the arcade rhythm (half a
   * second on, half off, no fade; steady under reduced motion; how low it
   * goes is `--blink-low`, 0.6 by default)
   * @default 'hint'
   */
  variant?: 'hint' | 'call';
  /**
   * How much it says: `default`, the line itself; `small`, a line under
   * something it belongs to, saying less (a blurb under a title, a
   * field's description, a count under a meter), at 0.85em
   * @default 'default'
   */
  size?: 'default' | 'small';
}

/** A line of text by what it is for: a hint, or the call to act */
export const Text = ({
  id,
  variant = 'hint',
  size = 'default',
  className,
  style,
  children,
}: TextProps) => {
  const Tag = variant === 'call' ? 'span' : 'p';
  return (
    <Tag
      id={id}
      data-slot="text"
      className={styles.text({ variant, size, className })}
      style={style}
    >
      {children}
    </Tag>
  );
};
