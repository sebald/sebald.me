'use client';

import { lazy, Suspense, useEffect, useState } from 'react';

import type { ToastManager } from './toast-region';

const ToastRegion = lazy(() => import('./toast-region'));

type ToastOptions = Parameters<ToastManager['add']>[0];

let manager: ToastManager | undefined;
const waiting: ToastOptions[] = [];

const handleReady = (ready: ToastManager) => {
  manager = ready;
  for (const options of waiting.splice(0)) ready.add(options);
};

export const toast = {
  add: (options: ToastOptions) => {
    if (manager) manager.add(options);
    else waiting.push(options);
  },
};

// Every toast answers a press or a key, so the first one of either loads the
// region: no page waits for it, and it is in the document before a toast
// lands in it, which a live region needs to be announced
const WAKE_EVENTS = ['pointerdown', 'keydown'] as const;

export const Toaster = () => {
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    const wake = () => setAwake(true);
    const options = { once: true, capture: true, passive: true };
    for (const event of WAKE_EVENTS)
      window.addEventListener(event, wake, options);
    return () => {
      for (const event of WAKE_EVENTS)
        window.removeEventListener(event, wake, options);
    };
  }, []);

  return awake ? (
    <Suspense fallback={null}>
      <ToastRegion onReady={handleReady} />
    </Suspense>
  ) : null;
};
