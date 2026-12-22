import { FURNITURE, type FurnitureType } from './board';
import type { CastId, Clue, Incident } from './incident';

/** The spec: one sentence, under 70 characters */
export const STATEMENT_LENGTH = 70;

const COUNTS = ['Nobody', 'one', 'two', 'three'] as const;

const PREPOSITION = /^(by|at|near|on|in|under|beside|next to|along|against)\b/;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

const isOneOfMany = (incident: Incident, type: FurnitureType) =>
  incident.board.furniture.filter(p => p.type === type).length > 1;

/** "the printer" when the board has one, "a plant" when it has more */
const piece = (incident: Incident, type: FurnitureType) => {
  const { name } = FURNITURE[type];
  if (isOneOfMany(incident, type))
    return `${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}`;
  return `the ${name}`;
};

const roomName = (incident: Incident, id: string) =>
  incident.board.rooms.find(room => room.id === id)!.name;

/** A row or column name as it reads after "was": "in the back row", "by the left wall" */
export const linePhrase = (name: string) =>
  PREPOSITION.test(name) ? name : `in ${name}`;

/**
 * The fixed phrases a statement of this clue must contain, names filled
 * in, without the subject in front. The first is the generator's draft;
 * the others are the wording from before 2026-12-22, allowed until the
 * shipped texts have changed
 */
export const phrasesOf = (incident: Incident, clue: Clue): string[] => {
  const subject = incident.cast.find(member => member.id === clue.subject)!;
  switch (clue.type) {
    case 'inRoom':
      return [`was in the ${roomName(incident, clue.room)}`];
    case 'notInRoom':
      return [`was not in the ${roomName(incident, clue.room)}`];
    case 'onFurniture':
      return [
        `was ${subject.character === 'leni' ? 'curled up' : 'sitting'} on ${piece(incident, clue.furniture)}`,
      ];
    case 'rowOrColumn': {
      const names =
        clue.axis === 'row'
          ? incident.board.rowNames
          : incident.board.columnNames;
      return [`was ${linePhrase(names[clue.index - 1]!)}`];
    }
    case 'byWindow':
      return incident.board.cells.flat().filter(cell => cell.window).length > 1
        ? ['was by a window', 'was by the window']
        : ['was by the window'];
    case 'besideFurniture':
      return [
        `was beside ${piece(incident, clue.furniture)}`,
        `was right next to ${piece(incident, clue.furniture)}`,
      ];
    case 'notBesideFurniture':
      return isOneOfMany(incident, clue.furniture)
        ? [
            `was not beside any ${FURNITURE[clue.furniture].name}`,
            `was not beside ${piece(incident, clue.furniture)}`,
          ]
        : [`was not beside ${piece(incident, clue.furniture)}`];
    case 'roomCount': {
      const room = roomName(incident, clue.room);
      if (clue.count === 0)
        return [
          `None of the cast was in the ${room}`,
          `Nobody was in the ${room}`,
        ];
      const many = clue.count > 1;
      return [
        `Exactly ${COUNTS[clue.count]} of the cast ${many ? 'were' : 'was'} in the ${room}`,
        `Exactly ${COUNTS[clue.count]} ${many ? 'people were' : 'person was'} in the ${room}`,
      ];
    }
    case 'alone':
      return [
        clue.room === null
          ? 'was alone in a room'
          : `had the ${roomName(incident, clue.room)} to themselves`,
      ];
    case 'sameRoomAs':
      return [`was in the same room as ${nameOf(incident, clue.other)}`];
    case 'differentRoomFrom':
      return [`was not in the same room as ${nameOf(incident, clue.other)}`];
    case 'besidePerson':
      return [
        `was beside ${nameOf(incident, clue.other)}`,
        `was right next to ${nameOf(incident, clue.other)}`,
      ];
    case 'relativePosition': {
      const other = nameOf(incident, clue.other);
      const { direction } = clue;
      return direction === 'above' || direction === 'below'
        ? [
            `was in the row just ${direction} ${other}’s`,
            `was exactly one row ${direction} ${other}`,
          ]
        : [
            `was in the column just ${direction} of ${other}’s`,
            `was exactly one column ${direction} of ${other}`,
          ];
    }
    case 'aloneWith':
      return [`was alone with ${nameOf(incident, clue.other)}`];
  }
};

/** Whether the statement is about someone, or about a room (a room count) */
const namesSubject = (clue: Clue) => clue.type !== 'roomCount';

export const draftStatement = (incident: Incident, clue: Clue): string => {
  const [phrase] = phrasesOf(incident, clue);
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
  const phrases = phrasesOf(incident, clue);
  if (!phrases.some(phrase => text.includes(phrase.toLowerCase())))
    return `"${clue.text}" needs one of ${phrases.map(p => `"${p}"`).join(', ')}`;
  const subject = nameOf(incident, clue.subject);
  const said = (phrase: string) =>
    text.includes(`${subject} ${phrase}`.toLowerCase());
  if (namesSubject(clue) && !phrases.some(said))
    return `"${clue.text}" does not name ${subject}`;
  return null;
};
