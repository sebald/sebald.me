'use client';

import { Avatar } from '@base-ui/react/avatar';
import type { ComponentProps } from 'react';

import { portrait } from './portrait.styles';

export interface PortraitProps extends Omit<
  ComponentProps<'span'>,
  'tabIndex' | 'onClick' | 'role'
> {
  /**
   * How much room it takes: the art is 16, 24 or 48 stage pixels square (48 holds a 24-pixel face doubled)
   * @default 'medium'
   */
  size?: 'small' | 'medium' | 'large';
  /**
   * What the character is doing: `speaking` has a thicker, brighter frame,
   * `fallen` a checkerboard over the art. Both are for the eye: say the
   * state in words beside the portrait
   */
  state?: 'speaking' | 'fallen';
}

/**
 * A framed face on the stage's pixel grid, for a conversation or the party.
 * The game's art is its child: an `svg` or `canvas`, or a picture file as
 * `PortraitImage` with a `PortraitFallback` for the initials. With an
 * `aria-label` or `aria-labelledby` it is an image; with neither it is
 * decorative and hidden, and the name and state are in the text beside it.
 * It is art and takes no focus.
 */
export const Portrait = ({
  size,
  state,
  className,
  children,
  ...props
}: PortraitProps) => (
  <Avatar.Root
    data-slot="portrait"
    data-state={state}
    className={portrait.root({ size, state, className })}
    {...(props['aria-label'] || props['aria-labelledby']
      ? { role: 'img' }
      : { 'aria-hidden': true })}
    {...props}
  >
    {children}
  </Avatar.Root>
);

export interface PortraitImageProps extends Omit<
  ComponentProps<typeof Avatar.Image>,
  'alt'
> {
  /** The picture's address; until it has loaded, or when it fails, the `PortraitFallback` shows */
  src: string;
}

/** The art as a picture file, drawn with hard edges; the portrait carries the name, so it has no `alt` */
export const PortraitImage = ({ className, ...props }: PortraitImageProps) => (
  <Avatar.Image
    alt=""
    decoding="async"
    data-slot="portrait-image"
    className={portrait.image({ className })}
    {...props}
  />
);

export type PortraitFallbackProps = ComponentProps<typeof Avatar.Fallback>;

/** Shown while the picture loads or when there is none: the character's initials, as `SB` */
export const PortraitFallback = ({
  className,
  ...props
}: PortraitFallbackProps) => (
  <Avatar.Fallback
    data-slot="portrait-fallback"
    className={portrait.fallback({ className })}
    {...props}
  />
);
