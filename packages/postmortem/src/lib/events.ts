import type { IncidentId, Severity } from './incident';

/** The name of the DOM event, its `detail` the `PostmortemEvent` */
export const POSTMORTEM_EVENT = 'postmortem:event';

export type ScreenName =
  | 'title'
  | 'incidents'
  | 'briefing'
  | 'board'
  | 'result'
  /** Views over another screen */
  | 'how'
  | 'options'
  | 'pause';

export interface IncidentInfo {
  incident: IncidentId;
  severity: Severity;
}

export type PostmortemEvent =
  /** The game is on screen; `returning` when a save was there */
  | { type: 'game:open'; returning: boolean }
  | { type: 'screen'; name: ScreenName }
  /** `replay` when the incident was resolved before */
  | ({ type: 'incident:start'; replay: boolean } & IncidentInfo)
  /** Counted once per hint, however many of its levels are opened */
  | ({ type: 'hint:use'; hints: number } & IncidentInfo)
  | ({ type: 'postmortem:reject'; reason: 'clue' | 'culprit' } & IncidentInfo)
  | ({
      type: 'incident:resolve';
      timeMs: number;
      hints: number;
      rejected: number;
    } & IncidentInfo)
  | { type: 'onboarding:finish' }
  | { type: 'onboarding:skip' }
  | ({ type: 'result:share'; method: 'shared' | 'copied' } & IncidentInfo);

export type PostmortemEventType = PostmortemEvent['type'];
