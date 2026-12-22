/** Prototype only: which of the three ways to put something on the board is on */
export type Model = 'row' | 'bar' | 'cell';

export const MODEL_KEY = 'postmortem:proto-model';

export const modelOn = (): Model => {
  const kept =
    typeof localStorage === 'undefined'
      ? null
      : localStorage.getItem(MODEL_KEY);
  return kept === 'bar' || kept === 'cell' ? kept : 'row';
};
