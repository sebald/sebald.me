'use client';

import { fadeMask, usePixels } from '@sebald/blip-ui';
import type { StaticImageData } from 'next/image';
import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';

import { ARENA } from '../lib/arena/cast';
import { type Dark, toneOf } from '../lib/arena/light';
import type { SceneId } from '../lib/characters';
import { FRAME_MS } from '../lib/sprites';
import { LAYOUT, SCENE } from '../lib/stage';
import { ARENA_ROOMS } from './arena-sheets';
import { useArtPixels } from './art-pixels';
import type { FrameModel } from './draw';
import { SCENE_ASSETS, loopFor } from './scenes';
import { Stage, px } from './stage';
import { cn } from './styles.utils';
import { clampDelta } from './ticks';
import { useShape } from './window-shape';

const sceneLoop = (scene: SceneId, crisp: boolean) => {
  const assets = SCENE_ASSETS[scene];
  const loop = loopFor(assets, crisp);
  return { assets, loop, key: `${scene}:${loop.src}` };
};

interface RoomProps {
  scene: SceneId;
  view: { x: number; y: number };
}

/**
 * The room of a duel whose arena can't be loaded: a window of the scene
 * loop at the stage's pixels, fading in once it has loaded. On whole device pixels the 1x frames are blown up
 * with hard edges, which lands exactly on the art's pixels; otherwise the
 * 8x export is scaled down smoothly, so every art pixel keeps the same
 * width (`pixelated` would round them to uneven widths). The poster
 * replaces it under reduced motion. Position it inside a band-sized box
 * with `overflow-hidden`.
 */
const Room = ({ scene, view }: RoomProps) => {
  const { crisp } = usePixels();
  const { assets, loop, key } = sceneLoop(scene, crisp);
  const [loaded, setLoaded] = useState<string | null>(null);
  const checkLoaded = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) setLoaded(key);
    },
    [key],
  );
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
        left: px(-view.x),
        top: px(-view.y),
        width: px(SCENE.width),
        height: px(SCENE.height),
      }}
    >
      <source
        media="(prefers-reduced-motion: reduce)"
        srcSet={assets.poster.src}
      />
      <img
        ref={checkLoaded}
        src={loop.src}
        alt=""
        width={SCENE.width}
        height={SCENE.height}
        loading="eager"
        decoding="async"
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
 * The arena's room, still, over the whole band: the ground the fighters' canvas
 * is laid on, there before the fighters are, and what the floor mirrors
 */
const StillRoom = ({ image }: { image: StaticImageData }) => {
  const { crisp } = useArtPixels();
  return (
    // oxlint-disable-next-line nextjs/no-img-element -- pre-scaled pixel art served unoptimized; avoids next/image client runtime
    <img
      src={image.src}
      alt=""
      width={ARENA.width}
      height={ARENA.height}
      loading="eager"
      decoding="async"
      className={cn(
        'absolute inset-0 h-full w-full',
        crisp && '[image-rendering:pixelated]',
      )}
    />
  );
};

/** The rows of floor that mirror the room, fading out */
const REFLECTED = 30;
const REFLECTION_MASK = fadeMask(REFLECTED);

interface ReflectionProps {
  scene: SceneId;
  view: { x: number; y: number };
  room?: StaticImageData;
  night?: Dark;
  style?: CSSProperties;
}

const Reflection = ({
  scene,
  view,
  room,
  night = 0,
  style,
}: ReflectionProps) => {
  const shape = useShape();
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden"
      style={{
        height: px(REFLECTED),
        maskImage: REFLECTION_MASK,
        maskSize: `${px(4)} ${px(REFLECTED)}`,
        maskRepeat: 'repeat-x',
        ...style,
      }}
    >
      <div className="absolute inset-0 -scale-y-100">
        {room ? (
          <div
            className="absolute bottom-0"
            style={{
              left: px(shape ? shape.room.left : 0),
              width: shape ? px(shape.room.width) : '100%',
              height: px(shape ? shape.room.height : LAYOUT.band),
            }}
          >
            <StillRoom image={room} />
          </div>
        ) : (
          <Room
            scene={scene}
            view={{
              x: view.x,
              y:
                view.y +
                (shape ? shape.room.top + shape.room.height : LAYOUT.band) -
                REFLECTED,
            }}
          />
        )}
      </div>
      <Night dark={night} />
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
  /** How dark the room is: its floor under the band, and the room itself without an arena */
  night?: Dark;
  className?: string;
}

/** The room's darker tone over what is no canvas of the arena's */
const Night = ({ dark }: { dark: Dark }) =>
  dark > 0 && (
    <div
      aria-hidden
      className="absolute inset-0 animate-night-falls mix-blend-multiply motion-reduce:animate-none"
      style={{ backgroundColor: toneOf(dark) }}
    />
  );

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
  night = 0,
  children,
}: FrameBodyProps) => {
  const shape = useShape();
  const bottom = shape ? shape.room.top + shape.room.height : LAYOUT.band;
  const step = useEffectEvent((ms: number) => onStep?.(ms));

  useEffect(() => {
    if (paused) return;
    let frame = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      acc += clampDelta(now - last, FRAME_MS * 2);
      last = now;
      if (acc >= FRAME_MS) {
        const steps = Math.floor(acc / FRAME_MS);
        acc -= steps * FRAME_MS;
        step(steps * FRAME_MS);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [paused]);

  return (
    <>
      <div
        className="absolute inset-x-0 top-0 overflow-hidden"
        style={{ height: px(bottom) }}
      >
        <div
          // The arena leans it back for what goes high (`ArenaBand`)
          data-room
          className="absolute"
          style={
            shape && model.room
              ? {
                  left: px(shape.room.left),
                  top: `calc(var(--px) * (${shape.room.top} + var(--lean, 0)))`,
                  width: px(shape.room.width),
                  height: px(shape.room.height),
                }
              : { inset: 0 }
          }
        >
          {model.room ? (
            <StillRoom image={model.room} />
          ) : (
            <>
              <Room scene={model.scene} view={model.view} />
              <Night dark={night} />
            </>
          )}
          {band}
        </div>
      </div>
      <Reflection
        scene={model.scene}
        view={model.view}
        room={model.room}
        night={night}
        style={{ top: px(bottom) }}
      />
      <div className="absolute inset-0">{children}</div>
    </>
  );
};

/** The top floor, dimmed, an art pixel to the stage pixel on a wide stage */
export const Backdrop = () => {
  const shape = useShape();
  return (
    <div
      aria-hidden
      className="[container-type:size] absolute inset-0 overflow-hidden brightness-[0.35] tall:brightness-[0.22]"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-1/2 bg-size-[100%_100%] [image-rendering:pixelated]"
        style={{
          width: `max(${shape ? 100 : 150}cqw, 100cqh * ${ARENA.width / ARENA.height})`,
          aspectRatio: `${ARENA.width} / ${ARENA.height}`,
          backgroundImage: `url(${ARENA_ROOMS.office.src})`,
        }}
      />
    </div>
  );
};
