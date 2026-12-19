'use client';

import NextImage from 'next/image';
import type { MouseEvent, PointerEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { trackEvent } from '@/lib/analytics';
import type { Hotspot } from '@/lib/hotspots';
import { hotspotAt } from '@/lib/hotspots';
import { cva } from '@/lib/styles.utils';
import { playTap } from '@/lib/tap';
import { useImagesSettled } from '@/ui/use-images-settled';

const style = {
  root: cva({
    base: ['group relative w-full overflow-hidden', 'bg-mist-800'],
  }),
  picture: cva({
    base: [
      'absolute inset-0',
      'opacity-0 transition-opacity duration-500 ease-out group-data-loaded:opacity-100',
    ],
  }),
  image: cva({
    base: ['object-cover'],
  }),
  scene: cva({
    base: [
      'group/scene absolute inset-0 hidden cursor-crosshair pointer-fine:block',
    ],
  }),
  scrim: cva({
    base: [
      'pointer-events-none absolute inset-x-0 bottom-0 h-1/4 min-h-12 ui-scrim [--scrim-strength:0.75]',
      'opacity-0 motion-safe:translate-y-3',
      'transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
      'group-hover/scene:translate-y-0 group-hover/scene:opacity-100',
    ],
  }),
  line: cva({
    base: [
      'pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-3 md:pb-4',
      'text-center font-mono text-xs text-balance md:text-sm',
      '[text-shadow:0_1px_0_var(--color-mist-950)]',
      'transition-opacity duration-300',
      'opacity-0 group-hover/scene:opacity-100 group-hover/scene:delay-100',
    ],
    variants: {
      remark: {
        true: 'text-mist-50',
        false: 'text-mist-200',
      },
    },
  }),
};

const LINGER = 1000;

export interface PixelImageProps {
  src: string;
  poster: string;
  aspect: string;
  hotspots?: Hotspot[];
  className?: string;
}

export const PixelImage = ({
  src,
  poster,
  aspect,
  hotspots = [],
  className,
}: PixelImageProps) => {
  const [loaded, handleSettled] = useImagesSettled(1);
  const [hovered, setHovered] = useState<string>();
  const [remarked, setRemarked] = useState<Hotspot>();
  const silence = useRef<ReturnType<typeof setTimeout>>(undefined);
  const looked = useRef(new Set<string>());

  useEffect(() => () => clearTimeout(silence.current), []);

  const keepTalking = () => {
    clearTimeout(silence.current);
    silence.current = undefined;
  };

  const spotAt = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return hotspotAt(
      hotspots,
      ((e.clientX - box.left) / box.width) * 100,
      ((e.clientY - box.top) / box.height) * 100,
    );
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const spot = spotAt(e);
    setHovered(spot?.name);
    if (!remarked) return;
    if (spot === remarked) return keepTalking();
    if (spot) {
      keepTalking();
      return setRemarked(undefined);
    }
    silence.current ??= setTimeout(() => {
      silence.current = undefined;
      setRemarked(undefined);
    }, LINGER);
  };

  const handleEnter = () => {
    keepTalking();
    setHovered(undefined);
    setRemarked(undefined);
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const spot = spotAt(e);
    keepTalking();
    setRemarked(spot);
    if (!spot) return;
    playTap();
    if (looked.current.has(spot.name)) return;
    looked.current.add(spot.name);
    trackEvent('Look At', { object: spot.name });
  };

  return (
    <div
      aria-hidden="true"
      data-loaded={loaded || undefined}
      className={style.root({ className })}
      style={{ aspectRatio: aspect }}
    >
      <picture className={style.picture()}>
        <source media="(prefers-reduced-motion: reduce)" srcSet={poster} />
        <NextImage
          src={src}
          alt=""
          fill
          // No `preload`: its link tag ignores the reduced-motion source and
          // would fetch the animation for everyone
          loading="eager"
          fetchPriority="high"
          // Resizing would blur the pixels, and the optimizer passes animated
          // images through at full size anyway
          unoptimized
          onLoad={handleSettled}
          onError={handleSettled}
          className={style.image()}
        />
      </picture>
      {hotspots.length ? (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div
          className={style.scene()}
          onPointerEnter={handleEnter}
          onPointerMove={handleMove}
          onClick={handleClick}
        >
          <div className={style.scrim()} />
          <p className={style.line({ remark: Boolean(remarked) })}>
            {remarked ? `“${remarked.remark}”` : `Look at ${hovered ?? '…'}`}
          </p>
        </div>
      ) : null}
    </div>
  );
};
