import { artFor } from '../assets/art';
import { CELL, CELL_HEIGHT } from '../assets/manifest';
import type { Position, SeatType } from '../lib/board';
import { isPerson } from '../lib/cast';
import { type CastId, CastIdSchema, type Incident } from '../lib/incident';
import type { BoardCut } from '../lib/office-guide';
import { emptyBoard } from '../lib/play';
import { hasCell, samePosition } from '../lib/position';
import { furnitureAt } from '../lib/rules';
import { Building } from './building';
import { ContactShadow } from './contact-shadow';
import { figureName } from './figure-name';
import { takenCells } from './mark-layout';
import { CellNotes, TAKEN_FILTER } from './marks';
import { furnitureName } from './room-signs';
import { artPx, spriteBackground } from './sprite';
import { isSeat, standOf } from './stand';
import { CELLS_AT } from './walls';

/** How wide a cut is, in stage pixels of the board */
export const cutWidth = ({ from, to }: BoardCut) =>
  (to[1] - from[1] + 1) * CELL;

/** How much of the row above is in the picture: more where a head reaches into it */
const HEADROOM = { head: 0.55, none: 0.12 };

/** What a cut takes of the board, in its stage pixels; the back wall belongs to the first row */
const partOf = (cut: BoardCut, { cast }: Incident) => {
  const { from, to, placed } = cut;
  const hasHead = cast.some(
    ({ id, character }) => isPerson(character) && placed[id]?.[0] === from[0],
  );
  const above = hasHead ? HEADROOM.head : HEADROOM.none;
  const y =
    from[0] === 1 ? 0 : CELLS_AT.y + (from[0] - 1 - above) * CELL_HEIGHT;
  return {
    x: CELLS_AT.x + (from[1] - 1) * CELL,
    y,
    width: cutWidth(cut),
    height: CELLS_AT.y + to[0] * CELL_HEIGHT - y,
  };
};

const Standing = ({
  name,
  seat = null,
  filter,
}: {
  name: ReturnType<typeof furnitureName> | ReturnType<typeof figureName>;
  seat?: SeatType | null;
  filter?: string;
}) => {
  const sprite = artFor(name);
  const stand = standOf(name, sprite.box, seat);
  const { width, height, bottom } = stand;
  return (
    <>
      <ContactShadow stand={stand} />
      <span
        className="absolute"
        style={{
          left: `calc(50% + ${artPx(-width / 2)})`,
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
          filter,
          ...spriteBackground(sprite, width),
        }}
      />
    </>
  );
};

const NOTHING_TAKEN: readonly Position[] = [];

/** A piece of a board as a picture, at the `--art` around it. Its rule says in words what it shows */
export const BoardPicture = ({
  incident,
  cut,
}: {
  incident: Incident;
  cut: BoardCut;
}) => {
  const { x, y, width, height } = partOf(cut, incident);
  const placements = new Map<CastId, Position>(
    Object.entries(cut.placed).map(([id, at]) => [CastIdSchema.parse(id), at]),
  );
  const taken = cut.dark
    ? takenCells(incident.board, { ...emptyBoard(), placements })
    : NOTHING_TAKEN;
  const shown = incident.board.cells
    .flat()
    .map(({ position }) => position)
    .filter(
      ([row, column]) =>
        row >= cut.from[0] &&
        row <= cut.to[0] &&
        column >= cut.from[1] &&
        column <= cut.to[1],
    );
  return (
    <span
      aria-hidden
      data-slot="board-cut"
      className="relative block overflow-hidden"
      style={{ width: artPx(width), height: artPx(height) }}
    >
      <span className="absolute" style={{ left: artPx(-x), top: artPx(-y) }}>
        <Building incident={incident} taken={taken} />
        {shown.map(position => {
          const [row, column] = position;
          const piece = furnitureAt(incident.board, position);
          const who = incident.cast.find(({ id }) => {
            const at = placements.get(id);
            return at && samePosition(at, position);
          });
          const seat = piece && isSeat(piece.type) ? piece.type : null;
          return (
            <span
              key={position.join()}
              className="absolute"
              style={{
                left: artPx(CELLS_AT.x + (column - 1) * CELL),
                top: artPx(CELLS_AT.y + (row - 1) * CELL_HEIGHT),
                width: artPx(CELL),
                height: artPx(CELL_HEIGHT),
              }}
            >
              {/* Day One has no piece on two cells */}
              {piece && (
                <Standing
                  name={furnitureName(piece)}
                  filter={hasCell(taken, position) ? TAKEN_FILTER : undefined}
                />
              )}
              {who && (
                <Standing
                  name={figureName(
                    who.character,
                    who.id === incident.target,
                    seat,
                  )}
                  seat={seat}
                />
              )}
              {hasCell(cut.crossed ?? [], position) && (
                <CellNotes crossed maybes={[]} />
              )}
            </span>
          );
        })}
      </span>
    </span>
  );
};
