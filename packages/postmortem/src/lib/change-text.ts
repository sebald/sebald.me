import type { Position } from './board';
import type { CastId, Incident } from './incident';
import type { BoardState } from './play';
import { placeLabel, sentenceName } from './press';
import { samePosition } from './rules';

const only = (cells: readonly Position[], others: readonly Position[]) =>
  cells.filter(cell => !others.some(other => samePosition(other, cell)));

/** How many statements a placement ticked off, for a screen reader, or null */
export const tickedText = (
  before: BoardState,
  now: BoardState,
): string | null => {
  const count = now.ticked.size - before.ticked.size;
  if (count <= 0) return null;
  return `${count} ${count === 1 ? 'statement' : 'statements'} ticked.`;
};

/**
 * What is different on the board now, for a screen reader: after Undo and
 * Redo, and after a move made by hand. Someone placed or taken off is all
 * it says of that move, not the notes that went or came with them
 */
export const changeText = (
  incident: Incident,
  before: BoardState,
  now: BoardState,
): string => {
  const nameOf = (id: CastId) =>
    incident.cast.find(member => member.id === id)!.name;
  const at = (cell: Position) => placeLabel(incident, cell);

  const moved = incident.cast.flatMap(({ id, name }) => {
    const from = before.placements.get(id);
    const to = now.placements.get(id);
    if (!to) return from ? [`${sentenceName(name)} is not placed.`] : [];
    return from && samePosition(from, to)
      ? []
      : [`${sentenceName(name)} is back: ${at(to)}.`];
  });
  if (moved.length > 0) return moved.join(' ');

  const gone = only(before.crossed, now.crossed);
  const added = only(now.crossed, before.crossed);
  // By hand it is always one: several at once are a hint's
  if (gone.length > 1) return 'The hint’s X are gone.';
  if (added.length > 1) return 'The hint’s X are back.';

  const marksOf = (board: BoardState, id: CastId) => board.marks.get(id) ?? [];
  return [
    ...gone.map(cell => `No X: ${at(cell)}.`),
    ...added.map(cell => `X: ${at(cell)}.`),
    ...incident.cast.flatMap(({ id }) => [
      ...only(marksOf(before, id), marksOf(now, id)).map(
        cell => `No maybe for ${nameOf(id)}: ${at(cell)}.`,
      ),
      ...only(marksOf(now, id), marksOf(before, id)).map(
        cell => `Maybe ${nameOf(id)}: ${at(cell)}.`,
      ),
    ]),
    ...incident.clues.flatMap(({ text }, clue) => {
      const ticked = now.ticked.has(clue);
      if (ticked === before.ticked.has(clue)) return [];
      return [`${ticked ? 'Ticked' : 'Unticked'}: ${text}`];
    }),
  ].join(' ');
};
