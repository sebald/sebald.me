'use client';

import { Text, usePixels } from '@sebald/blip-ui';
import { useRef } from 'react';

import { artFor } from '../assets/art';
import { LOGO, MIN_DENSITY } from '../assets/manifest';
import { logoPixel } from './art-pixel';
import {
  artPx,
  artUnit,
  spriteBackground,
  useDevicePixelRatio,
  useOnDevicePixels,
} from './sprite';

/** How wide the logo should be, in stage pixels: its own size, and most of the tall stage */
const TARGET = { wide: LOGO.width, tall: 270 };

/** Free on either side of it, in stage pixels */
const MARGIN = 8;

interface LogoProps {
  /** The game's name, for assistive technology: the letters are a picture */
  children: string;
  /** The line under it */
  blurb: string;
}

/** The game's logo as its title screen's title, where `Screen` places a `ScreenTitle` */
export const Logo = ({ children, blurb }: LogoProps) => {
  const { scale, tall, columns } = usePixels();
  const dpr = useDevicePixelRatio();
  const picture = useRef<HTMLSpanElement>(null);
  useOnDevicePixels(picture);
  const unit = logoPixel({
    art: LOGO.width * MIN_DENSITY,
    target: tall ? TARGET.tall : TARGET.wide,
    room: columns - 2 * MARGIN,
    scale,
    dpr,
  });
  return (
    <header
      data-slot="screen-title"
      className="grid justify-items-center gap-related text-center"
      style={artUnit(`${unit * MIN_DENSITY}px`)}
    >
      <h2 className="sr-only">{children}</h2>
      <span
        ref={picture}
        aria-hidden
        className="block"
        style={{
          width: artPx(LOGO.width),
          height: artPx(LOGO.height),
          ...spriteBackground(artFor('logo')!, LOGO.width),
        }}
      />
      <Text size="small" className="px-edge">
        {blurb}
      </Text>
    </header>
  );
};
