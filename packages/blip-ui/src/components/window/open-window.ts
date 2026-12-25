import { prefersReducedMotion } from '../../hooks/use-reduced-motion';

/** `ease-bui-out`, which a script's animation can't read from its name */
const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

const OPENS_IN = 250;

export interface OpenWindowOptions {
  /** How long the window stays unseen first, in milliseconds: what the press set off comes before it */
  delay?: number;
}

export interface WindowOpening {
  /** Settles when the window is open, by itself or by `finish` */
  ended: Promise<void>;
  /** Opens it at once: for a press on the way */
  finish: () => void;
}

/**
 * Opens a `Window` from its middle: the top and the bottom of its frame part
 * and uncover what is in it, which stands where it will stay. The window
 * takes focus and keys from the first moment. With reduced motion it is open
 * at once. Call it before the window is painted, in a layout effect
 */
export const openWindow = (
  panel: HTMLElement,
  { delay = 0 }: OpenWindowOptions = {},
): WindowOpening => {
  if (prefersReducedMotion()) return { ended: Promise.resolve(), finish() {} };
  const timing: KeyframeAnimationOptions = {
    duration: OPENS_IN,
    delay,
    easing: OUT,
    fill: 'backwards',
  };
  const rings = [
    ...panel.querySelectorAll<HTMLElement>(':scope > [data-slot=window-ring]'),
  ];
  const body = panel.querySelector(':scope > [data-slot=window-body]');
  const animations = rings.map((ring, i) => {
    // Closed, the frame is only its own rows: the top ones over the bottom ones
    const closed = `calc(50% - var(--px) * ${rings.length - i})`;
    return ring.animate([{ top: closed, bottom: closed }, {}], timing);
  });
  if (body)
    animations.push(
      body.animate(
        // As wide as the frame, so a cursor in the padding is not cut
        {
          clipPath: [
            `inset(50% calc(var(--px) * -${rings.length}))`,
            `inset(0 calc(var(--px) * -${rings.length}))`,
          ],
        },
        timing,
      ),
    );
  if (delay > 0)
    animations.push(
      // Not `visibility`, which would take the focus from its lines
      panel.animate({ opacity: [0, 0] }, { duration: delay }),
    );
  return {
    ended: Promise.allSettled(animations.map(({ finished }) => finished)).then(
      () => {},
    ),
    finish: () => {
      // Back to the styles it rests in: none of them fills forwards
      for (const animation of animations) animation.cancel();
    },
  };
};
