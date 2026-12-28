import { FURNITURE, type FurnitureType } from './board';
import type { Clue, Incident } from './incident';
import { namesSubject, nameOf, capital } from './named';
import { roomOf } from './rules';

/** The spec: one sentence, under 70 characters */
export const STATEMENT_LENGTH = 70;

const COUNTS = ['', 'one', 'two', 'three'] as const;

const PREPOSITION = /^(by|at|near|on|in|under|beside|next to|along|against)\b/;

const isOneOfMany = (incident: Incident, type: FurnitureType) =>
  incident.board.furniture.filter(p => p.type === type).length > 1;

/** "the printer" when the board has one, "a plant" when it has more */
const piece = (incident: Incident, type: FurnitureType) => {
  const { name } = FURNITURE[type];
  if (isOneOfMany(incident, type))
    return `${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}`;
  return `the ${name}`;
};

/** A row or column name as it reads after "was": "in the top row", "in the first column" */
const linePhrase = (name: string) =>
  PREPOSITION.test(name) ? name : `in ${name}`;

/** The fixed phrase a statement of this clue must contain, names filled in, without the subject in front */
const phraseOf = (incident: Incident, clue: Clue): string => {
  const subject = incident.cast.find(member => member.id === clue.subject)!;
  switch (clue.type) {
    case 'inRoom':
      return `was in the ${roomOf(incident.board, clue.room).name}`;
    case 'notInRoom':
      return `was not in the ${roomOf(incident.board, clue.room).name}`;
    case 'onFurniture':
      return `was ${subject.character === 'leni' ? 'curled up' : 'sitting'} on ${piece(incident, clue.furniture)}`;
    case 'rowOrColumn': {
      const names =
        clue.axis === 'row'
          ? incident.board.rowNames
          : incident.board.columnNames;
      return `was ${linePhrase(names[clue.index - 1]!)}`;
    }
    case 'byWindow':
      return incident.board.cells.flat().filter(cell => cell.window).length > 1
        ? 'was by a window'
        : 'was by the window';
    case 'besideFurniture':
      return `was beside ${piece(incident, clue.furniture)}`;
    case 'notBesideFurniture':
      return isOneOfMany(incident, clue.furniture)
        ? `was not beside any ${FURNITURE[clue.furniture].name}`
        : `was not beside ${piece(incident, clue.furniture)}`;
    case 'roomCount': {
      const { name } = roomOf(incident.board, clue.room);
      return clue.count === 0
        ? `None of the cast was in the ${name}`
        : `Exactly ${COUNTS[clue.count]} of the cast ${clue.count > 1 ? 'were' : 'was'} in the ${name}`;
    }
    case 'alone':
      return clue.room === null
        ? 'was alone in a room'
        : `had the ${roomOf(incident.board, clue.room).name} to themselves`;
    case 'sameRoomAs':
      return `was in the same room as ${nameOf(incident, clue.other)}`;
    case 'differentRoomFrom':
      return `was not in the same room as ${nameOf(incident, clue.other)}`;
    case 'besidePerson':
      return `was beside ${nameOf(incident, clue.other)}`;
    case 'relativePosition': {
      const other = nameOf(incident, clue.other);
      const { direction } = clue;
      return direction === 'above' || direction === 'below'
        ? `was in the row just ${direction} ${other}’s`
        : `was in the column just ${direction} of ${other}’s`;
    }
    case 'aloneWith':
      return `was alone with ${nameOf(incident, clue.other)}`;
  }
};

export const draftStatement = (incident: Incident, clue: Clue): string => {
  const phrase = phraseOf(incident, clue);
  return namesSubject(clue)
    ? `${capital(nameOf(incident, clue.subject))} ${phrase}.`
    : `${phrase}.`;
};

/** What is wrong with a statement's wording, or null when it says its clue */
export const statementFault = (
  incident: Incident,
  clue: Clue,
): string | null => {
  const text = clue.text.toLowerCase();
  if (clue.text.length >= STATEMENT_LENGTH)
    return `"${clue.text}" is ${clue.text.length} characters, it must stay under ${STATEMENT_LENGTH} characters`;
  const phrase = phraseOf(incident, clue);
  if (!text.includes(phrase.toLowerCase()))
    return `"${clue.text}" needs "${phrase}"`;
  const subject = nameOf(incident, clue.subject);
  if (
    namesSubject(clue) &&
    !text.includes(`${subject} ${phrase}`.toLowerCase())
  )
    return `"${clue.text}" does not name ${subject}`;
  return null;
};
