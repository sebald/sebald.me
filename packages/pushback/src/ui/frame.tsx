'use client';

import { prefersReducedMotion, usePixels } from '@sebald/blip-ui';
import NextImage, { type StaticImageData } from 'next/image';
import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { ARENA } from '../lib/arena/cast';
import type { SceneId } from '../lib/characters';
import { FRAME_MS } from '../lib/sprites';
import { LAYOUT, SCENE, STAGE, roomBox } from '../lib/stage';
import { useArtPixels } from './art-pixels';
import { fadeMask } from './dither';
import { type FrameModel, drawFrame } from './draw';
import { SCENE_ASSETS, loopFor } from './scenes';
import { loadImage } from './sheets';
import { Stage } from './stage';
import { cn } from './styles.utils';

const sceneLoop = (scene: SceneId, crisp: boolean) => {
  const assets = SCENE_ASSETS[scene];
  const loop = loopFor(assets, crisp);
  return { assets, loop, key: `${scene}:${loop.src}` };
};

export const preloadRoom = (scene: SceneId, crisp: boolean) => {
  const still = prefersReducedMotion();
  const { assets, loop } = sceneLoop(scene, crisp);
  loadImage((still ? assets.poster : loop).src).catch(() => {});
};

interface RoomProps {
  scene: SceneId;
  view: { x: number; y: number };
}

// `pixelated` would round the art's pixels to uneven widths
/**
 * The room: a window of the scene loop at the stage's pixels, fading in
 * once it has loaded. On whole device pixels the 1x frames are blown up
 * with hard edges, which lands exactly on the art's pixels; otherwise the
 * 8x export is scaled down smoothly, so every art pixel keeps the same
 * width (`pixelated` would round them to uneven widths). The poster
 * replaces it under reduced motion. Position it inside a band-sized box
 * with `overflow-hidden`.
 */
export const Room = ({ scene, view }: RoomProps) => {
  const { crisp } = usePixels();
  const { assets, loop, key } = sceneLoop(scene, crisp);
  const [loaded, setLoaded] = useState<string | null>(null);
  return (
    <picture
      key={key}
      className={cn(
        // In from the ground once loaded, a fade that stays under
        // reduced motion
        'absolute transition-opacity duration-250 ease-bui-out',
        loaded === key ? 'opacity-100' : 'opacity-0',
      )}
      style={{
        left: `calc(var(--px) * ${-view.x})`,
        top: `calc(var(--px) * ${-view.y})`,
        width: `calc(var(--px) * ${SCENE.width})`,
        height: `calc(var(--px) * ${SCENE.height})`,
      }}
    >
      <source
        media="(prefers-reduced-motion: reduce)"
        srcSet={assets.poster.src}
      />
      <NextImage
        src={loop}
        alt=""
        width={SCENE.width}
        height={SCENE.height}
        // Animated and pre-scaled with hard edges: never resized by the
        // optimizer
        unoptimized
        loading="eager"
        onLoad={() => setLoaded(key)}
        className={cn(
          'absolute inset-0 h-full w-full',
          crisp && '[image-rendering:pixelated]',
        )}
      />
    </picture>
  );
};

/**
 * The arena's room, still, over the whole band: the ground its canvas is
 * laid on, there before the fighters are, and what the floor mirrors
 */
export const StillRoom = ({ image }: { image: StaticImageData }) => {
  const { crisp } = useArtPixels();
  return (
    <NextImage
      src={image}
      alt=""
      width={ARENA.width}
      height={ARENA.height}
      unoptimized
      loading="eager"
      className={cn(
        'absolute inset-0 h-full w-full',
        crisp && '[image-rendering:pixelated]',
      )}
    />
  );
};

interface ReflectionProps {
  scene: SceneId;
  view: { x: number; y: number };
  room?: StaticImageData;
  x?: number;
  rows?: number;
  className?: string;
  style?: CSSProperties;
}

export const Reflection = ({
  scene,
  view,
  room,
  x = 0,
  rows = 30,
  className,
  style,
}: ReflectionProps) => {
  const mask = fadeMask(rows);
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 top-0 overflow-hidden',
        className,
      )}
      style={{
        height: `calc(var(--px) * ${rows})`,
        maskImage: mask,
        maskSize: `calc(var(--px) * 4) calc(var(--px) * ${rows})`,
        maskRepeat: 'repeat-x',
        ...style,
      }}
    >
      <div className="absolute inset-0 -scale-y-100">
        {room ? (
          <div
            className="absolute inset-x-0 bottom-0"
            style={{ height: `calc(var(--px) * ${LAYOUT.band})` }}
          >
            <StillRoom image={room} />
          </div>
        ) : (
          <Room
            scene={scene}
            view={{ x: view.x + x, y: view.y + LAYOUT.band - rows }}
          />
        )}
      </div>
    </div>
  );
};

interface FrameProps extends PropsWithChildren {
  model: FrameModel;
  band?: ReactNode;
  onStep?: (elapsedMs: number) => void;
  paused?: boolean;
  label: string;
  lift?: number;
  className?: string;
}

export const Frame = ({ label, lift, className, ...body }: FrameProps) => (
  <Stage label={label} crop="fit" lift={lift} className={className}>
    <FrameBody {...body} />
  </Stage>
);

type FrameBodyProps = Omit<FrameProps, 'label' | 'lift' | 'className'>;

const FrameBody = ({
  model,
  band,
  onStep,
  paused = false,
  children,
}: FrameBodyProps) => {
  const { backing } = usePixels();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(onStep);
  const backingRef = useRef(backing);
  useLayoutEffect(() => {
    stepRef.current = onStep;
    backingRef.current = backing;
  });

  useEffect(() => {
    if (paused) return;
    let frame = 0;
    let last = performance.now();
    let acc = 0;
    const draw = () => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        drawFrame(ctx, { backing: backingRef.current });
      }
    };
    draw();
    const loop = (now: number) => {
      acc += now - last;
      last = now;
      if (acc >= FRAME_MS) {
        const steps = Math.floor(acc / FRAME_MS);
        acc -= steps * FRAME_MS;
        stepRef.current?.(steps * FRAME_MS);
        draw();
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [paused]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawFrame(ctx, { backing });
  }, [backing]);

  return (
    <>
      <div
        className="absolute inset-x-0 top-0 overflow-hidden"
        style={{ height: `calc(var(--px) * ${LAYOUT.band})` }}
      >
        {model.room ? (
          <StillRoom image={model.room} />
        ) : (
          <Room scene={model.scene} view={model.view} />
        )}
        {band}
      </div>
      {/* `pixelated` would round the art's pixels to uneven widths */}
      {/*
        The chrome, drawn at the device pixels per stage pixel when that is
        whole, so the canvas is shown at its own size; else at the next
        whole number up and scaled down smoothly by CSS, which keeps the art's pixels even
        where `pixelated` would round them. Transparent, so the band and
        the people show through.
      */}
      <canvas
        ref={canvasRef}
        aria-hidden
        width={STAGE.width * backing}
        height={STAGE.height * backing}
        // The stage's own 214 rows: a tall stage's extra rows are its ground
        className="pointer-events-none absolute inset-x-0 top-0 w-full"
        style={{ height: `calc(var(--px) * ${STAGE.height})` }}
      />
      <Reflection
        scene={model.scene}
        view={model.view}
        room={model.room}
        style={{ top: `calc(var(--px) * ${LAYOUT.band})` }}
      />
      <div className="absolute inset-0">{children}</div>
    </>
  );
};

const OFFICE = roomBox('office');

export const Backdrop = () => (
  <div
    aria-hidden
    className="[container-type:size] absolute inset-0 overflow-hidden brightness-[0.22]"
  >
    <div
      className="absolute top-1/2 left-1/2 -translate-1/2 bg-no-repeat [image-rendering:pixelated]"
      style={{
        width: `calc(max(100cqw, 100cqh * ${OFFICE.width / OFFICE.height}) * 1.02)`,
        aspectRatio: `${OFFICE.width} / ${OFFICE.height}`,
        backgroundImage: `url(${SCENE_ASSETS.office.poster.src})`,
        backgroundSize: `${(SCENE.width / OFFICE.width) * 100}% auto`,
        backgroundPosition: `${(OFFICE.x / (SCENE.width - OFFICE.width)) * 100}% ${(OFFICE.y / (SCENE.height - OFFICE.height)) * 100}%`,
      }}
    />
  </div>
);
