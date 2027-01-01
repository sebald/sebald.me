'use client';

import { usePixels, useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import tallLayers from '../assets/title/tall-layers.png';
import tall from '../assets/title/tall.png';
import wideLayers from '../assets/title/wide-layers.png';
import wide from '../assets/title/wide.png';
import {
  TITLE_PICTURES,
  type TitleScene,
  type TitleShape,
  createTitleScene,
} from '../lib/title-scene';
import { loadImage } from './load-image';
import { px } from './stage';
import { cn } from './styles.utils';
import { runTicks } from './ticks';
import { useShape } from './window-shape';

/** Where a layer is cut from its sheet, and where it goes on the picture */
interface Layer {
  from: readonly [x: number, y: number];
  size: readonly [width: number, height: number];
  to: readonly [x: number, y: number];
}

interface Layers {
  /** The sky and the roofs' edges, in the colour lightning turns them */
  sky: Layer;
  bolt: Layer;
  /** The boss's window as lightning shows it: at rest it is on the picture */
  window: Layer;
  lampOut?: Layer;
  redOut?: Layer;
}

const ART = {
  wide: {
    picture: wide,
    sheet: wideLayers,
    layers: {
      sky: { from: [0, 0], size: [480, 226], to: [0, 0] },
      window: { from: [300, 226], size: [108, 25], to: [186, 129] },
      bolt: { from: [21, 226], size: [35, 191], to: [423, 0] },
      lampOut: { from: [57, 226], size: [175, 188], to: [0, 133] },
      redOut: { from: [233, 226], size: [25, 21], to: [409, 137] },
    },
    under: '#0a1220',
  },
  // Neither the lamp's light nor the antenna is on it
  tall: {
    picture: tall,
    sheet: tallLayers,
    layers: {
      sky: { from: [0, 0], size: [320, 357], to: [0, 0] },
      window: { from: [200, 357], size: [108, 25], to: [106, 175] },
      bolt: { from: [21, 357], size: [39, 237], to: [275, 0] },
    },
    // The picture's own last rows: a taller phone's stage goes on in them
    under: '#121926',
  },
} as const satisfies Record<
  TitleShape,
  { picture: unknown; sheet: unknown; layers: Layers; under: string }
>;

/** How far the sky goes towards its lit colour in the brightest tick */
const LIT = 0.5;

const RAIN = { far: '#23384f', near: '#4a6480', ring: '#5d7894' } as const;

type Painter = (
  ctx: CanvasRenderingContext2D,
  scene: TitleScene,
  shift: number,
) => void;

const createPainter = (
  shape: TitleShape,
  picture: HTMLImageElement,
  sheet: HTMLImageElement,
): Painter => {
  const { width, height } = TITLE_PICTURES[shape];
  const layers: Layers = ART[shape].layers;
  return (ctx, scene, shift) => {
    const { rain, rings, seen, flash, bolt, lampOut, redOut } = scene.look();
    const lay = (layer: Layer | undefined) => {
      if (!layer) return;
      const [w, h] = layer.size;
      const [x, y] = layer.to;
      ctx.drawImage(sheet, ...layer.from, w, h, x, y, w, h);
    };
    ctx.setTransform(1, 0, 0, 1, 0, shift);
    ctx.drawImage(picture, 0, 0);
    if (flash) {
      ctx.globalAlpha = flash * LIT;
      lay(layers.sky);
      ctx.globalAlpha = 1;
    }
    if (seen) {
      ctx.globalAlpha = seen;
      lay(layers.window);
      ctx.globalAlpha = 1;
    }
    if (bolt) lay(layers.bolt);
    if (redOut) lay(layers.redOut);
    if (lampOut) lay(layers.lampOut);
    if (shift > 0) {
      // The sky over the picture is its own, mirrored: clouds have no way up.
      // Drawn directly from the sources so 1x direct-paint never self-blits
      // the on-screen GPU canvas (`tallShift` stays above `layers.window`)
      ctx.setTransform(1, 0, 0, -1, 0, shift);
      ctx.drawImage(picture, 0, 0, width, shift, 0, 0, width, shift);
      if (flash && layers.sky) {
        ctx.globalAlpha = flash * LIT;
        const [fx, fy] = layers.sky.from;
        ctx.drawImage(sheet, fx, fy, width, shift, 0, 0, width, shift);
        ctx.globalAlpha = 1;
      }
      if (bolt && layers.bolt) {
        const [fx, fy] = layers.bolt.from;
        const [bw] = layers.bolt.size;
        const [tx] = layers.bolt.to;
        ctx.drawImage(sheet, fx, fy, bw, shift, tx, 0, bw, shift);
      }
      ctx.setTransform(1, 0, 0, 1, 0, shift);
    }
    for (const far of [true, false]) {
      ctx.fillStyle = far ? RAIN.far : RAIN.near;
      for (let d = 0; d < rain.length; d++) {
        const drop = rain[d]!;
        if (drop.far !== far) continue;
        const baseX = Math.floor(drop.x);
        const baseY = Math.floor(drop.y) - drop.length;
        const limit = Math.min(drop.lands, height);
        for (let i = 0; i < drop.length; i += 2) {
          const y = baseY + i;
          if (y >= limit) break;
          const h = i + 1 < drop.length && y + 1 < limit ? 2 : 1;
          ctx.fillRect(baseX - (i >> 1), y, 1, h);
        }
      }
    }
    ctx.fillStyle = RAIN.ring;
    for (const { x, y, age } of rings) {
      const out = 1 + (age >> 2);
      if (x - out >= 0) ctx.fillRect(x - out, y, 1, 1);
      if (x + out < width) ctx.fillRect(x + out, y, 1, 1);
      if (out === 1) ctx.fillRect(x, y - 1, 1, 1);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };
};

interface TitleArtProps {
  shape: TitleShape;
  /**
   * Rows the picture stands lower, its sky going on above it
   * @default 0
   */
  shift?: number;
  /**
   * Lightning strikes when this turns true. It ends by itself: the menu is
   * open before its light has shown who stands in the window
   */
  struck: boolean;
}

/** The main screen's picture, on one canvas: the office at night, in the rain */
export const TitleArt = ({ shape, shift = 0, struck }: TitleArtProps) => {
  const still = useReducedMotion();
  const { scale, backing, crisp } = usePixels();
  const canvasScale = crisp && Number.isInteger(scale * 4) ? 1 : backing;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [painter, setPainter] = useState<Painter | null>(null);
  const [scene] = useState(() => createTitleScene(shape, shift));
  const onWindow = useShape()?.picture;
  const { width } = TITLE_PICTURES[shape];
  const height = TITLE_PICTURES[shape].height + shift;

  useEffect(() => {
    let live = true;
    const { picture, sheet } = ART[shape];
    Promise.all([loadImage(picture.src), loadImage(sheet.src)])
      .then(
        ([night, layers]) =>
          live && setPainter(() => createPainter(shape, night, layers)),
      )
      // Without its picture the title is dark, and its menu works
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [shape]);

  useLayoutEffect(() => {
    if (still) scene.calm();
    else if (struck) scene.strike();
  }, [scene, struck, still]);

  useLayoutEffect(() => {
    const shown = canvasRef.current?.getContext('2d');
    if (!painter || !shown) return;
    let draw: () => void;
    if (canvasScale === 1) {
      shown.imageSmoothingEnabled = false;
      draw = () => painter(shown, scene, shift);
    } else {
      const native = document.createElement('canvas');
      native.width = width;
      native.height = height;
      const ctx = native.getContext('2d');
      if (!ctx) return;
      draw = () => {
        painter(ctx, scene, shift);
        shown.imageSmoothingEnabled = false;
        shown.drawImage(
          native,
          0,
          0,
          width * canvasScale,
          height * canvasScale,
        );
      };
    }
    draw();
    return still ? undefined : runTicks(60, scene.step, draw);
  }, [painter, scene, shift, width, height, canvasScale, still]);

  return (
    <div
      aria-hidden
      className="absolute inset-0 overflow-hidden"
      style={{
        background: ART[shape].under,
        ...(onWindow && {
          inset: 'auto',
          left: px(onWindow.left),
          top: px(onWindow.top),
          width: px(onWindow.width),
          height: px(onWindow.height),
        }),
      }}
    >
      <canvas
        ref={canvasRef}
        width={width * canvasScale}
        height={height * canvasScale}
        className={cn(
          'pointer-events-none absolute top-0 left-0 w-full',
          crisp && '[image-rendering:pixelated]',
        )}
        style={{
          height: px(height),
        }}
      />
    </div>
  );
};
