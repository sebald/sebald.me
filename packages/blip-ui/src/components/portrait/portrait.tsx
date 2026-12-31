'use client';

import { Avatar } from '@base-ui/react/avatar';
import { type ComponentProps, type ReactNode, use } from 'react';

import { FaceLookContext } from '../faces/face-look';
import { NameContext, useLongest } from '../faces/names';
import { portrait } from './portrait.styles';

export interface PortraitProps extends Omit<
  ComponentProps<'span'>,
  'tabIndex' | 'onClick' | 'role'
> {
  /**
   * How large the art is, in stage pixels square: 16, 20, 24, 48 or 72 (48 holds a 24-pixel face doubled). The frame lies round it
   * @default 'medium'
   */
  size?: 'small' | 'compact' | 'medium' | 'large' | 'huge';
  /**
   * Whose side the character is on, as a `Line`'s: the frame in the player's
   * colour or the other's. For the eye: the name beside it says who it is
   */
  variant?: 'primary' | 'secondary';
  /**
   * What the character is doing: `speaking` has a thicker, brighter frame,
   * `fallen` a checkerboard over the art. Both are for the eye: say the
   * state in words beside the portrait
   */
  state?: 'speaking' | 'fallen';
  /**
   * It is the one picked of several: the frame is yellow, and where a
   * stage pixel is thinner than 2 CSS pixels, as on a phone, twice as thick,
   * outwards, over what is right beside it. For the eye: the control it stands
   * in says it to a screen reader (`aria-pressed`). In a `Face` that one
   * says it
   * @default false
   */
  chosen?: boolean;
  /**
   * The frame of a `chosen` one blinks between two yellows, for a screen
   * that is about this choice alone. It stays lit under reduced motion
   * @default false
   */
  blink?: boolean;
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
  variant,
  state,
  chosen = false,
  blink = false,
  className,
  children,
  ...props
}: PortraitProps) => {
  const face = use(FaceLookContext);
  const picked = face?.chosen || chosen;
  return (
    <Avatar.Root
      data-slot="portrait"
      data-state={state}
      data-chosen={Boolean(picked) || undefined}
      className={portrait.root({
        size,
        variant,
        state,
        chosen: picked,
        blink: face?.blink || blink,
        press: face ? (face.disabled ? 'off' : 'on') : undefined,
        dimmed: face?.dimmed && !face.disabled,
        className,
      })}
      {...(props['aria-label'] || props['aria-labelledby']
        ? { role: 'img' }
        : { 'aria-hidden': true })}
      {...props}
    >
      {children}
    </Avatar.Root>
  );
};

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

export interface NamedPortraitProps {
  /**
   * A `Portrait`, its `Nameplate`, and what that says once more in words for a
   * screen reader (`sr-only`), as the plate is hidden
   */
  children: ReactNode;
  className?: string;
}

/**
 * A portrait to look at with its name on its lower edge, as on a `Face`.
 * Nothing to press, and no role of its own: in a list it goes in the item
 */
export const NamedPortrait = ({ className, children }: NamedPortraitProps) => (
  <div data-slot="named-portrait" className={portrait.named({ className })}>
    {children}
  </div>
);

export interface PortraitListProps {
  /** Who they are, for assistive technology ("Suspects") */
  'aria-label': string;
  /** An `li` for each, with its `NamedPortrait` */
  children: ReactNode;
  className?: string;
}

/** Portraits with their names, side by side in a list; all plates have one letter size */
export const PortraitList = ({
  className,
  children,
  ...props
}: PortraitListProps) => {
  const { report, style } = useLongest();
  return (
    <ul
      // Safari takes a list without its marks for a group
      // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- in Safari it isn't
      role="list"
      data-slot="portrait-list"
      className={portrait.list({ className })}
      style={style}
      {...props}
    >
      <NameContext value={report}>{children}</NameContext>
    </ul>
  );
};
