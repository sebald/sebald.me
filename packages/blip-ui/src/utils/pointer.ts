let last: { event: PointerEvent; moved: boolean } | undefined;

/**
 * Whether a `pointermove` is the player's: Safari sends them too as a list
 * scrolls under a mouse that lies still. Told by where the pointer was, not
 * by `movementX`: that is 0 for the first move on a page (Chrome) and, for
 * a test's mouse, for every one (WebKit)
 */
export const moved = (event: PointerEvent) => {
  if (last?.event !== event)
    last = {
      event,
      moved:
        !last ||
        last.event.clientX !== event.clientX ||
        last.event.clientY !== event.clientY,
    };
  return last.moved;
};

// Every move counts as the last, not only those over a menu
if (typeof window !== 'undefined')
  window.addEventListener('pointermove', moved, true);
