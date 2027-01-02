'use client';

import { useEffect, useRef, useState } from 'react';

import { dayRides, type Light, makeScene, visits } from '@/app/_river/scene';
import { scenes } from '@/app/_river/sky';

import styles from './review.module.css';

type Visitor = keyof typeof visits;
const skies = ['Day', 'Dawn', 'Night', 'Blue hour'];

export default function RiverReview() {
  const [period, setPeriod] = useState<Light>(0);
  const [visitor, setVisitor] = useState<Visitor>('Cyclist');
  const [frame, setFrame] = useState(38);
  const [playing, setPlaying] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paint, setPaint] = useState<ReturnType<typeof makeScene>>();
  const [ride, setRide] = useState(0);
  const daytimeRide = visitor === 'Cyclist' && period === 0;
  const start = daytimeRide ? dayRides[ride].start : visits[visitor].start;
  const { frames } = visits[visitor];

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const render = makeScene(canvas.current!, image, period, 0.5);
      setPaint(() => render);
    };
    image.src = scenes[period].src;
    return () => {
      image.onload = null;
    };
  }, [period]);

  useEffect(() => {
    paint?.(start + frame);
  }, [paint, start, frame]);

  useEffect(() => {
    if (!playing || !paint) return;
    const timer = window.setInterval(
      () => setFrame(f => (f + 1) % frames),
      125,
    );
    return () => window.clearInterval(timer);
  }, [playing, paint, frames]);

  function changeSky(next: Light) {
    if (next === period) return;
    setPaint(undefined);
    setPeriod(next);
    if (visitor !== 'Cyclist' && (period === 0 || next === 0)) {
      setVisitor(next === 0 ? 'Squirrel' : 'Fox');
      setFrame(next === 0 ? 32 : 100);
    }
  }

  return (
    <section className="grid grid-cols-1 gap-5 pt-10 text-sm">
      <h1 className="text-2xl font-semibold tracking-wide text-accent-foreground">
        River visitors
      </h1>
      <fieldset aria-label="Light" className="flex flex-wrap gap-x-5">
        {([1, 0, 3, 2] as const).map(index => (
          <button
            key={index}
            type="button"
            aria-pressed={period === index}
            className="min-h-9 cursor-pointer text-muted-foreground underline-offset-4 hover:text-mist-50 aria-pressed:text-highlight aria-pressed:underline"
            onClick={() => changeSky(index)}
          >
            {skies[index]}
          </button>
        ))}
      </fieldset>
      <canvas
        ref={canvas}
        width={960}
        height={320}
        aria-label={visitor + ' · ' + skies[period]}
        className={styles.scene}
      />
      <fieldset
        aria-label="Replay"
        className="flex flex-wrap items-center gap-2"
      >
        {(['Cyclist', 'Squirrel', 'Fox'] as const).map(name => (
          <button
            type="button"
            key={name}
            aria-pressed={visitor === name}
            className={styles.button}
            onClick={() => {
              if (name === 'Squirrel') changeSky(0);
              if (name === 'Fox' && period === 0) changeSky(3);
              setVisitor(name);
              setFrame(0);
              setPlaying(true);
            }}
          >
            {name}
          </button>
        ))}
        {daytimeRide && (
          <label className="flex items-center gap-2 text-muted-foreground">
            Jersey
            <select
              className="h-11 cursor-pointer bg-background text-foreground"
              value={ride}
              onChange={event => setRide(Number(event.target.value))}
            >
              <option value={0}>Rust</option>
              <option value={1}>Teal</option>
              <option value={2}>Gold</option>
            </select>
          </label>
        )}
      </fieldset>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className={styles.button + ' w-20'}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <input
          aria-label="Frame"
          type="range"
          min={0}
          max={frames - 1}
          value={frame}
          className="flex-1 accent-mist-400"
          onChange={event => {
            setPlaying(false);
            setFrame(Number(event.target.value));
          }}
        />
        <output className="w-20">
          {frame + 1} / {frames}
        </output>
      </div>
      <p className="text-muted-foreground">
        Select a visitor to restart its loop. The squirrel appears by day and
        the fox at dawn, blue hour and night.
      </p>
    </section>
  );
}
