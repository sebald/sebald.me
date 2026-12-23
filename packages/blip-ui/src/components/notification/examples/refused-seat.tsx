import { useRef, useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Grid, GridCell, type GridPosition } from '../../grid/grid';
import { Screen } from '../../screen/screen';
import { Legend } from '../../window/window';
import {
  Notification,
  NotificationProvider,
  useNotificationShown,
  useNotify,
} from '../notification';

const noop = () => {};

const ROWS = [1, 2, 3, 4];
const COLUMNS = [1, 2, 3, 4, 5, 6];
const JO: GridPosition = [2, 1];

function Office() {
  const notify = useNotify();
  const isShown = useNotificationShown();
  const board = useRef<HTMLDivElement>(null);
  const jo = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<GridPosition>([3, 1]);
  const [refused, setRefused] = useState<GridPosition | null>(null);
  const [seat, setSeat] = useState<GridPosition | null>(null);
  useKeys({ Escape: noop });
  const sit = ([row, column]: GridPosition, cell: Element | null) => {
    const refuse = (why: string) => {
      setRefused([row, column]);
      notify(why, { variant: 'refusal', at: cell, avoid: () => jo.current });
    };
    if (row === JO[0] && column === JO[1]) refuse('Jo is already there.');
    else if (row === JO[0]) refuse('Jo is already in this row.');
    else if (column === JO[1]) refuse('Jo is already in this column.');
    else setSeat([row, column]);
  };
  return (
    <>
      <Screen variant="centered">
        <div ref={board}>
          <Grid
            aria-label="Office"
            rows={ROWS.length}
            columns={COLUMNS.length}
            active={active}
            onActiveChange={setActive}
          >
            {ROWS.flatMap(row =>
              COLUMNS.map(column => {
                const isJo = row === JO[0] && column === JO[1];
                const isRefused =
                  isShown && row === refused?.[0] && column === refused[1];
                const isSeat = row === seat?.[0] && column === seat[1];
                return (
                  <GridCell
                    key={`${row}-${column}`}
                    row={row}
                    column={column}
                    aria-label={`Row ${row}, seat ${column}${isJo ? ', Jo' : ''}${isSeat ? ', you' : ''}`}
                    onPress={() =>
                      sit(
                        [row, column],
                        board.current!.querySelector(
                          `[data-seat="${row}-${column}"]`,
                        ),
                      )
                    }
                  >
                    <span
                      data-seat={`${row}-${column}`}
                      className={`flex size-[calc(var(--px)*32)] items-center justify-center text-(--bui-text-bright) ${
                        (row + column) % 2
                          ? 'bg-(--bui-surface-shade)'
                          : 'bg-(--bui-surface-light)'
                      }`}
                    >
                      {isJo && <span ref={jo}>Jo</span>}
                      {isSeat && 'You'}
                      {isRefused && !isJo && (
                        <span aria-hidden className="text-(--bui-danger-light)">
                          ×
                        </span>
                      )}
                    </span>
                  </GridCell>
                );
              }),
            )}
          </Grid>
        </div>
        <Legend
          keys={[
            ['↑↓', 'row'],
            ['←→', 'seat'],
            ['Enter', 'sit'],
          ]}
          touch="Tap to sit"
        />
      </Screen>
      <Notification />
    </>
  );
}

/**
 * A seat on a board that can't be taken: a refusal points at the pressed
 * cell and says why, clear of who is the reason, until the player's next
 * key or tap. Put it on a `Stage`
 */
export function RefusedSeat() {
  return (
    <NotificationProvider>
      <Office />
    </NotificationProvider>
  );
}
