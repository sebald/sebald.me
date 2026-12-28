import { useLayoutEffect, useRef } from 'react';

import type { Sprite } from '../assets/art';
import { loadImage } from '../assets/load';
import { MIN_DENSITY } from '../assets/manifest';
import { INK } from './marks';
import { artPx } from './sprite';

/** In art pixels: a stage pixel of colour, then one art pixel of ink */
const COLOUR = MIN_DENSITY;
const WIDTH = COLOUR + 1;

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
};

/**
 * A line around a figure's own shape, over the box it is drawn in. On a
 * canvas and not as a chain of `drop-shadow`s: each shadow draws the ones
 * before it twice, so the line took the graphics process up to 100 ms
 * whenever something beside the figure changed, and it was rounded to the
 * screen's pixels once per shadow, so it came out thicker on one side
 */
export const FigureLine = ({
  sprite: { image, box },
  colour,
}: {
  sprite: Sprite;
  colour: string;
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const width = box.width + 2 * WIDTH;
  const height = box.height + 2 * WIDTH;
  // Before the browser shows it: a picture already loaded is there in the
  // same task
  useLayoutEffect(() => {
    let live = true;
    const paint = (art: HTMLImageElement) => {
      const canvas = ref.current;
      const g = canvas?.getContext('2d');
      if (!live || !canvas || !g) return;
      const stamp = (on: CanvasRenderingContext2D, x: number, y: number) =>
        on.drawImage(
          art,
          box.x,
          box.y,
          box.width,
          box.height,
          WIDTH + x,
          WIDTH + y,
          box.width,
          box.height,
        );
      const grown = (by: number, fill: string) => {
        const shape = canvasOf(width, height);
        for (let x = -by; x <= by; x++)
          for (let y = -by; y <= by; y++) stamp(shape, x, y);
        shape.globalCompositeOperation = 'source-in';
        shape.fillStyle = fill;
        shape.fillRect(0, 0, width, height);
        return shape.canvas;
      };
      g.clearRect(0, 0, width, height);
      g.drawImage(grown(WIDTH, INK), 0, 0);
      g.drawImage(grown(COLOUR, getComputedStyle(canvas).color), 0, 0);
      // The figure once more, or the floor shows through between the two
      // where a pixel of art is not a whole number of the screen's
      stamp(g, 0, 0);
    };
    loadImage(image.src)
      .then(paint)
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [image.src, box.x, box.y, box.width, box.height, width, height, colour]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      data-line
      width={width}
      height={height}
      className="absolute max-w-none"
      style={{
        color: colour,
        left: artPx(-WIDTH / MIN_DENSITY),
        top: artPx(-WIDTH / MIN_DENSITY),
        width: artPx(width / MIN_DENSITY),
        height: artPx(height / MIN_DENSITY),
        imageRendering: 'pixelated',
      }}
    />
  );
};
