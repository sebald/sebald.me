import type { Position } from './board';
import type { Incident } from './incident';
import { hasCell } from './position';
import { litText } from './press';
import { type Picture, isWhatIf } from './shown-hint';

/** What would end up empty in the picture of a “what if”: the lit cells nobody stands on in it */
export const emptiedIn = (picture: Picture): readonly Position[] =>
  isWhatIf(picture)
    ? picture.lit.filter(
        cell => !picture.could.some(({ cells }) => hasCell(cells, cell)),
      )
    : [];

/** The picture for a screen reader, whose “here” and “these cells” nobody sees: who could be where, and where the X goes */
export const pictureText = (incident: Incident, picture: Picture): string => {
  const { rowNames, columnNames } = incident.board;
  const nameOf = (id: string) =>
    incident.cast.find(member => member.id === id)!.name;
  const list = (cells: readonly Position[]) =>
    cells
      .map(
        ([row, column]) => `${rowNames[row - 1]}, ${columnNames[column - 1]}`,
      )
      .join('; ');
  const emptied = emptiedIn(picture);
  const { could, here, out } = picture;
  const isPlain = could.length === 0 && !here && !out;
  return [
    picture.text,
    here && `Here: ${list([here])}.`,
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
