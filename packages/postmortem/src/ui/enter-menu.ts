import { useReducedMotion } from '@sebald/blip-ui';
import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { type Entrance, openWindow, together } from './open-window';

/** Blip UI's `ease-bui-in-out`, for what moves across the stage */
const IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';

/** How long the call answers the press, before the window opens */
const ANSWER = 150;

/** The logo as it stands on the stage, in CSS pixels */
interface Place {
  top: number;
  width: number;
}

const placeOf = (logo: HTMLElement): Place => ({
  top: logo.offsetTop,
  width: (logo.lastElementChild as HTMLElement).offsetWidth,
});

/** Off, on, off, on, and gone */
const blinkOut = (call: HTMLElement) =>
  call.animate(
    [0, 1, 0, 1]
      .map(opacity => ({ opacity, easing: 'step-end' }))
      .concat({
        opacity: 0,
        easing: 'linear',
      }),
    // Forwards too: it is gone until it is taken away with the rest
    { duration: ANSWER, fill: 'both' },
  );

/**
 * From where it stood to where it stands. By a transform and a scale, though
 * they draw it between device pixels on the way: its size changes, and at
 * rest it is back on them. Where it keeps its place it gives a little, like
 * something pressed
 */
const moveLogo = (logo: HTMLElement, from: Place) => {
  const to = placeOf(logo);
  if (from.top === to.top && from.width === to.width)
    return logo.animate(
      { transform: ['none', 'translateY(calc(var(--px) * 3))', 'none'] },
      { duration: 250, easing: 'ease-out' },
    );
  return logo.animate(
    {
      transform: [
        `translateY(${from.top - to.top}px) scale(${from.width / to.width})`,
        'none',
      ],
      transformOrigin: ['50% 0', '50% 0'],
    },
    { duration: 300, easing: IN_OUT },
  );
};

/** Two pulses, no faster: more than three flashes a second can harm */
const flare = (light: HTMLElement) =>
  light.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.1 },
      { opacity: 0.25, offset: 0.22 },
      { opacity: 1, offset: 0.34 },
      { opacity: 0 },
    ],
    { duration: 550, easing: 'ease-out' },
  );

const enterMenu = (stage: HTMLElement, from: Place): Entrance => {
  const part = (name: string) => [
    ...stage.querySelectorAll<HTMLElement>(`[data-title="${name}"]`),
  ];
  const opened = [...stage.querySelectorAll<HTMLElement>('[data-slot=window]')]
    .slice(0, 1)
    .map(panel => openWindow(panel, { delay: ANSWER }));
  const moved = together([
    ...part('call').map(blinkOut),
    ...part('logo').map(logo => moveLogo(logo, from)),
    ...part('light').map(flare),
  ]);
  const all = [moved, ...opened];
  return {
    ended: Promise.all(all.map(({ ended }) => ended)).then(() => {}),
    finish: () => all.forEach(({ finish }) => finish()),
  };
};

const PRESSES = ['keydown', 'pointerdown', 'resize'] as const;

/**
 * The way from the call to play into the title's menu. The menu is there and
 * takes presses from the first moment: one of them does what it does and
 * ends the way at once. None of it with reduced motion
 */
export const useEnterMenu = (
  stage: RefObject<HTMLElement | null>,
  onPlay: () => void,
) => {
  const still = useReducedMotion();
  const from = useRef<Place>(undefined);
  const [entering, setEntering] = useState(false);

  useLayoutEffect(() => {
    if (!entering || !stage.current || !from.current) return;
    const { ended, finish } = enterMenu(stage.current, from.current);
    const onPress = (event: Event) => {
      // The key that answered the call may still be held
      if (!(event instanceof KeyboardEvent && event.repeat)) finish();
    };
    for (const type of PRESSES) window.addEventListener(type, onPress, true);
    let left = false;
    void ended.then(() => {
      if (!left) setEntering(false);
    });
    return () => {
      left = true;
      for (const type of PRESSES)
        window.removeEventListener(type, onPress, true);
      finish();
    };
  }, [entering, stage]);

  const play = () => {
    const logo = stage.current?.querySelector<HTMLElement>(
      '[data-title="logo"]',
    );
    if (logo && !still) {
      from.current = placeOf(logo);
      setEntering(true);
    }
    onPlay();
  };
  return { entering, play };
};

/** False for the first paint: what only comes later is not loaded before the page shows */
export const useAfterPaint = () => {
  const [painted, setPainted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPainted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return painted;
};
