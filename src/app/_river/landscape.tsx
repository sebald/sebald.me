'use client';

import { useEffect, useRef, useState } from 'react';

import styles from './river.module.css';
import type { Light } from './scene';

const layerClass =
  'absolute bottom-0 left-0 h-auto w-full max-w-none [image-rendering:pixelated]';

export function Landscape({
  period,
  src,
  still,
  overlay,
}: {
  period: Light;
  src: string;
  /** What the page shows until `src` has loaded, a data URI */
  still: string;
  /** The sun or moon `src` comes without, a data URI */
  overlay: string;
}) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const placeholder = useRef<HTMLImageElement>(null);
  const [paused, setPaused] = useState(false);
  const tick = useRef(0);
  const seed = useRef<number>(undefined);
  useEffect(() => {
    // Without the scene, the still simply stays
    image.current!.decode().then(
      () => {
        if (placeholder.current) placeholder.current.hidden = true;
      },
      () => {},
    );
  }, [src]);
  useEffect(() => {
    const layer = canvas.current!;
    const source = image.current!;
    if (paused) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let disposed = false;
    let timer: number | undefined;
    let starting = false;
    let render: ((frame: number) => void) | undefined;
    function sync() {
      window.clearInterval(timer);
      if (reduce.matches) layer.hidden = true;
      if (disposed || !visible || document.hidden || reduce.matches) return;
      if (render) {
        const paint = render;
        paint(tick.current);
        layer.hidden = false;
        timer = window.setInterval(() => paint(++tick.current), 125);
      } else if (!starting) {
        starting = true;
        Promise.all([import('./scene'), source.decode()])
          .then(([{ makeScene }]) => {
            if (disposed) return;
            seed.current ??= Math.random();
            render = makeScene(layer, source, period, seed.current);
            sync();
          })
          .catch(() => {
            if (disposed) return;
            starting = false;
            layer.hidden = true;
          });
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(source);
    reduce.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduce.removeEventListener('change', sync);
    };
  }, [period, paused]);
  return (
    <>
      <div className={styles.art} data-light={period}>
        {/* oxlint-disable-next-line next/no-img-element -- The canvas samples the exact pixels of the lossless 480px scene. */}
        <img
          ref={image}
          className={layerClass}
          alt=""
          width={480}
          height={160}
          src={src}
          fetchPriority="high"
        />
        {/* oxlint-disable-next-line next/no-img-element -- The transparent sky matches the first canvas frame. */}
        <img
          className={layerClass}
          alt=""
          width={480}
          height={160}
          src={overlay}
        />
        {/* Above the scene until that is complete: Firefox paints the rows of a
              half-loaded image white */}
        {/* oxlint-disable-next-line next/no-img-element -- Part of the document, there is nothing to optimize. */}
        <img
          ref={placeholder}
          className={layerClass}
          alt=""
          width={480}
          height={160}
          src={still}
          decoding="sync"
        />
        <canvas
          ref={canvas}
          className={layerClass}
          hidden
          width={960}
          height={320}
          aria-hidden="true"
        />
      </div>
      <button
        type="button"
        className={`${styles.pause} absolute z-10 grid size-11 cursor-pointer place-items-center text-mist-300 hover:text-mist-50 focus-visible:text-mist-50 motion-reduce:hidden`}
        aria-label={
          paused ? 'Play landscape animation' : 'Pause landscape animation'
        }
        onClick={() => setPaused(!paused)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={paused ? 'M3 1v12l10-6Z' : 'M3 2h3v10H3zM9 2h3v10H9z'} />
        </svg>
      </button>
    </>
  );
}
