import type { Position } from '../src/lib/board';
import type { CastId, Incident } from '../src/lib/incident';
import type { Because, MarkingStep } from '../src/lib/marking';
import { playability } from '../src/lib/playable';
import { refusingAt } from '../src/lib/rules';

const at = (cells: readonly Position[]) =>
  cells.map(cell => cell.join(',')).join(' | ');

const MOVES: Record<MarkingStep['move'], string> = {
  read: 'empty room',
  oneCell: 'one cell left',
  lineLock: 'line lock',
  seenByAll: 'seen by all',
  lastCells: "line's last cell",
  relation: 'room is full',
  company: 'only one fits with the target',
  pairRelation: 'two unplaced people',
  groupLock: 'group lock',
  whatIf: 'what if',
};

/** An incident's solve as a list a person can follow on the board: cells are row, column */
export const stepList = (incident: Incident): string => {
  const { board, clues, cast, solution, severity } = incident;
  const play = playability(incident);
  const name = (id: CastId) => cast.find(member => member.id === id)!.name;
  const said = (indexes: readonly number[]) =>
    indexes.length > 0
      ? ` (statement ${indexes.map(i => i + 1).join(', ')})`
      : '';
  const why = (because: Because): string => {
    switch (because.kind) {
      case 'person':
        return `${name(because.member)} can only be at ${at(because.cells)}${said(because.clues)}${because.culpritRule ? ' (culprit rule)' : ''}`;
      case 'line':
        return `${because.axis} ${because.index} has only ${at(because.cells)} left`;
      case 'company':
        return `only ${name(because.member)} still fits with the target in room ${because.room}`;
      case 'room':
        return `nobody else fits in room ${because.room}${because.clue === null ? ' (culprit rule)' : said([because.clue])}`;
      case 'pair':
        return `${name(because.member)} goes with ${name(because.partner.member)}${said([because.clue])}, who can only be at ${at(because.partner.cells)}${said(because.partner.clues)}`;
      case 'group':
        return `${because.members.map(name).join(' and ')} take ${because.axis} ${because.lines.join(' and ')}`;
      case 'whatIf':
        return `if ${name(because.member)} were at ${at([because.cell])}, it goes wrong${because.steps.length > 0 ? ` after ${because.steps.length} steps` : ''}: ${because.stuck.kind === 'line' ? `nobody could be in ${because.stuck.axis} ${because.stuck.index}` : because.stuck.kind === 'person' ? `${name(because.stuck.member)} has no cell left` : ''}`;
    }
  };
  const does = ({ marks }: MarkingStep): string => {
    switch (marks.kind) {
      case 'place':
        return `**${name(marks.member)} at ${at([marks.position])}**`;
      case 'cross':
        return `X on ${at(marks.cells)}`;
      case 'narrow':
        return `keep in mind: ${name(marks.member)} only at ${at(marks.cells)}`;
    }
  };
  const plan = Array.from({ length: board.size }, (_, r) =>
    Array.from({ length: board.size }, (_unused, c) => {
      const position: Position = [r + 1, c + 1];
      const person = [...solution].find(
        ([, where]) => where[0] === r + 1 && where[1] === c + 1,
      );
      const room = board.cells[r]![c]!.room;
      const mark = person
        ? name(person[0]).slice(0, 5)
        : refusingAt(incident, cast[0]!.id, position)
          ? '#'
          : '.';
      return `${room} ${mark}`.padEnd(8);
    }).join(''),
  );
  const steps = play.record.steps.map((step, i) => {
    const relation =
      step.technique === 'relation' && step.move !== 'relation'
        ? ', from someone placed'
        : '';
    const idle = play.needed.has(i) ? '' : ' _(not needed later)_';
    return `${i + 1}. ${why(step.because)}: ${does(step)} [${MOVES[step.move]}${relation}]${idle}`;
  });
  return [
    `## ${incident.id} ${incident.title} (${severity})`,
    '',
    `Hardest technique: ${play.hardest}. Places to start: ${play.opening}. Open next steps before each step: ${play.open.join(', ')}.`,
    '',
    '```text',
    ...plan.map(line => line.trimEnd()),
    '```',
    '',
    'Statements:',
    '',
    ...clues.map((clue, i) => `${i + 1}. ${clue.text}`),
    '',
    'Solve:',
    '',
    ...steps,
    ...(play.faults.length + play.notes.length > 0
      ? [
          '',
          ...play.faults.map(fault => `- Fault: ${fault}`),
          ...play.notes.map(note => `- Note: ${note}`),
        ]
      : []),
    '',
  ].join('\n');
};
