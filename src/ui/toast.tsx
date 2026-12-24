'use client';

import type { ComponentType } from 'react';
import { useEffect, useState } from 'react';

import type { ToastManager, ToastRegionProps } from './toast-region';

type ToastOptions = Parameters<ToastManager['add']>[0];

let manager: ToastManager | undefined;
let loadRegion = () => {};
const waiting: ToastOptions[] = [];

const handleReady = (ready: ToastManager) => {
  manager = ready;
  for (const options of waiting.splice(0)) ready.add(options);
};

export const toast = {
  add: (options: ToastOptions) => {
    if (manager) {
      manager.add(options);
      return;
    }
    waiting.push(options);
    loadRegion();
  },
};

// Nearly every toast answers a press or a key, so the first one of either
// loads the region: no page waits for it, and it is in the document before a
// toast lands in it, which a live region needs to be announced. On the click,
// not the pointer going down: when something appears in the page between the
// two, iOS Safari takes the tap for a hover and sends no click at all
const WAKE_EVENTS = ['click', 'keydown'] as const;

export const Toaster = () => {
  const [Region, setRegion] = useState<ComponentType<ToastRegionProps>>();

  useEffect(() => {
    // Not `lazy`: a chunk that fails to load (offline, or gone after a
    // deploy) would throw and take the page with it. The next press retries
    const wake = () => {
      import('./toast-region').then(
        module => {
          sleep();
          setRegion(() => module.default);
        },
        () => {
          // Shown by a later retry, they would answer the wrong press
          waiting.length = 0;
        },
      );
    };
    const options = { capture: true, passive: true };
    const sleep = () => {
      for (const event of WAKE_EVENTS)
        window.removeEventListener(event, wake, options);
    };
    for (const event of WAKE_EVENTS)
      window.addEventListener(event, wake, options);
    loadRegion = wake;
    return sleep;
  }, []);

  return Region ? <Region onReady={handleReady} /> : null;
};
