import type { Position } from './board';

const PART = '|';
const CELL = ' ';

const listed = (cells: readonly Position[]) => cells.map(String).join(CELL);

/**
 * One string for the save: the step, the cells it rules out, and those the
 * player had crossed already, which it would have ruled out too
 */
export const hintKey = (
  step: string,
  cells: readonly Position[],
  crossed: readonly Position[],
): string => [step, listed(cells), listed(crossed)].join(PART);

const read = (key: string) => {
  const [step, ...lists] = key.split(PART);
  const [cells = [], crossed = []] = lists.map(list =>
    list.split(CELL).filter(Boolean),
  );
  return { step, cells, crossed };
};

/** Whether a hint tells nothing new after the counted ones: the same step, and no cell they left open */
export const isTold = (counted: readonly string[], key: string): boolean => {
  const { step, cells } = read(key);
  const same = counted.map(read).filter(other => other.step === step);
  const known = new Set(
    same.flatMap(other => [...other.cells, ...other.crossed]),
  );
  return same.length > 0 && cells.every(cell => known.has(cell));
};
