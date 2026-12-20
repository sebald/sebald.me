'use client';

import { Grid, GridCell, type GridPosition, usePixels } from '@sebald/blip-ui';
import type { CSSProperties } from 'react';

import { artFor } from '../assets/art';
import { CELL, TALL_CELL } from '../assets/manifest';
import { FURNITURE, type Furniture, type Position } from '../lib/board';
import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cellLabel } from '../lib/press';
import { blockingAt, furnitureAt, samePosition } from '../lib/rules';
import { px, spriteBackground } from './sprite';
import { cn } from './styles.utils';

/** Floors for a room without its tile: neighbouring rooms differ */
const FLOORS = [
  'var(--bui-surface-shade)',
  'var(--bui-neutral-shade)',
  'var(--bui-secondary-shade)',
  'var(--bui-info-shade)',
  'var(--bui-surface-light)',
  'var(--bui-paper-shade)',
];

const WALL = 'calc(var(--px) * 1) solid var(--bui-ink)';
const WINDOW = 'calc(var(--px) * 2) solid var(--bui-info)';

interface FloorPlanProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** Cells a statement or a hint points at */
  lit: readonly Position[];
  active: GridPosition;
  onActiveChange: (active: GridPosition) => void;
  onPress: (position: Position) => void;
  onLongPress: (position: Position) => void;
}

/**
 * A piece's tile on one of its cells: a two-cell piece shows the part
 * over this cell. The meeting table is painted lying across; standing
 * along a column it is turned
 */
const FurnitureArt = ({
  piece,
  position,
  cell,
}: {
  piece: Furniture;
  position: Position;
  cell: number;
}) => {
  const sprite = artFor(`furniture/${piece.type}`);
  if (!sprite) return null;
  const part = piece.cells.findIndex(at => samePosition(at, position));
  const across = piece.cells.every(([row]) => row === piece.cells[0]![0]);
  const width = cell * piece.cells.length;
  return (
    <span aria-hidden className="absolute inset-0 overflow-hidden">
      <span
        className="absolute origin-top-left"
        style={{
          width: px(width),
          height: px(cell),
          ...(across
            ? { left: px(-part * cell), top: 0 }
            : {
                left: px(cell),
                top: px(-part * cell),
                transform: 'rotate(90deg)',
              }),
          ...spriteBackground(sprite, width),
        }}
      />
    </span>
  );
};

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

/**
 * The incident's floor plan on Blip UI's `Grid`, drawn with placeholders:
 * a floor colour per room, walls where rooms meet, the windows' edge,
 * furniture by its letter, people by their tag. Rows and columns someone
 * holds are hatched, not only dimmed
 */
export const FloorPlan = ({
  incident,
  board,
  tags,
  selected,
  lit,
  active,
  onActiveChange,
  onPress,
  onLongPress,
}: FloorPlanProps) => {
  const { size, cells, rooms } = incident.board;
  const cellSize = usePixels().tall ? TALL_CELL : CELL;
  const roomById = new Map(rooms.map(room => [room.id, room]));
  const roomIndex = new Map(rooms.map((room, i) => [room.id, i]));
  const taken = [...board.placements.values()];
  const standing = new Map(
    [...board.placements].map(([id, at]) => [`${at[0]},${at[1]}`, id]),
  );

  return (
    <Grid
      aria-label="Floor plan"
      rows={size}
      columns={size}
      active={active}
      onActiveChange={onActiveChange}
    >
      {cells.flat().map(cell => {
        const position = cell.position;
        const [row, column] = position;
        const roomAt = (r: number, c: number) =>
          cells[r - 1]?.[c - 1]?.room ?? null;
        const wall = (r: number, c: number) =>
          roomAt(r, c) !== null && roomAt(r, c) !== cell.room;
        const kind = roomById.get(cell.room)?.kind;
        const floor = kind && artFor(`floor/${kind}`);
        const style: CSSProperties = {
          ...(floor
            ? spriteBackground(floor, cellSize)
            : {
                background:
                  FLOORS[(roomIndex.get(cell.room) ?? 0) % FLOORS.length],
              }),
          borderTop:
            cell.window && row === 1
              ? WINDOW
              : wall(row - 1, column)
                ? WALL
                : undefined,
          borderLeft:
            cell.window && column === 1
              ? WINDOW
              : wall(row, column - 1)
                ? WALL
                : undefined,
          borderRight: cell.window && column === size ? WINDOW : undefined,
          borderBottom: cell.window && row === size ? WINDOW : undefined,
        };
        const who = standing.get(`${row},${column}`) ?? null;
        const piece = furnitureAt(incident.board, position);
        const blocking = blockingAt(incident.board, position) !== null;
        const greyed =
          who === null &&
          !blocking &&
          taken.some(at => at[0] === row || at[1] === column);
        const crossed = has(board.crossed, position);
        const maybes = incident.cast.filter(member =>
          has(board.marks.get(member.id) ?? [], position),
        );
        return (
          <GridCell
            key={`${row}-${column}`}
            row={row}
            column={column}
            aria-label={cellLabel(incident, board, position)}
            onPress={() => onPress(position)}
            onLongPress={() => onLongPress(position)}
          >
            <span
              data-lit={has(lit, position) || undefined}
              className={cn(
                'relative flex size-[calc(var(--px)*24)] items-center justify-center tall:size-[calc(var(--px)*48)]',
                'data-lit:shadow-[inset_0_0_0_calc(var(--px)*2)_var(--bui-info)]',
              )}
              style={style}
            >
              {piece &&
                (artFor(`furniture/${piece.type}`) ? (
                  <FurnitureArt
                    piece={piece}
                    position={position}
                    cell={cellSize}
                  />
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute flex items-center justify-center text-[length:calc(var(--px)*7)] tall:text-[length:calc(var(--px)*12)]',
                      blocking
                        ? 'inset-[calc(var(--px)*3)] bg-(--bui-frame-dim) text-(--bui-text)'
                        : 'inset-x-[calc(var(--px)*5)] bottom-[calc(var(--px)*2)] h-[calc(var(--px)*6)] border-(length:--px) border-(--bui-frame-dim) tall:h-[calc(var(--px)*12)]',
                    )}
                  >
                    {blocking ? FURNITURE[piece.type].letter.toUpperCase() : ''}
                  </span>
                ))}
              {greyed && (
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[repeating-linear-gradient(45deg,var(--bui-dim)_0_calc(var(--px)*1),transparent_0_calc(var(--px)*4))] opacity-50"
                />
              )}
              {crossed && (
                <span
                  aria-hidden
                  className="relative text-[length:calc(var(--px)*14)] text-(--bui-danger-light) tall:text-[length:calc(var(--px)*28)]"
                >
                  ×
                </span>
              )}
              {who !== null && (
                <span
                  aria-hidden
                  data-selected={who === selected || undefined}
                  className={cn(
                    'relative flex size-[calc(var(--px)*16)] items-center justify-center rounded-full bg-(--bui-paper) text-[length:calc(var(--px)*8)] text-(--bui-paper-foreground) tall:size-[calc(var(--px)*32)] tall:text-[length:calc(var(--px)*14)]',
                    'data-selected:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary)]',
                  )}
                >
                  {tags.get(who)}
                </span>
              )}
              {who === null && maybes.length > 0 && (
                <span
                  aria-hidden
                  className="absolute inset-[calc(var(--px)*1)] grid grid-cols-3 grid-rows-2 text-[length:calc(var(--px)*6)] leading-none text-(--bui-text-bright) tall:text-[length:calc(var(--px)*11)]"
                >
                  {maybes.slice(0, 6).map(member => (
                    <span
                      key={member.id}
                      className="flex items-center justify-center"
                    >
                      <span className="bg-(--bui-ink)/80 px-[calc(var(--px)*0.5)]">
                        {tags.get(member.id)}
                      </span>
                    </span>
                  ))}
                </span>
              )}
            </span>
          </GridCell>
        );
      })}
    </Grid>
  );
};
