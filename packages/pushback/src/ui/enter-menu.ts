import { useReducedMotion } from '@sebald/blip-ui';
import { type RefObject, useLayoutEffect, useState } from 'react';

import { type Entrance, openWindow } from './open-window';

/** How long the call answers the press, before the window opens */
const ANSWER = 150;

/** Off, on, off, on, and gone */
const blinkOut = (call: HTMLElement) =>
  call.animate(
    [0, 1, 0, 1, 0].map(opacity => ({ opacity, easing: 'step-end' })),
    // Forwards too: it is gone until it is taken away with the rest
    { duration: ANSWER, fill: 'both' },
  );

/**
 * The logo gives a little, like something pressed. In sixths of its way, a
 * whole screen pixel each at 3x: its art would shimmer between them
 */
const pressLogo = (logo: HTMLElement) =>
  logo.animate(
    [
      { transform: 'none', easing: 'steps(3)' },
      {
        transform: 'translateY(calc(var(--px) * 2))',
        offset: 0.25,
        easing: 'steps(6)',
      },
      { transform: 'none' },
    ],
    { duration: 250 },
  );

const enterMenu = (stage: HTMLElement): Entrance => {
  const part = (name: string) => [
    ...stage.querySelectorAll<HTMLElement>(`[data-title="${name}"]`),
  ];
  const answers = [
    ...part('call').map(blinkOut),
    ...part('logo').map(pressLogo),
  ];
  const opened = part('menu').flatMap(menu =>
    [...menu.querySelectorAll<HTMLElement>('[data-slot=window]')]
      .slice(0, 1)
      .map(panel => openWindow(panel, { delay: ANSWER })),
  );
  const finish = () => {
    for (const answer of answers) answer.cancel();
    for (const window of opened) window.finish();
  };
  return {
    // The call stays blinked out until the window is open: let go of
    // earlier, it would stand over the menu
    ended: Promise.allSettled([
      ...answers.map(({ finished }) => finished),
      ...opened.map(({ ended }) => ended),
    ]).then(() => {}),
    finish,
  };
};

const PRESSES = ['keydown', 'pointerdown', 'resize'] as const;

/**
 * The way from the call to play into the title's menu. The menu is there and
 * takes presses from the first moment: one of them does what it does and
 * ends the way at once. None of it with reduced motion
 */
export const useEnterMenu = (stage: RefObject<HTMLElement | null>) => {
  const still = useReducedMotion();
  const [entering, setEntering] = useState(false);

  useLayoutEffect(() => {
    if (!entering || !stage.current) return;
    const { ended, finish } = enterMenu(stage.current);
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

  return { entering, enter: () => setEntering(!still) };
};
