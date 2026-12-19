export const ROWS = '[data-slot=field], [data-slot=actions]';

export const FOCUSABLE =
  'input:not([type=hidden]), select, textarea, button, [tabindex]:not([tabindex="-1"])';

export const reachable = (element: HTMLElement) =>
  !element.matches(':disabled') &&
  !element.closest('[inert]') &&
  (element.checkVisibility?.({ visibilityProperty: true }) ?? true);

export const stops = (row: Element) => {
  const all = [...row.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    reachable,
  );
  return row.matches('[data-slot=actions]') ? all : all.slice(0, 1);
};

export const allStops = (container: Element) =>
  [...container.querySelectorAll(ROWS)].flatMap(stops);

/**
 * The focus into a part, where the keys go in it: a menu's cursor row, or
 * a form's first row that takes it (on the open page of its `FormPages`),
 * always its first, not the row last left.
 * For a screen that hands the keys from one window to another itself (a
 * menu of kinds and the settings of one beside it)
 */
export const focusPart = (part: Element | null) => {
  if (!part) return;
  const cursor = part.querySelector<HTMLElement>('[aria-current=true]');
  const first = () => {
    for (const row of part.querySelectorAll(ROWS)) {
      const [stop] = stops(row);
      if (stop) return stop;
    }
  };
  (cursor ?? first())?.focus({ preventScroll: true });
};
