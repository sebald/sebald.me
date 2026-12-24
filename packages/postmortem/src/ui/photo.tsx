'use client';

import { usePixels } from '@sebald/blip-ui';
import type { ReactNode } from 'react';

import { artPixel } from './art-pixel';
import { artPx, artUnit, px, useDevicePixelRatio } from './sprite';
import { cn } from './styles.utils';

/**
 * In stage pixels. `large` leaves the picture room for the tallest of the
 * cast; `small` is for a phone too low for it, just wide enough there for
 * "Root cause:" in the kit's small text
 */
export const PHOTO = {
  large: { width: 118, picture: 106 },
  small: { width: 80, picture: 73 },
} as const;

/** The paper beside the picture, in art pixels */
const EDGE = 5;
/** The rows the tape stands out over the paper */
const OVER = 3;
const TAPE = { width: 26, height: 8 };

/** Torn off a roll: every other pixel of its ends is missing */
const TORN = `polygon(${[
  ...Array.from({ length: TAPE.height }, (_, row) => [row, row + 1]).flatMap(
    ([from, to]) => [from!, to!].map(y => `${artPx(from! % 2)} ${artPx(y)}`),
  ),
  ...Array.from({ length: TAPE.height }, (_, row) => [
    TAPE.height - row,
    TAPE.height - row - 1,
  ]).flatMap(([from, to]) =>
    [from!, to!].map(y => `calc(100% - ${artPx(to! % 2)}) ${artPx(y)}`),
  ),
].join()})`;

interface PhotoProps {
  size: keyof typeof PHOTO;
  /** The picture, as wide as its room and `PHOTO`'s `picture` high, then `PhotoStrip` */
  children: ReactNode;
  className?: string;
}

/**
 * A photo on paper, taped to what is behind it. It hangs straight: turned
 * pixels no longer sit on the grid. Drawn in code, as its width follows the
 * stage and its foot the text, while its lines stay one art pixel
 */
export const Photo = ({ size, children, className }: PhotoProps) => {
  const { scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const art = artPixel({ space: 1, art: 1, scale, dpr, density: 1 });
  const line = (x: number, y: number, colour: string) =>
    `inset ${artPx(x)} ${artPx(y)} ${colour}`;
  return (
    <div
      data-slot="photo"
      data-size={size}
      className={cn(
        'group/photo relative flex shrink-0 flex-col self-start bg-[#f3eee0] text-[#232030] [&>:first-child]:shadow-[0_0_0_var(--art)_#5c5460]',
        className,
      )}
      style={{
        ...artUnit(`${art}px`),
        width: px(PHOTO[size].width),
        marginTop: artPx(OVER),
        padding: artPx(EDGE),
        paddingBottom: 0,
        boxShadow: [
          line(0, -1, '#a89c8e'),
          line(-1, -2, '#d6cdbc'),
          line(1, 1, '#fcf9f0'),
        ].join(),
      }}
    >
      {children}
      <span
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 bg-[#e4c880]"
        style={{
          top: artPx(-OVER),
          width: artPx(TAPE.width),
          height: artPx(TAPE.height),
          boxShadow: line(0, -1, '#ceb068'),
          clipPath: TORN,
        }}
      />
    </div>
  );
};

/** The paper under the picture: one line on a wide stage, room for two on a tall one */
export const PhotoStrip = ({ children }: { children?: ReactNode }) => (
  <div
    data-slot="photo-strip"
    className="-mx-[calc(var(--art)*4)] flex min-h-[calc(var(--px)*20)] flex-col items-center justify-center py-[calc(var(--art)*3)] text-center text-[1em] leading-[1.2] group-data-[size=small]/photo:text-[0.75em] tall:min-h-[calc(var(--px)*30)] tall:text-[0.85em]"
  >
    {children}
  </div>
);
