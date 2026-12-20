import type { Verdict } from './engine';
import type { CastId, Incident } from './incident';

const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Why a postmortem is sent back, quoting the statement the board breaks
 * or the rule the named suspect fails, word for word. Null when it is not
 * rejected
 */
export const rejectionText = (
  incident: Incident,
  verdict: Verdict,
): string | null => {
  if (verdict.kind !== 'rejected') return null;
  const { because } = verdict;
  if (because.kind === 'clue')
    return `Rejected: the board breaks “${incident.clues[because.clue]!.text}”`;
  return `Rejected: ${capital(nameOf(incident, because.suspect))} was not alone with ${nameOf(incident, incident.target)}.`;
};

/** A run's time as the postmortem card shows it: `4:07`, `1:02:30` */
export const formatTime = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
};
