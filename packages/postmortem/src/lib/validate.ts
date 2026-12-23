import { FURNITURE, type Position } from './board';
import { byRoster } from './cast';
import type { CastId, Clue, ClueType, Incident } from './incident';
import { statementFault } from './phrases';
import { rateRecord } from './rating';
import {
  clueStatus,
  culpritOf,
  culpritRuleStatus,
  refusingAt,
  roomAt,
} from './rules';
import { findSolutions } from './solutions';
import { solveFrom } from './solver';

const GIVEAWAY_TYPES: readonly ClueType[] = [
  'aloneWith',
  'sameRoomAs',
  'besidePerson',
  'alone',
  'roomCount',
];

const at = ([row, column]: Position) => `[${row}, ${column}]`;

const solutionFaults = (incident: Incident): string[] => {
  const { solution } = incident;
  const faults: string[] = [];
  for (const [id, position] of solution) {
    const blocking = refusingAt(incident, id, position);
    if (blocking)
      faults.push(
        `solution: ${id} at ${at(position)} is on a ${FURNITURE[blocking].name}`,
      );
  }
  for (const [axis, index] of [
    ['row', 0],
    ['column', 1],
  ] as const) {
    const lines = [...solution.values()].map(position => position[index]);
    for (const line of new Set(lines))
      if (lines.filter(other => other === line).length > 1)
        faults.push(`solution: ${axis} ${line} holds more than one person`);
  }
  incident.clues.forEach((clue, i) => {
    if (clueStatus(incident, clue, solution) === 'broken')
      faults.push(`solution: breaks clues[${i}] "${clue.text}"`);
  });
  if (culpritRuleStatus(incident, solution) === 'broken')
    faults.push('solution: the target is not alone with exactly one suspect');
  return faults;
};

/** A room count's statement leaves its subject unnamed ("None of the cast was in the kitchen") */
export const namesSubject = (clue: Clue, id: CastId) =>
  clue.subject === id && clue.type !== 'roomCount';

/** One order for every incident, so the cast row gives nothing away */
const inRosterOrder = ({ cast, target }: Incident) =>
  cast.every(
    (member, i) =>
      i === 0 ||
      (cast[i - 1]!.id !== target &&
        (member.id === target ||
          byRoster(cast[i - 1]!.character, member.character) < 0)),
  );

export const givesCulpritAway = (incident: Incident, clue: Clue) => {
  const { board, solution, target } = incident;
  if (!GIVEAWAY_TYPES.includes(clue.type)) return false;
  const targetRoom = roomAt(board, solution.get(target)!);
  if (clue.subject === target) return true;
  if ('other' in clue && clue.other === target) return true;
  if ('room' in clue && clue.room !== null) return clue.room === targetRoom;
  return roomAt(board, solution.get(clue.subject)!) === targetRoom;
};

/**
 * Whether an incident is a sound puzzle: the stored solution follows
 * every rule, it is the only one, its culprit is the stored one, and the
 * statements are fair. Empty when it is. How it solves is a question of
 * its own: `playability`, and `validate` for the shipped incidents
 */
export const soundness = (incident: Incident): readonly string[] => {
  const faults = solutionFaults(incident);
  if (faults.length === 0) {
    const culprit = culpritOf(incident, incident.solution);
    if (culprit !== incident.culprit)
      faults.push(
        `culprit: ${culprit} is alone with the target, not ${incident.culprit}`,
      );
    if (findSolutions(incident, 2).length > 1)
      faults.push('clues: the puzzle has more than one solution');
  }
  if (!inRosterOrder(incident))
    faults.push('cast: is not in the order of the roster, the target last');
  for (const { id } of incident.cast) {
    const count = incident.clues.filter(clue => clue.subject === id).length;
    if (count === 0) faults.push(`clues: ${id} has no statement`);
    if (count > 2)
      faults.push(`clues: ${id} has ${count} statements, at most 2`);
    if (count > 0 && !incident.clues.some(clue => namesSubject(clue, id)))
      faults.push(
        `clues: ${id}'s only statement is a room count, which does not name them`,
      );
  }
  incident.clues.forEach((clue, i) => {
    const wording = statementFault(incident, clue);
    if (wording) faults.push(`clues[${i}]: ${wording}`);
    if (givesCulpritAway(incident, clue))
      faults.push(`clues[${i}]: gives the culprit rule away`);
  });
  return faults;
};

/** `soundness`, and the step solver finishes it with the rating it is filed under */
export const validate = (incident: Incident): readonly string[] => {
  const faults = [...soundness(incident)];
  // Against a wrong solution, how it solves says nothing
  if (solutionFaults(incident).length > 0) return faults;
  const record = solveFrom(incident, new Map());
  if (!record.solved)
    return [...faults, 'clues: the step solver gets stuck, it needs guessing'];
  const { severity } = rateRecord(incident, record);
  return severity === incident.severity
    ? faults
    : [
        ...faults,
        `severity: rates ${severity}, the file says ${incident.severity}`,
      ];
};
