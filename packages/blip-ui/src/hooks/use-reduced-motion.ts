'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** The visitor asked the OS for less motion: nothing blinks or slides */
export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia(QUERY).matches;

const onMotionChange = (change: () => void) => {
  if (typeof matchMedia === 'undefined') return () => {};
  const query = matchMedia(QUERY);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
};

/** `prefersReducedMotion()` for a render: false on the server, following the setting as it changes */
export const useReducedMotion = (): boolean =>
  useSyncExternalStore(onMotionChange, prefersReducedMotion, () => false);
