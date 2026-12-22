'use client';

import { Grid, GridCell, type GridPosition, usePixels } from '@sebald/blip-ui';
import { useRef } from 'react';

import { artFor } from '../assets/art';
import { CELL, TALL_CELL, TARGET_POSES } from '../assets/manifest';
import {
  FURNITURE,
  type Furniture,
  type Position,
  type SeatType,
} from '../lib/board';
import { isPerson } from '../lib/cast';
import { solutionAt } from '../lib/cheats';
import type { CastId, CastMember, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cellLabel } from '../lib/press';
import { blockingAt, furnitureAt, samePosition } from '../lib/rules';
import { Building } from './building';
import { shortName } from './cast';
import {
  artPx,
  artUnit,
  spriteBackground,
  useArtPixel,
  useOnDevicePixels,
} from './sprite';
import { isSeat, type Stand, standOf } from './stand';
import { cn } from './styles.utils';
import { buildingSize, CELLS_AT } from './walls';

interface FloorPlanProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** Cells a statement or a hint points at */
  lit: readonly Position[];
  /** Figures a name in a statement or a face in the cast row points at: their cells flash */
  flashing: readonly CastId[];
  /** Every placed figure wears its name, not only the selected one */
  allNames: boolean;
  /** The figure the player just placed: it drops in where it stands */
  landed: CastId | null;
  /** Where the solution puts everyone, faded under the player's figures (`GameProps.cheats`) */
  showSolution: boolean;
  /** The person under the pointer, or null when it leaves them */
  onLook: (member: CastId | null) => void;
  active: GridPosition;
  onActiveChange: (active: GridPosition) => void;
  onPress: (position: Position) => void;
  onLongPress: (position: Position) => void;
}

/** What a piece or a figure casts where it meets the floor, a little to the right as the light falls */
const ContactShadow = ({ stand }: { stand: Stand }) =>
  stand.shadow !== null && (
    <span
      aria-hidden
      className="pointer-events-none absolute rounded-[50%] bg-[rgb(52_40_96/0.26)]"
      style={{
        left: `calc(50% + ${artPx(1 - stand.width / 2)})`,
        bottom: artPx(stand.bottom - stand.shadow),
        width: artPx(stand.width),
        height: artPx(stand.shadow * 2),
      }}
    />
  );

/**
 * A piece of furniture, standing on its cell and as tall as it is: it may
 * reach into the cell above. A two-cell piece is drawn once, from the
 * last of its cells, which comes after the other one and would cover it
 */
const FurnitureArt = ({
  piece,
  position,
}: {
  piece: Furniture;
  position: Position;
}) => {
  const [first, last] = [piece.cells[0]!, piece.cells.at(-1)!];
  const isUpright = first[0] !== last[0];
  const name =
    piece.type === 'meetingTable' && isUpright
      ? 'furniture/meetingTable-upright'
      : (`furniture/${piece.type}` as const);
  const sprite = artFor(name);
  if (!sprite || !samePosition(position, last)) return null;
  const stand = standOf(name, sprite.box);
  const { width, height, bottom } = stand;
  const span = isUpright ? 1 : piece.cells.length;
  return (
    <span
      aria-hidden
      data-slot="furniture"
      className="pointer-events-none absolute inset-y-0 right-0"
      style={{ width: artPx(span * CELL) }}
    >
      <ContactShadow stand={stand} />
      <span
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
          ...spriteBackground(sprite, width),
        }}
      />
    </span>
  );
};

/**
 * Someone on the board: their painted figure, sitting on a seat and
 * standing anywhere else, feet on the cell's bottom edge; a target object
 * its own painting; the tag where there is no art yet. The selected one
 * stands on a ring. One just placed drops in with a bounce, its box
 * moved whatever art is in it. An idle figure stands still: players
 * found a bob every few seconds annoying (#441); the sprite's own box
 * inside is where a character's idle frames go once the art has them
 */
const Figure = ({
  member,
  tag,
  isTarget,
  seat,
  selected,
  landing,
}: {
  member: CastMember;
  tag: string | undefined;
  /** A person target has a pose of its own, on a seat and on the floor */
  isTarget: boolean;
  /** What they sit on; standing without one */
  seat: SeatType | null;
  selected: boolean;
  landing: boolean;
}) => {
  const { character } = member;
  const posed =
    isTarget && character in TARGET_POSES
      ? (`target/${character as keyof typeof TARGET_POSES}` as const)
      : null;
  const name =
    posed && artFor(posed)
      ? posed
      : isPerson(character)
        ? (`token/${character}/${seat ? 'sitting' : 'standing'}` as const)
        : (`object/${character}` as const);
  const sprite = artFor(name);
  if (!sprite)
    return (
      <span
        aria-hidden
        data-selected={selected || undefined}
        className={cn(
          landing && 'animate-figure-land motion-reduce:animate-none',
          'relative flex size-[calc(var(--px)*16)] items-center justify-center rounded-full bg-(--bui-paper) text-[length:calc(var(--px)*8)] text-(--bui-paper-foreground) tall:size-[calc(var(--px)*32)] tall:text-[length:calc(var(--px)*14)]',
          'data-selected:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary)]',
        )}
      >
        {tag}
      </span>
    );
  const stand = standOf(name, sprite.box, seat);
  const { width, height, bottom } = stand;
  return (
    <>
      <ContactShadow stand={stand} />
      {selected && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] border-(length:--px) border-(--bui-primary)"
          style={{
            width: artPx(width),
            height: artPx(6),
            bottom: artPx(bottom - 2),
          }}
        />
      )}
      <span
        aria-hidden
        className={cn(
          // Its head stands in the cell above, whose presses are not its own
          'pointer-events-none absolute left-1/2 -translate-x-1/2',
          landing && 'animate-figure-land motion-reduce:animate-none',
        )}
        style={{
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
        }}
      >
        <span
          className="block size-full"
          style={spriteBackground(sprite, width)}
        />
      </span>
    </>
  );
};

/**
 * Who a figure is, along the bottom of its own cell and never past it, so
 * it covers no other cell's furniture
 */
const NameTag = ({ name }: { name: string }) => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden"
  >
    <span className="max-w-full bg-(--bui-ink)/85 px-[calc(var(--px)*0.5)] text-center text-[length:calc(var(--px)*5)] leading-[1.15] break-words text-(--bui-text-bright) tall:text-[length:calc(var(--px)*9)]">
      {name}
    </span>
  </span>
);

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

/**
 * The incident's floor plan on Blip UI's `Grid`, over its `Building`:
 * furniture and figures, a placeholder where a piece has no art yet. Rows and columns someone
 * holds are hatched, not only dimmed
 */
export const FloorPlan = ({
  incident,
  board,
  tags,
  selected,
  lit,
  flashing,
  allNames,
  landed,
  showSolution,
  onLook,
  active,
  onActiveChange,
  onPress,
  onLongPress,
}: FloorPlanProps) => {
  const { size, cells } = incident.board;
  const building = buildingSize(size);
  const art = useArtPixel(usePixels().tall ? TALL_CELL : CELL, CELL);
  const plan = useRef<HTMLDivElement>(null);
  useOnDevicePixels(plan);
  const castById = new Map(incident.cast.map(member => [member.id, member]));
  const taken = [...board.placements.values()];
  const standing = new Map(
    [...board.placements].map(([id, at]) => [`${at[0]},${at[1]}`, id]),
  );

  return (
    <div
      ref={plan}
      className="relative"
      style={{
        ...artUnit(art),
        width: artPx(building.width),
        height: artPx(building.height),
      }}
    >
      <Building incident={incident} />
      <div
        className="absolute"
        style={{ left: artPx(CELLS_AT.x), top: artPx(CELLS_AT.y) }}
      >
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
            const who = standing.get(`${row},${column}`) ?? null;
            const piece = furnitureAt(incident.board, position);
            const seat = piece && isSeat(piece.type) ? piece.type : null;
            const blocking = blockingAt(incident.board, position) !== null;
            const greyed =
              who === null &&
              !blocking &&
              taken.some(at => at[0] === row || at[1] === column);
            const crossed = has(board.crossed, position);
            const maybes = incident.cast.filter(member =>
              has(board.marks.get(member.id) ?? [], position),
            );
            const answer = showSolution
              ? solutionAt(incident, position)
              : undefined;
            return (
              <GridCell
                key={`${row}-${column}`}
                row={row}
                column={column}
                aria-label={[
                  cellLabel(incident, board, position),
                  answer && `solution: ${answer.name}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
                onPress={() => onPress(position)}
                onLongPress={() => onLongPress(position)}
                // Over what stands in the cell below and reaches into this one
                className="after:z-10"
              >
                <span
                  data-lit={has(lit, position) || undefined}
                  onPointerEnter={who === null ? undefined : () => onLook(who)}
                  onPointerLeave={who === null ? undefined : () => onLook(null)}
                  className="relative flex size-[calc(var(--art)*24)] items-center justify-center"
                  style={artUnit(art)}
                >
                  {piece &&
                    (artFor(`furniture/${piece.type}`) ? (
                      <FurnitureArt piece={piece} position={position} />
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
                        {blocking
                          ? FURNITURE[piece.type].letter.toUpperCase()
                          : ''}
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
                  {answer && (
                    <span
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center opacity-40"
                    >
                      <Figure
                        member={answer}
                        tag={tags.get(answer.id)}
                        isTarget={answer.id === incident.target}
                        seat={seat}
                        selected={false}
                        landing={false}
                      />
                    </span>
                  )}
                  {who !== null && (
                    <Figure
                      member={castById.get(who)!}
                      tag={tags.get(who)}
                      isTarget={who === incident.target}
                      seat={seat}
                      selected={who === selected}
                      landing={who === landed}
                    />
                  )}
                  {who !== null && (allNames || who === selected) && (
                    <NameTag name={shortName(castById.get(who)!.name)} />
                  )}
                  {has(lit, position) && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_0_calc(var(--px)*2)_var(--bui-info)]"
                    />
                  )}
                  {who !== null && flashing.includes(who) && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 z-10 animate-bui-blink shadow-[inset_0_0_0_calc(var(--px)*2)_var(--bui-text-bright)] [--blink-low:0] [animation-iteration-count:3] motion-reduce:animate-none"
                    />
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
      </div>
    </div>
  );
};
