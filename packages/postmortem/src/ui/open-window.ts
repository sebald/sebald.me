/** Blip UI's `ease-bui-out`, which a script's animation can't read from its name */
const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

const OPENS_IN = 250;

/** The rows of Blip UI's window that its frame takes, corners included */
const FRAME = 'var(--px) * 3';

export interface Entrance {
  /** Settles when it has ended, by itself or by `finish` */
  ended: Promise<void>;
  /** Ends it at once, everything where it rests */
  finish: () => void;
}

/** Animations as one: over when the last is, and nothing of them left behind */
export const together = (
  animations: Animation[],
  tidy = () => {},
): Entrance => {
  const ended = Promise.allSettled(
    animations.map(({ finished }) => finished),
  ).then(() => {});
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    // Back to the styles they rest in: none of them fills forwards
    for (const animation of animations) animation.cancel();
    tidy();
  };
  void ended.then(finish);
  return { ended, finish };
};

/**
 * The top or the bottom rows of a window's own frame, laid over it. The one
 * place that knows the kit's rings: they are the window's children hidden
 * from assistive technology
 */
const frameEdge = (panel: HTMLElement, edge: 'top' | 'bottom') => {
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = panel;
  const strip = document.createElement('div');
  strip.setAttribute('aria-hidden', 'true');
  Object.assign(strip.style, {
    position: 'absolute',
    overflow: 'hidden',
    pointerEvents: 'none',
    left: `${offsetLeft}px`,
    top:
      edge === 'top'
        ? `${offsetTop}px`
        : `calc(${offsetTop + offsetHeight}px - ${FRAME})`,
    width: `${offsetWidth}px`,
    height: `calc(${FRAME})`,
  });
  const frame = document.createElement('div');
  Object.assign(frame.style, {
    position: 'absolute',
    insetInline: '0',
    [edge]: '0',
    height: `${offsetHeight}px`,
  });
  for (const ring of panel.querySelectorAll(':scope > [aria-hidden]'))
    frame.append(ring.cloneNode());
  strip.append(frame);
  panel.after(strip);
  return strip;
};

/**
 * A window opens from its middle: the frame's top and bottom edge part and
 * uncover what is in it, which stands where it will stay. Nothing is scaled,
 * so no art and no letter shimmers. Its lines can be used from the start.
 * On its way into Blip UI, for both games
 */
export const openWindow = (
  panel: HTMLElement,
  { delay }: { delay: number },
): Entrance => {
  const half = panel.offsetHeight / 2;
  const timing = {
    duration: OPENS_IN,
    delay,
    easing: OUT,
    fill: 'backwards',
  } as const;
  const uncover = panel.animate(
    [
      // A pixel more than half: rounding would leave a line of it showing
      { clipPath: `inset(${half + 1}px 0)` },
      // Under the edges, whose corners it would show past
      { clipPath: `inset(calc(${FRAME}) 0)` },
    ],
    timing,
  );
  const edges = (['top', 'bottom'] as const).map(edge => {
    const strip = frameEdge(panel, edge);
    const inward =
      edge === 'top'
        ? `calc(${half}px - ${FRAME})`
        : `calc(${FRAME} - ${half}px)`;
    return {
      strip,
      animations: [
        strip.animate([{ visibility: 'hidden' }, { visibility: 'hidden' }], {
          duration: delay,
        }),
        strip.animate(
          [{ transform: `translateY(${inward})` }, { transform: 'none' }],
          timing,
        ),
      ],
    };
  });
  return together(
    [uncover, ...edges.flatMap(({ animations }) => animations)],
    () => edges.forEach(({ strip }) => strip.remove()),
  );
};
