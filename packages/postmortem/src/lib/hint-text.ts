import type { Position } from './board';
import type { Incident } from './incident';
import { litText } from './press';
import { samePosition } from './rules';
import type { Picture, ShownHint } from './shown-hint';

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const isWhatIf = ({ could }: Picture) => could.some(({ assumed }) => assumed);

/** What would end up empty in the picture of a “what if”: the lit cells nobody stands on in it */
export const emptiedIn = (
  _hint: ShownHint,
  picture: Picture,
): readonly Position[] =>
  isWhatIf(picture)
    ? picture.lit.filter(
        cell => !picture.could.some(({ cells }) => has(cells, cell)),
      )
    : [];

/** The picture for a screen reader, whose “here” and “these cells” nobody sees: who could be where, and where the X goes */
export const pictureText = (
  incident: Incident,
  hint: ShownHint,
  picture: Picture,
): string => {
  const { rowNames, columnNames } = incident.board;
  const nameOf = (id: string) =>
    incident.cast.find(member => member.id === id)!.name;
  const list = (cells: readonly Position[]) =>
    cells
      .map(
        ([row, column]) => `${rowNames[row - 1]}, ${columnNames[column - 1]}`,
      )
      .join('; ');
  const emptied = emptiedIn(hint, picture);
  const { could, out } = picture;
  const isPlain = could.length === 0 && !out;
  return [
    picture.text,
    ...could.map(({ member, cells }) => `${nameOf(member)}: ${list(cells)}.`),
    // In a “what if” the X lies on the person it is about
    out &&
      !isWhatIf(picture) &&
      `${out.member === null ? 'X' : `Not ${nameOf(out.member)}`}: ${list(out.cells)}.`,
    emptied.length > 0 && litText(incident, emptied),
    isPlain && litText(incident, picture.lit),
  ]
    .filter(Boolean)
    .join(' ');
};
