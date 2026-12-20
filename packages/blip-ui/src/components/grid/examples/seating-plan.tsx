import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Legend } from '../../window/window';
import { Grid, GridCell, type GridPosition } from '../grid';

const SIZE = 4;
const ROWS = ['the window row', 'the second row', 'the third row', 'the door'];
const COLUMNS = [
  'the left wall',
  'the second seat',
  'the third seat',
  'the right wall',
];

type Mark = 'seat' | 'cross';

const keyOf = ([row, column]: GridPosition) => `${row}-${column}`;

/**
 * A seating plan on a board of the game's own tiles: the arrows move,
 * Enter or a tap seats someone, X or a long press crosses a cell out.
 * The game draws each tile and says what it is; the grid moves the keys
 */
export function SeatingPlan() {
  const [active, setActive] = useState<GridPosition>([1, 1]);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const toggle = (at: GridPosition, mark: Mark) =>
    setMarks(all => {
      const { [keyOf(at)]: was, ...rest } = all;
      return was === mark ? rest : { ...rest, [keyOf(at)]: mark };
    });
  useKeys({ x: () => toggle(active, 'cross') });

  return (
    <div className="flex flex-col items-start gap-regular">
      <Grid
        aria-label="Seating plan"
        rows={SIZE}
        columns={SIZE}
        active={active}
        onActiveChange={setActive}
      >
        {ROWS.flatMap((rowName, r) =>
          COLUMNS.map((columnName, c) => {
            const at: GridPosition = [r + 1, c + 1];
            const mark = marks[keyOf(at)];
            const said = { seat: ', seated', cross: ', crossed out' };
            return (
              <GridCell
                key={keyOf(at)}
                row={at[0]}
                column={at[1]}
                aria-label={`${rowName}, ${columnName}${mark ? said[mark] : ''}`}
                onPress={() => toggle(at, 'seat')}
                onLongPress={() => toggle(at, 'cross')}
              >
                <span
                  className={`flex size-[calc(var(--px)*24)] items-center justify-center ${
                    (r + c) % 2
                      ? 'bg-(--bui-surface-shade)'
                      : 'bg-(--bui-surface)'
                  } ${mark === 'seat' ? 'text-(--bui-text-bright)' : 'text-(--bui-muted)'}`}
                >
                  {mark === 'seat' ? '●' : mark === 'cross' ? '×' : ''}
                </span>
              </GridCell>
            );
          }),
        )}
      </Grid>
      <Legend
        keys={[
          ['↑↓', 'row'],
          ['←→', 'seat'],
          ['Enter', 'sit'],
          ['X', 'cross out'],
        ]}
        touch="Tap to seat, hold to cross out"
      />
    </div>
  );
}
