import { useEffect } from 'react';

const inDialog = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('[role="dialog"], [role="alertdialog"], [role="menu"]') !==
    null;

/**
 * While `on`, a press outside the dialogs and menus reaches nothing under
 * it. For a menu, and a dialog that lets the page scroll: Base UI then has
 * no backdrop, and closes on the press, so its click would land on what is
 * there.
 */
export const useSwallowedPress = (on: boolean) => {
  useEffect(() => {
    if (!on) return;
    // On the window, before Base UI's listener on the document: that one may
    // close the dialog, and end this effect, in the middle of the press
    const onPress = (event: PointerEvent) => {
      if (inDialog(event.target)) return;
      const rest = new AbortController();
      const { signal } = rest;
      const swallow = (after: MouseEvent) => {
        // A key's click has no press before it
        if (after.detail === 0) return;
        after.preventDefault();
        after.stopPropagation();
        rest.abort();
      };
      // On the body, after Base UI's
      // Only its focus is kept off: Base UI closes a tap's dialog on it
      document.body.addEventListener('mousedown', e => e.preventDefault(), {
        capture: true,
        signal,
      });
      document.body.addEventListener('click', swallow, {
        capture: true,
        signal,
      });
      for (const over of ['pointerdown', 'pointercancel'] as const)
        window.addEventListener(over, () => rest.abort(), {
          capture: true,
          signal,
        });
    };
    window.addEventListener('pointerdown', onPress, true);
    return () => window.removeEventListener('pointerdown', onPress, true);
  }, [on]);
};
