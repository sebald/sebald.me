import type { Position } from './board';
import { accuse } from './engine';
import type { CastId, Incident } from './incident';
import type { BoardState } from './play';
import { missesCount } from './progress';
import { culpritOf, roomAt } from './rules';

/** What a board says about itself: `open` until everyone has a place */
export type BoardCheck = 'open' | 'wrong' | 'fits';

export const checkBoard = (
  incident: Incident,
  board: BoardState,
): BoardCheck => {
  if (board.placements.size < incident.cast.length) return 'open';
  return incident.suspects.some(
    ({ id }) => accuse({ incident, board, suspect: id }).kind === 'resolved',
  )
    ? 'fits'
    : 'wrong';
};

/** Pointing at someone once everything fits; the target is no answer */
export const answerBy = (
  incident: Incident,
  board: BoardState,
  member: CastId,
): 'right' | 'wrong' | null => {
  if (member === incident.target) return null;
  return culpritOf(incident, board.placements) === member ? 'right' : 'wrong';
};

/** The room the culprit and the target share */
export const crimeRoom = (
  incident: Incident,
  board: BoardState,
): readonly Position[] => {
  const at = board.placements.get(incident.target);
  if (!at) return [];
  const id = roomAt(incident.board, at);
  return incident.board.rooms.find(room => room.id === id)!.cells;
};

const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What the player is after, on show from the first move */
export const goalText = (incident: Incident) =>
  `Who was alone with ${nameOf(incident, incident.target)}?`;

/**
 * Never what is wrong, nor how much: that is what a hint is for. It says
 * the board is counted, so the result card holds no surprise
 */
export const wrongText = (incident: Incident) =>
  `Everyone has a place, but something doesn’t fit yet.${missesCount(incident.id) ? ' I’ve noted it on the card.' : ''}`;

export const questionText = (incident: Incident) =>
  `Everything fits! So who was alone with ${nameOf(incident, incident.target)}?`;

/** Always true: on a board that fits, only the culprit shares the target's room */
export const deniedText = (incident: Incident, member: CastId) =>
  `Not ${nameOf(incident, member)}. ${capital(nameOf(incident, incident.target))} was in another room. Look again!`;

export const namedText = (incident: Incident, culprit: CastId) =>
  `${capital(nameOf(incident, culprit))}! Alone with ${nameOf(incident, incident.target)} the whole time.`;
