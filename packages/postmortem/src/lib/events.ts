import type { IncidentId, Severity } from './incident';
import type { Save } from './save';

/** The name of the DOM event, its `detail` the `PostmortemEvent` */
export const POSTMORTEM_EVENT = 'postmortem:event';

export type ScreenName =
  | 'title'
  | 'incidents'
  | 'briefing'
  | 'board'
  | 'result'
  /** The open fridge, once every incident is resolved */
  | 'closing'
  /** Views over another screen */
  | 'how'
  | 'options'
  | 'pause';

export interface IncidentInfo {
  incident: IncidentId;
  severity: Severity;
}

export type PostmortemEvent =
  /** The game is on screen; `returning` when the save has progress */
  | { type: 'game:open'; returning: boolean }
  | { type: 'screen'; name: ScreenName }
  /** `replay` when the incident was resolved before */
  | ({ type: 'incident:start'; replay: boolean } & IncidentInfo)
  /** Counted once per hint, however many of its pictures are shown */
  | ({ type: 'hint:use'; hints: number } & IncidentInfo)
  /** Someone named who was not the culprit; a board that does not fit is never sent back */
  | ({ type: 'postmortem:reject'; reason: 'culprit' } & IncidentInfo)
  /** A full board that does not fit, counted once per arrangement */
  | ({ type: 'board:miss'; misses: number } & IncidentInfo)
  | ({
      type: 'incident:resolve';
      timeMs: number;
      hints: number;
      rejected: number;
      misses: number;
    } & IncidentInfo)
  | { type: 'onboarding:finish' }
  | { type: 'onboarding:skip' }
  | ({ type: 'result:share'; method: 'shared' | 'copied' } & IncidentInfo)
  /** The save erased, with how many incidents it held in progress and resolved */
  | { type: 'save:erase'; running: number; resolved: number };

export type PostmortemEventType = PostmortemEvent['type'];

export const saveErased = ({ incidents }: Save): PostmortemEvent => {
  const held = Object.values(incidents);
  return {
    type: 'save:erase',
    running: held.filter(incident => incident?.current).length,
    resolved: held.filter(incident => incident?.best).length,
  };
};
