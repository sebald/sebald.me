'use client';

import {
  type MouseEvent,
  type ReactNode,
  createContext,
  use,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { useKeyScope, useKeydown } from '../../hooks/key-layer';
import { useInputKind } from '../../hooks/use-input-kind';
import { useFeedback } from '../../providers/feedback';
import { type GridPosition, clampCell, stepCell } from './grid.keys';
import { grid } from './grid.styles';
import { useLongPress } from './use-long-press';

export type { GridPosition } from './grid.keys';

interface GridValue {
  rows: (HTMLElement | undefined)[];
  active: GridPosition;
  /** Whether the active cell shows the mark without the focus */
  marked: boolean;
  activate: (at: GridPosition) => void;
}

const GridContext = createContext<GridValue | null>(null);

const cellAt = (root: HTMLElement | null, [row, column]: GridPosition) =>
  root?.querySelector<HTMLElement>(
    `[data-slot=grid-cell][data-row="${row}"][data-column="${column}"]`,
  ) ?? null;

const same = (a: GridPosition, b: GridPosition) =>
  a[0] === b[0] && a[1] === b[1];

/**
 * Nothing has the focus, or only the stage: Enter and Space are the
 * grid's. A focused button presses itself on them, and must not press a
 * cell too (the arrows are the grid's from a button all the same)
 */
const focusFree = () => {
  const focused = document.activeElement;
  return (
    !focused ||
    focused === document.body ||
    (focused as HTMLElement).matches('[data-slot=stage]')
  );
};

/**
 * A portal adds its cell at the end of its row, so a cell mounted later
 * (a new `key`) would come after its neighbours: put each row back in
 * column order, the order a screen reader reads, while the picture
 * follows `gridColumn` either way
 */
const sortRows = (rows: HTMLElement[]) => {
  for (const row of rows) {
    const cells = [...row.children] as HTMLElement[];
    const column = (cell: HTMLElement) => Number(cell.dataset.column);
    if (
      cells.every((cell, i) => i === 0 || column(cells[i - 1]!) < column(cell))
    )
      continue;
    for (const cell of cells.toSorted((a, b) => column(a) - column(b)))
      row.append(cell);
  }
};

export interface GridProps {
  /** What the grid is, for assistive technology ("Floor plan") */
  'aria-label': string;
  /** How many rows it has */
  rows: number;
  /** How many columns it has */
  columns: number;
  /** The cell the keys are on, `[row, column]` from 1; the state lives with the caller */
  active: GridPosition;
  /** Called with the cell an arrow key, Home, End, a press or the focus moves to */
  onActiveChange: (active: GridPosition) => void;
  /** Its `GridCell`s, each with its `row` and `column`, in reading order */
  children: ReactNode;
  className?: string;
}

/**
 * A grid of the game's own tiles that the keys move over: one stop for
 * Tab, the arrows move the active cell and stop at the edges, Home and
 * End go to the ends of the row (with Ctrl or Cmd, of the grid). Enter
 * and Space press the active cell. A screen reader reads it as a grid of
 * rows and cells, each cell by its `aria-label`.
 *
 * The keys reach it on its layer without a click, as a `Picker`'s do,
 * unless the focus is on something that answers them itself. Every other
 * key is the game's (`useKeys`).
 */
export const Grid = ({
  'aria-label': label,
  rows,
  columns,
  active: asked,
  onActiveChange,
  children,
  className,
}: GridProps) => {
  const active = clampCell(asked, { rows, columns });
  const play = useFeedback();
  const ref = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<HTMLDivElement[]>([]);
  const [rowElements, setRowElements] = useState<HTMLDivElement[]>([]);
  const { holds, resting } = useKeyScope('menu', ref);
  const touch = useInputKind() === 'touch';
  const followFocus = useRef<GridPosition | null>(null);

  // The cells go into their rows through portals, which need the rows
  // first: they are there after this render, before it is painted
  useLayoutEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- the rows are DOM, there only after a render
    setRowElements(rowRefs.current.slice(0, rows));
  }, [rows]);

  useLayoutEffect(() => {
    if (ref.current) sortRows(rowRefs.current.slice(0, rows));
  });

  const [row, column] = active;
  useLayoutEffect(() => {
    const root = ref.current;
    const asked = followFocus.current;
    followFocus.current = null;
    const follow =
      (asked && same(asked, [row, column])) ||
      root?.contains(document.activeElement);
    if (follow) cellAt(root, [row, column])?.focus({ preventScroll: true });
  }, [row, column]);

  const activate = (at: GridPosition) => {
    if (!same(at, active)) onActiveChange(at);
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.altKey || event.defaultPrevented || event.isComposing) return;
    const next = stepCell(event, active, { rows, columns });
    if (next) {
      event.preventDefault();
      followFocus.current = next;
      if (same(next, active)) {
        cellAt(ref.current, active)?.focus({ preventScroll: true });
        return;
      }
      play('move');
      onActiveChange(next);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    // Held down, a key repeats: one press, not a place and a pick up
    // thirty times a second
    if (!event.repeat) cellAt(ref.current, active)?.click();
  };

  useKeydown(event => {
    if (!holds()) return;
    const pressKey = event.key === 'Enter' || event.key === ' ';
    if (pressKey && !focusFree()) return;
    onKey(event);
  });

  return (
    // The cells take the focus, one at a time, as WAI-ARIA's grid does
    // oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- the active cell is the grid's tab stop
    <div
      ref={ref}
      role="grid"
      data-slot="grid"
      aria-label={label}
      aria-rowcount={rows}
      aria-colcount={columns}
      className={grid.root({ className })}
      style={{
        gridTemplateColumns: `repeat(${columns}, auto)`,
        gridTemplateRows: `repeat(${rows}, auto)`,
      }}
      onKeyDown={event => onKey(event.nativeEvent)}
    >
      {Array.from({ length: rows }, (_, i) => (
        <div
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <tr> needs a table around it, and the cells are laid out on a CSS grid
          role="row"
          key={i}
          ref={element => {
            if (element) rowRefs.current[i] = element;
          }}
          aria-rowindex={i + 1}
          className={grid.row()}
          style={{ gridRow: i + 1 }}
        />
      ))}
      <GridContext
        value={{
          rows: rowElements,
          active,
          marked: !touch && !resting,
          activate,
        }}
      >
        {children}
      </GridContext>
    </div>
  );
};

export interface GridCellProps {
  /** Its row, from 1 */
  row: number;
  /** Its column, from 1 */
  column: number;
  /**
   * What a screen reader says for it: its place, its room, what is on it
   * ("the window row, the left wall, kitchen, fridge")
   */
  'aria-label': string;
  /** Called on a tap, a click, or Enter and Space while it is active */
  onPress?: () => void;
  /** Called on a long press under a finger, or a right click */
  onLongPress?: () => void;
  /** The game's own drawing of the cell, which draws nothing for the focus */
  children?: ReactNode;
  className?: string;
}

/**
 * A cell of a `Grid`, at its `row` and `column`. A press makes it the
 * active cell first, as anything that focuses it does, then calls
 * `onPress`. The kit draws the focus mark over it, a frame inside its edge.
 */
export const GridCell = ({
  row,
  column,
  'aria-label': label,
  onPress,
  onLongPress,
  children,
  className,
}: GridCellProps) => {
  const context = use(GridContext);
  const at: GridPosition = [row, column];
  const longPress = useLongPress(
    onLongPress &&
      (() => {
        context?.activate(at);
        onLongPress();
      }),
  );
  const target = context?.rows[row - 1];
  if (!context || !target) return null;
  const isActive = same(at, context.active);
  return createPortal(
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- Enter and Space reach it from the grid's keys
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <td> needs a table around it, and the cells are laid out on a CSS grid
      role="gridcell"
      data-slot="grid-cell"
      data-row={row}
      data-column={column}
      data-active={isActive || undefined}
      data-current={(isActive && context.marked) || undefined}
      aria-colindex={column}
      aria-label={label}
      tabIndex={isActive ? 0 : -1}
      className={grid.cell({ className })}
      style={{ gridColumn: column }}
      {...longPress.handlers}
      // A press let go over another cell focuses this one without a click:
      // the active cell goes along, or both would show the mark
      onFocus={() => context.activate(at)}
      onClick={(event: MouseEvent) => {
        if (longPress.swallowClick(event)) return;
        context.activate(at);
        onPress?.();
      }}
    >
      {children}
    </div>,
    target,
  );
};
