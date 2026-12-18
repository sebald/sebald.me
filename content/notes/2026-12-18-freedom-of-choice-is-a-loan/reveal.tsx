'use client';

import type { PropsWithChildren } from 'react';
import { useEffect, useRef } from 'react';

// Reveal
// ---------------
// Draws a chart in once, left to right, when it scrolls into view. The
// timing tells the claim: each phase reveals up to `to` (0..1 of the width)
// in `ms`, at an even pace (a line being drawn), so only the phases change
// speed.
// Labels and marks carry `data-reveal-x` and fade in when the reveal passes
// them. Under reduced motion the chart is simply there.
export interface RevealPhase {
  to: number;
  ms: number;
}

interface RevealSvgProps extends PropsWithChildren {
  width: number;
  height: number;
  alt: string;
  phases: RevealPhase[];
  className?: string;
}

// When (ms) the reveal reaches x
const timeAt = (phases: RevealPhase[], x: number) => {
  let t = 0;
  let from = 0;
  for (const p of phases) {
    if (x <= p.to)
      return t + (p.to > from ? ((x - from) / (p.to - from)) * p.ms : 0);
    t += p.ms;
    from = p.to;
  }
  return t;
};

export const RevealSvg = ({
  width,
  height,
  alt,
  phases,
  className,
  children,
}: RevealSvgProps) => {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const clip = svg.querySelector<SVGRectElement>('[data-reveal-clip]');
    const late = [...svg.querySelectorAll<SVGElement>('[data-reveal-x]')];
    if (!clip) return;

    // Hidden until seen
    clip.style.transform = 'scaleX(0)';
    late.forEach(el => (el.style.opacity = '0'));

    const total = phases.reduce((s, p) => s + p.ms, 0);
    const play = () => {
      let t = 0;
      const frames: Keyframe[] = [{ transform: 'scaleX(0)', offset: 0 }];
      for (const p of phases) {
        frames[frames.length - 1].easing = 'linear';
        t += p.ms;
        frames.push({ transform: `scaleX(${p.to})`, offset: t / total });
      }
      clip
        .animate(frames, { duration: total, fill: 'forwards' })
        // Drawn in: hand the chart back whole
        .finished.then(anim => {
          clip.style.transform = '';
          anim.cancel();
        });
      for (const el of late) {
        const at = timeAt(phases, Number(el.dataset.revealX));
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 240,
          delay: at,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          fill: 'forwards',
        }).finished.then(anim => {
          el.style.opacity = '';
          anim.cancel();
        });
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.6 },
    );
    io.observe(svg);
    return () => io.disconnect();
  }, [phases]);

  return (
    // A described inline drawing is an image, there is no `img` tag for it
    /* oxlint-disable jsx-a11y/prefer-tag-over-role */
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={alt}
      className={className}
    >
      <g aria-hidden="true">{children}</g>
    </svg>
  );
};
