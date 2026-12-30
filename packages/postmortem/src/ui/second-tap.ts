/**
 * A press that begins this long after the one that changed the screen is still
 * the second of a double tap: they were tried up to 400 ms apart, and nobody
 * has read the new screen by then
 */
export const SECOND_TAP_MS = 500;

/**
 * What was tapped is gone with the first tap, so the second would press what
 * is there now (Start, on a phone). That press is kept back whole, however long
 * the finger rests, its click included; one that begins later is let through
 * and ends this. Keys are left alone: their clicks have no `detail`. On the
 * window, so nothing below hears it
 */
export const swallowSecondTap = () => {
  const done = new AbortController();
  const stop = () => done.abort();
  const until = performance.now() + SECOND_TAP_MS;
  let timer = setTimeout(stop, SECOND_TAP_MS);
  const swallow = (event: Event) => {
    if (event.type === 'pointerdown') {
      if (event.timeStamp >= until) return stop();
      // The finger may rest longer than the time: its lifting starts the clock again
      clearTimeout(timer);
    }
    if (event.type === 'pointerup' || event.type === 'pointercancel') {
      clearTimeout(timer);
      // The click comes after the finger is up
      timer = setTimeout(stop, SECOND_TAP_MS);
    }
    if (event instanceof MouseEvent && event.type === 'click' && !event.detail)
      return;
    event.stopPropagation();
    // Keeps the focus where the answer left it
    if (event.type === 'mousedown' || event.type === 'click')
      event.preventDefault();
  };
  for (const type of [
    'pointerdown',
    'pointerup',
    'pointercancel',
    'mousedown',
    'mouseup',
    'touchstart',
    'touchend',
    'click',
  ])
    window.addEventListener(type, swallow, {
      capture: true,
      signal: done.signal,
    });
};
