'use client';

import { useEffect, useRef, useState } from 'react';

import blue from './blue.webp';
import dawn from './dawn.webp';
import day from './day.webp';
import { discoveries } from './discoveries';
import night from './night.webp';
import styles from './river.module.css';
import type { Light } from './scene';

const scenes = [day, dawn, night, blue] as const;
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  month: 'numeric',
  hour: '2-digit',
  hourCycle: 'h23',
});

function lightNow(): Light {
  const parts = clock.formatToParts(new Date());
  const hour = Number(parts.find(part => part.type === 'hour')?.value);
  const month = Number(parts.find(part => part.type === 'month')?.value);
  // Shift the light by at most one hour over the year, keeping the logo's Berlin clock.
  const summer = Math.round(Math.cos(((month - 6) * Math.PI) / 6));
  if (hour < 5 - summer || hour >= 22 + summer) return 2;
  if (hour < 10 - summer) return 1;
  return hour < 16 + summer ? 0 : 3;
}

function Landscape() {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [period, setPeriod] = useState<Light>(3);
  const [paused, setPaused] = useState(false);
  const tick = useRef(0);
  useEffect(() => {
    if (paused) return;
    const update = () => setPeriod(lightNow());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const layer = canvas.current!;
    const source = image.current!;
    if (paused) return;
    layer.hidden = true;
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
            render = makeScene(layer, source, period);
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
          alt=""
          width={480}
          height={160}
          src={scenes[period].src}
          fetchPriority="high"
        />
        <canvas
          ref={canvas}
          hidden
          width={960}
          height={320}
          aria-hidden="true"
        />
      </div>
      <button
        type="button"
        className={styles.pause}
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

type Find = (typeof discoveries)[number];
export function River() {
  const [active, setActive] = useState<Find>();
  const [selected, setSelected] = useState<Find>();
  const [reveal, setReveal] = useState(false);
  function reset() {
    setSelected(undefined);
    setReveal(false);
    setActive(undefined);
  }
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') reset();
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, []);
  return (
    <header className={styles.hero}>
      <div className={styles.scene}>
        <Landscape />
        <div className={styles.identity}>
          <h1>
            {/* oxlint-disable-next-line next/no-img-element -- The pixel lettering is already a scalable vector. */}
            <img
              src="/home/sebastian-sebald.svg"
              width="264"
              height="21"
              alt="Sebastian Sebald"
            />
          </h1>
          <p>Software Architect at Reservix, Freiburg</p>
        </div>
        <div className={styles.targets} data-reveal={reveal}>
          {(selected || reveal) && (
            <button
              type="button"
              className={styles.dismiss}
              tabIndex={-1}
              aria-label="Clear discoveries"
              onClick={reset}
            />
          )}
          {discoveries.map(find => {
            const [x, y, w, h] = find.bounds;
            return (
              <button
                type="button"
                key={find.name}
                aria-label={'Look at ' + find.name}
                aria-pressed={selected === find}
                style={{
                  left: x + '%',
                  top: y + '%',
                  width: w + '%',
                  height: h + '%',
                }}
                onPointerEnter={event => {
                  if (event.pointerType === 'mouse') setActive(find);
                }}
                onPointerLeave={() => setActive(undefined)}
                onFocus={() => setActive(find)}
                onBlur={() => setActive(undefined)}
                onClick={() =>
                  setSelected(selected === find ? undefined : find)
                }
              />
            );
          })}
        </div>
      </div>
      <div className={styles.line}>
        <button
          type="button"
          aria-label="Look at … Show discoveries"
          aria-pressed={reveal}
          onClick={() => {
            setReveal(!reveal);
            setSelected(undefined);
            setActive(undefined);
          }}
        >
          Look at …
        </button>
        <output aria-live="polite">
          {active && active !== selected
            ? 'Look at ' + active.name.toLowerCase()
            : selected
              ? '“' + selected.remark + '”'
              : ''}
        </output>
      </div>
    </header>
  );
}
