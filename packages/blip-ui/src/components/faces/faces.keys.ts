const STEPS: Record<string, readonly [across: number, down: number]> = {
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
};

/** Whether a key moves the choice, also when there is nowhere to go */
export const isStep = (key: string) => Object.hasOwn(STEPS, key);

/**
 * Where a key moves the choice from `at`, over the faces that can't be
 * chosen and round at the ends, as a menu's cursor goes: a handful of faces
 * has no edge to lose one's place at. Stays where it is with nowhere to go
 */
export const stepFace = (
  key: string,
  at: number,
  columns: number,
  open: readonly boolean[],
): number => {
  const step = STEPS[key];
  if (!step) return at;
  const [across, down] = step;
  const rows = Math.ceil(open.length / columns);
  let column = at % columns;
  let row = Math.floor(at / columns);
  for (let i = 0; i < columns * rows; i++) {
    column = (column + across + columns) % columns;
    row = (row + down + rows) % rows;
    const next = row * columns + column;
    // A last row may be shorter than the others
    if (open[next]) return next;
  }
  return at;
};
