'use client';

import { Avatar } from '@base-ui/react/avatar';
import type { ComponentProps } from 'react';

import { portrait } from './portrait.styles';

export interface PortraitProps extends Omit<
  ComponentProps<'span'>,
  'tabIndex' | 'onClick' | 'role'
> {
  /**
   * How much room it takes: the art is 16, 24 or 40 stage pixels square
   * @default 'medium'
   */
  size?: 'small' | 'medium' | 'large';
  /**
   * Whose face, as a `Line`'s mark says whose line: `primary` is the side the
   * screen is about (the player), a gold mark; `secondary` the other side, an
   * ember one. Without it no mark is drawn: a portrait beside a `Line` has the
   * line's mark already
   */
  variant?: 'primary' | 'secondary';
  /**
   * What the character is doing: `speaking` has a thicker, brighter frame,
   * `fallen` a checkerboard over the art. Neither is colour alone, and
   * either is added to the portrait's name for a screen reader
   */
  state?: 'speaking' | 'fallen';
}

/**
 * A framed face on the stage's pixel grid, for a conversation or the party.
 * The game's art is its child (an `img`, an `svg`, a `canvas`, or
 * `PortraitImage` with a `PortraitFallback` for the initials). Named by
 * `aria-label` it is an image (the state is added to the name); without
 * one it is decorative and hidden, so the name and the state must be in
 * text beside it. It is art and takes no focus; a `Line`, a `SpeechBubble` or a
 * readout window holds it.
 */
export const Portrait = ({
  size,
  variant,
  state,
  className,
  children,
  'aria-label': name,
  ...props
}: PortraitProps) => (
  <Avatar.Root
    data-slot="portrait"
    data-state={state}
    className={portrait.root({ size, className })}
    {...props}
    {...(name
      ? { role: 'img', 'aria-label': state ? `${name}, ${state}` : name }
      : props['aria-labelledby']
        ? { role: 'img' }
        : { 'aria-hidden': true })}
  >
    {children}
    <span aria-hidden className={portrait.frame({ state })} />
    {variant && <span aria-hidden className={portrait.mark({ variant })} />}
  </Avatar.Root>
);

export interface PortraitImageProps extends Omit<
  ComponentProps<typeof Avatar.Image>,
  'alt'
> {
  /** The picture's address; until it has loaded, or when it fails, the `PortraitFallback` shows */
  src: string;
}

/** The art as a picture file: drawn with hard edges, and not announced (the portrait carries the name) */
export const PortraitImage = ({ className, ...props }: PortraitImageProps) => (
  <Avatar.Image
    alt=""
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
