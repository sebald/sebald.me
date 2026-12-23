import { usePixels } from '@sebald/blip-ui';
import type { CSSProperties, ReactNode } from 'react';

import { artFor } from '../assets/art';
import { POSE_CELL, REVEAL, SCENE } from '../assets/manifest';
import { isPerson } from '../lib/cast';
import type { CastMember, Incident } from '../lib/incident';
import { artPixel } from './art-pixel';
import {
  artPx,
  artUnit,
  spriteBackground,
  useDevicePixelRatio,
} from './sprite';
import { cn } from './styles.utils';

/** Where the culprit's feet stand in the scene, in art pixels from its bottom */
const GROUND = 38;

/** Floor under their feet, in art pixels */
const MARGIN = 6;

interface RevealProps {
  scene: Incident['revealScene'];
  culprit: CastMember;
  pose: keyof typeof POSE_CELL;
  /** The picture's height, in stage pixels */
  height: number;
  /**
   * Stage pixels per art pixel at most: whole device pixels may allow fewer
   * @default 1
   */
  zoom?: number;
  /** Laid over the picture, placed by itself */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * The culprit in the incident's scene. As much of the room shows as the
 * picture is wide; whoever is taller than the picture is cut off at the
 * legs, never at the head
 */
export const Reveal = ({
  scene,
  culprit,
  pose,
  height,
  zoom = 1,
  children,
  className,
  style,
}: RevealProps) => {
  const { scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const room = artFor(`scene/${scene}`);
  const sheet = isPerson(culprit.character)
    ? artFor(`reveal/${culprit.character}`)
    : undefined;
  if (!room || !sheet) return null;
  const art = artPixel({ space: zoom, art: 1, scale, dpr, density: 1 });
  const rows = Math.round((height * scale) / art);
  const floor = Math.min(MARGIN, rows - REVEAL.height + 12);
  const cell = sheet.meta.cell;
  const { backgroundPosition: _, ...picture } = spriteBackground(
    room,
    SCENE.width,
  );
  return (
    <div
      data-slot="reveal"
      className={cn('relative overflow-hidden', className)}
      style={{
        ...style,
        ...artUnit(`${art}px`),
        ...picture,
        height: artPx(rows),
        backgroundPosition: `center bottom ${artPx(floor - GROUND)}`,
        imageRendering: 'pixelated',
      }}
    >
      <span
        aria-hidden
        className="absolute bg-[rgb(52_40_96/0.26)] [clip-path:polygon(10%_0,90%_0,90%_25%,100%_25%,100%_75%,90%_75%,90%_100%,10%_100%,10%_75%,0_75%,0_25%,10%_25%)]"
        style={{
          left: `calc(50% - ${artPx(20)})`,
          bottom: artPx(floor - 2),
          width: artPx(40),
          height: artPx(4),
        }}
      />
      <span
        aria-hidden
        className="absolute"
        style={{
          left: `calc(50% - ${artPx(REVEAL.width / 2)})`,
          bottom: artPx(floor),
          width: artPx(REVEAL.width),
          height: artPx(REVEAL.height),
          ...spriteBackground(
            {
              image: sheet.image,
              box: { x: POSE_CELL[pose] * cell.width, y: 0, ...cell },
            },
            REVEAL.width,
          ),
          imageRendering: 'pixelated',
        }}
      />
      {children}
    </div>
  );
};
