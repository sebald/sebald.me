import type { Incident } from './incident';
import { hintsCount } from './progress';
import type { Run } from './save';
import { formatTime } from './verdict';

const LINK = 'sebald.me/lab/postmortem';

const hintWords = (hints: number) =>
  hints === 0 ? 'no hints' : hints === 1 ? '1 hint' : `${hints} hints`;

/**
 * The result handed on, without spoilers: the incident, its severity,
 * the time and, where they count, the hints. Never the culprit, and not
 * the rejections, which would hint at the suspects
 */
export const shareText = (incident: Incident, run: Run): string => {
  const hints = hintsCount(incident.id) ? ` with ${hintWords(run.hints)}` : '';
  return `Postmortem ${incident.id} ${incident.title}, ${incident.severity}, resolved in ${formatTime(run.timeMs)}${hints}\n${LINK}`;
};
