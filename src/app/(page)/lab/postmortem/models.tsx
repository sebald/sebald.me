'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'postmortem:proto-model';
const MODELS = [
  ['row', '1 X beside the faces'],
  ['bar', '2 X in the bar'],
  ['cell', '3 Cell first'],
] as const;

/** Prototype only: switches between the ways to put something on the board */
export const Models = () => {
  const on = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(KEY) ?? 'row',
    () => 'row',
  );
  return (
    <div className="flex flex-wrap justify-center gap-2 py-2 text-sm">
      {MODELS.map(([model, label]) => (
        <button
          key={model}
          type="button"
          aria-pressed={model === on}
          className="min-h-11 cursor-pointer rounded border px-3 aria-pressed:bg-mist-950 aria-pressed:text-mist-50"
          onClick={() => {
            localStorage.setItem(KEY, model);
            location.reload();
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
