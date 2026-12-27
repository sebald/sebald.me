'use client';

import { useReducedMotion } from '@sebald/blip-ui';
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { artFor, type Sprite } from '../assets/art';
import { loadImage } from '../assets/load';
import { GHOST, type GhostPose } from '../assets/manifest';
import {
  dissolved,
  dotFor,
  GONE,
  type Level,
  type Shown,
  WHOLE,
} from './ghost-dissolve';
import { artPx, spriteBackground } from './sprite';

const read = new Map<GhostPose, ImageData>();

const pixelsOf = async (pose: GhostPose, { image, box }: Sprite) => {
  const known = read.get(pose);
  if (known) return known;
  const from = await loadImage(image.src);
  const canvas = document.createElement('canvas');
  canvas.width = box.width;
  canvas.height = box.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('No 2d context');
  ctx.drawImage(from, -box.x, -box.y);
  const pixels = ctx.getImageData(0, 0, box.width, box.height);
  read.set(pose, pixels);
  return pixels;
};

/** Reads the poses ahead of time, or the first of its pictures would be missing */
export const preloadGhost = (poses: readonly GhostPose[]) => {
  for (const pose of poses) {
    const sprite = artFor(`ghost/${pose}`);
    if (sprite) pixelsOf(pose, sprite).catch(() => {});
  }
};

/** The level `steps` have come to, `delay` ms after it mounts; the last at once with reduced motion */
export const useLevel = (steps: readonly Shown[], delay = 0): Level => {
  const reduced = useReducedMotion();
  const [played] = useState({ steps, delay });
  const [level, setLevel] = useState<Level>(() =>
    delay === 0 && steps[0]?.at === 0 ? steps[0].level : GONE,
  );
  useEffect(() => {
    if (reduced) return;
    const timers = played.steps.map(({ level, at }) =>
      setTimeout(() => setLevel(level), played.delay + at),
    );
    return () => timers.forEach(clearTimeout);
  }, [played, reduced]);
  return reduced ? (played.steps.at(-1)?.level ?? GONE) : level;
};

/** As much of the ghost as `level` says, over the whole box it is put in */
export const GhostPicture = ({
  pose,
  level,
  width = GHOST.width,
}: {
  pose: GhostPose;
  level: Level;
  /** How wide it is drawn, in stage pixels of the art */
  width?: number;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sprite = artFor(`ghost/${pose}`);
  const parts = level !== GONE && level !== WHOLE;
  useLayoutEffect(() => {
    const element = canvas.current;
    if (!parts || !element || !sprite) return;
    const draw = (pixels: ImageData) => {
      const pixel =
        (element.getBoundingClientRect().width / pixels.width) *
        window.devicePixelRatio;
      const left = dissolved(
        pixels.data,
        pixels.width,
        level,
        dotFor(pixel || 1),
      );
      element
        .getContext('2d')
        ?.putImageData(new ImageData(left, pixels.width), 0, 0);
    };
    const known = read.get(pose);
    if (known) {
      draw(known);
      return;
    }
    let gone = false;
    pixelsOf(pose, sprite).then(
      pixels => !gone && draw(pixels),
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [parts, level, pose, sprite]);
  if (!sprite) return null;
  const { imageRendering, ...background } = spriteBackground(sprite, width);
  const style: CSSProperties = { imageRendering };
  return (
    <span data-level={level} className="block size-full">
      {parts ? (
        <canvas
          ref={canvas}
          width={sprite.box.width}
          height={sprite.box.height}
          className="block size-full"
          style={style}
        />
      ) : (
        level === WHOLE && (
          <span
            className="block"
            style={{
              ...style,
              ...background,
              width: artPx(width),
              height: artPx((width * GHOST.height) / GHOST.width),
            }}
          />
        )
      )}
    </span>
  );
};
