/** A form's row the arrows stop at: a field's control, or a row of buttons */
export const ROWS = '[data-slot=field], [data-slot=actions]';

/** What takes the focus */
export const FOCUSABLE =
  'input:not([type=hidden]), select, textarea, button, [tabindex]:not([tabindex="-1"])';

/** Takes the focus: not disabled (by itself or its fieldset), not hidden */
export const reachable = (element: HTMLElement) =>
  !element.matches(':disabled') &&
  !element.closest('[inert]') &&
  (element.checkVisibility?.({ visibilityProperty: true }) ?? true);

/** A row's stops: a field's one control, or each button in a row of them */
export const stops = (row: Element) => {
  const all = [...row.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    reachable,
  );
  return row.matches('[data-slot=actions]') ? all : all.slice(0, 1);
};

/** Every stop in a container, row by row, as a form's arrows reach them */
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
