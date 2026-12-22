'use client';

import { Grid, GridCell, type GridPosition, usePixels } from '@sebald/blip-ui';
import { type CSSProperties, useEffect, useMemo, useRef } from 'react';

import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';
import { CELL, CELL_HEIGHT, TALL_CELL, TARGET_POSES } from '../assets/manifest';
import {
  FURNITURE,
  type Furniture,
  type Position,
  type SeatType,
} from '../lib/board';
import { type CharacterId, isPerson } from '../lib/cast';
import { solutionAt } from '../lib/cheats';
import type { CastId, CastMember, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cellLabel } from '../lib/press';
import { blockingAt, furnitureAt, samePosition } from '../lib/rules';
import { Building } from './building';
import { shortName } from './cast';
import { type Shaker, takenCells } from './mark-layout';
import {
  CellNotes,
  FloorLight,
  FloorMark,
  POINTED_LINE,
  SELECTED_LINE,
  TAKEN_FILTER,
} from './marks';
import {
  artPx,
  artUnit,
  spriteBackground,
  useArtPixel,
  useOnDevicePixels,
} from './sprite';
import { isSeat, type Stand, standOf } from './stand';
import { cn } from './styles.utils';
import { buildingSize, CELLS_AT, floorDepth } from './walls';

interface FloorPlanProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** Cells a hint or the ghost points at */
  lit: readonly Position[];
  /** The place the statement looked at names */
  light: readonly Position[];
  /** Figures a name in a statement or a face in the cast row points at */
  pointed: readonly CastId[];
  /** Every placed figure wears its name, not only the selected one */
  allNames: boolean;
  /** The figure the player just placed: it drops in where it stands */
  landed: CastId | null;
  /** What said no to the last press, `press` a number of its own for each, so a second no shakes again */
  shaking: (Shaker & { press: number }) | null;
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
        left: `calc(50% + ${artPx(1 - stand.shadow.width / 2)})`,
        bottom: artPx(stand.bottom - stand.shadow.height / 2),
        width: artPx(stand.shadow.width),
        height: artPx(stand.shadow.height),
      }}
    />
  );

// Not by a translate class: the animations move `translate` themselves
const centred = (width: number) => `calc(50% + ${artPx(-width / 2)})`;

const SHAKE = 'animate-refuse motion-reduce:animate-none';

/**
 * A piece of furniture, standing on its cell and as tall as it is: it may
 * reach into the cell above. A two-cell piece is drawn once, from the
 * last of its cells, which comes after the other one and would cover it
 */
const FurnitureArt = ({
  piece,
  position,
  dark,
  shake,
}: {
  piece: Furniture;
  position: Position;
  /** Every cell it stands on is taken */
  dark: boolean;
  /** The press it refuses, or null */
  shake: number | null;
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
        key={shake}
        className={cn('absolute', shake !== null && SHAKE)}
        style={{
          left: centred(width),
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
          filter: dark ? TAKEN_FILTER : undefined,
          ...spriteBackground(sprite, width),
        }}
      />
    </span>
  );
};

/**
 * Someone on the board: their painted figure, sitting on a seat and
 * standing anywhere else, feet on the cell's bottom edge; a target object
 * its own painting; the tag where there is no art yet. A line around
 * it says who is selected or pointed at. One just placed drops in with a
 * bounce, its box moved whatever art is in it. A person touches down in a
 * picture of its own for one step of the drop, and Leni in a second one
 * instead of the bounce. An idle figure stands still: players
 * found a bob every few seconds annoying (#441); the sprite's own box
 * inside is where a character's idle frames go once the art has them
 */
const Figure = ({
  member,
  tag,
  isTarget,
  seat,
  selected,
  pointed,
  landing,
  shake,
}: {
  member: CastMember;
  tag: string | undefined;
  /** A person target has a pose of its own, on a seat and on the floor */
  isTarget: boolean;
  /** What they sit on; standing without one */
  seat: SeatType | null;
  selected: boolean;
  pointed: boolean;
  landing: boolean;
  /** The press they refuse, or null */
  shake: number | null;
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
  const pose = seat ? 'sitting' : 'standing';
  const lands = landing && shake === null && !name.startsWith('target');
  const touchdown =
    lands && isPerson(character)
      ? artFor(`landing/${character}/${pose}/1`)
      : undefined;
  const settling =
    lands && character === 'leni'
      ? artFor(`landing/${character}/${pose}/2`)
      : undefined;
  const motion =
    shake !== null
      ? SHAKE
      : landing && 'animate-figure-land motion-reduce:animate-none';
  const noBounce: CSSProperties &
    Partial<Record<'--bounce' | '--bouncing-pose', string | number>> = settling
    ? { '--bounce': 0, '--bouncing-pose': 'hidden' }
    : {};
  const line: CSSProperties = {
    filter: pointed ? POINTED_LINE : selected ? SELECTED_LINE : undefined,
  };
  if (!sprite)
    return (
      <span
        key={shake}
        aria-hidden
        className={cn(
          motion,
          'relative flex size-[calc(var(--px)*16)] items-center justify-center rounded-full bg-(--bui-paper) text-[length:calc(var(--px)*8)] text-(--bui-paper-foreground) tall:size-[calc(var(--px)*32)] tall:text-[length:calc(var(--px)*14)]',
        )}
        style={selected || pointed ? line : undefined}
      >
        {tag}
      </span>
    );
  const stand = standOf(name, sprite.box, seat);
  const { width, height, bottom } = stand;
  return (
    <>
      <ContactShadow stand={stand} />
      <span
        key={shake}
        aria-hidden
        className={cn(
          // Its head stands in the cell above, whose presses are not its own
          'pointer-events-none absolute',
          // The cursor's frame would run across their face
          'group-focus-visible/cell:z-11 group-data-current/cell:z-11',
          motion,
        )}
        style={{
          left: centred(width),
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
          ...noBounce,
        }}
      >
        <span
          className={cn(
            'block size-full',
            touchdown && 'animate-figure-pose motion-reduce:animate-none',
          )}
        >
          <span
            className="block size-full"
            style={{ ...spriteBackground(sprite, width), ...line }}
          />
        </span>
        {touchdown && (
          <span
            className="invisible absolute inset-0 animate-figure-touchdown motion-reduce:animate-none"
            style={{ ...spriteBackground(touchdown, width), ...line }}
          />
        )}
        {settling && (
          <span
            className="invisible absolute inset-0 animate-figure-touchdown [animation-delay:125ms] motion-reduce:animate-none"
            style={{ ...spriteBackground(settling, width), ...line }}
          />
        )}
      </span>
    </>
  );
};

/** How wide a letter of the game's typeface is, all the same, in em */
const LETTER = 0.6;

/** Names whose letters would get too small in a cell, short on the board only */
const TAGS: Partial<Record<CharacterId, string>> = { production: 'Prod' };

/**
 * Who a figure is, along the bottom of its own cell and never past it, so
 * it covers no other cell's furniture. No word breaks: a long one
 * ("yoghurt" on a phone) makes the name's letters smaller
 */
const NameTag = ({ member }: { member: CastMember }) => {
  const name = TAGS[member.character] ?? shortName(member.name);
  const longest = Math.max(...name.split(' ').map(word => word.length));
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-12 flex justify-center overflow-hidden [--tag:calc(var(--px)*5)] tall:[--tag:calc(var(--px)*9)]"
    >
      <span
        className="max-w-full bg-(--bui-ink)/85 px-[calc(var(--px)*0.5)] text-center leading-[1.15] text-(--bui-text-bright)"
        style={{
          fontSize: `min(var(--tag), calc((${artPx(CELL)} - var(--px)) / ${longest * LETTER}))`,
        }}
      >
        {name}
      </span>
    </span>
  );
};

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

/**
 * The incident's floor plan on Blip UI's `Grid`, over its `Building`:
 * furniture and figures, a placeholder where a piece has no art yet. Each mark has its own
 * place (the spec's "Marks on the board"): the rule in the floor's light,
 * the player's notes in the cell, pointing at its edge, a person as a
 * line around the figure
 */
export const FloorPlan = ({
  incident,
  board,
  tags,
  selected,
  lit,
  light,
  pointed,
  allNames,
  landed,
  shaking,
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
  useEffect(() => {
    // A picture first asked for as someone lands would come too late
    for (const { character } of incident.cast) {
      const art = isPerson(character)
        ? artFor(`landing/${character}/standing/1`)
        : undefined;
      if (art) loadImage(art.image.src).catch(() => {});
    }
  }, [incident]);
  const castById = new Map(incident.cast.map(member => [member.id, member]));
  const taken = useMemo(
    () => takenCells(incident.board, board),
    [incident, board],
  );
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
      <Building incident={incident} taken={taken} />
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
            const depth = floorDepth(incident.board, position);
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
                // The cursor is tape, not the kit's frame
                className="group/cell after:hidden"
              >
                <span
                  data-lit={has(lit, position) || undefined}
                  onPointerEnter={who === null ? undefined : () => onLook(who)}
                  onPointerLeave={who === null ? undefined : () => onLook(null)}
                  className="relative flex items-center justify-center"
                  style={{
                    ...artUnit(art),
                    width: artPx(CELL),
                    height: artPx(CELL_HEIGHT),
                  }}
                >
                  {has(light, position) && <FloorLight depth={depth} />}
                  {has(lit, position) && (
                    <FloorMark kind="hint" depth={depth} />
                  )}
                  {/* In front of the furniture, which would hide its
                      corners; behind notes, names and the figure here */}
                  <FloorMark
                    kind="cursor"
                    depth={depth}
                    className="invisible z-10 group-focus-visible/cell:visible group-data-current/cell:visible"
                  />
                  {piece &&
                    (artFor(`furniture/${piece.type}`) ? (
                      <FurnitureArt
                        piece={piece}
                        position={position}
                        dark={piece.cells.every(at => has(taken, at))}
                        shake={
                          shaking?.kind === 'furniture' &&
                          has(piece.cells, shaking.position)
                            ? shaking.press
                            : null
                        }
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
                        {blocking
                          ? FURNITURE[piece.type].letter.toUpperCase()
                          : ''}
                      </span>
                    ))}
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
                        pointed={false}
                        landing={false}
                        shake={null}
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
                      pointed={pointed.includes(who)}
                      landing={who === landed}
                      shake={
                        shaking?.kind === 'figure' && shaking.member === who
                          ? shaking.press
                          : null
                      }
                    />
                  )}
                  {who !== null && (allNames || who === selected) && (
                    <NameTag member={castById.get(who)!} />
                  )}
                  {who === null && (crossed || maybes.length > 0) && (
                    <CellNotes crossed={crossed} maybes={maybes} tags={tags} />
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
