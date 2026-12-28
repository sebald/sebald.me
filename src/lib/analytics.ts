import type { PostmortemEvent } from '@sebald/postmortem';
import type { PushbackEvent } from '@sebald/pushback';
import { track } from '@vercel/analytics';

export const PROGRESS_MILESTONES = [25, 50, 75, 100] as const;
export type ProgressMilestone = `${(typeof PROGRESS_MILESTONES)[number]}%`;

/**
 * Custom events sent to Vercel Web Analytics. Every event is recorded
 * together with the page it happened on, so properties only carry what
 * the URL doesn't (the Pro plan allows 2 per event).
 */
export interface AnalyticsEvents {
  Copy: { target: 'url' | 'code' };
  'View Markdown': undefined;
  Listen: { note: string };
  'Look At': { object: string };
  /**
   * Share of a note's narration that was actually played. Skipped parts
   * don't count, so seeking to the end doesn't send `100%`.
   */
  'Listen Progress': {
    milestone: ProgressMilestone;
    note: string;
  };
  'Outbound Link': { url: string };
  'Pushback Run': { action: 'start' | 'finish'; role: string };
  'Pushback Duel': { result: 'won' | 'lost' | 'left'; opponent: string };
  'Pushback Share': { method: 'shared' | 'saved' | 'copied' };
  'Postmortem Incident': {
    action: 'start' | 'hint' | 'reject' | 'resolve';
    incident: string;
  };
  'Postmortem Solve': { severity: string; hints: number };
  'Postmortem Onboarding': { action: 'finish' | 'skip' };
  'Postmortem Share': { method: 'shared' | 'copied' };
  /**
   * `note` repeats the page URL on purpose: it lets the dashboard break
   * the event down across all notes in one list. Uses both property slots.
   */
  'Read Progress': {
    milestone: ProgressMilestone | 'read';
    note: string;
  };
}

export type AnalyticsEventName = keyof AnalyticsEvents;

export type SimpleAnalyticsEventName = {
  [Name in AnalyticsEventName]: AnalyticsEvents[Name] extends undefined
    ? Name
    : never;
}[AnalyticsEventName];

export const trackEvent = <Name extends AnalyticsEventName>(
  name: Name,
  ...[properties]: AnalyticsEvents[Name] extends undefined
    ? []
    : [AnalyticsEvents[Name]]
) => track(name, properties);

export type AnalyticsCall = {
  [Name in AnalyticsEventName]: AnalyticsEvents[Name] extends undefined
    ? [Name]
    : [Name, AnalyticsEvents[Name]];
}[AnalyticsEventName];

/**
 * The few of Pushback's events worth a custom event, in two properties
 * each; the rest (screens, pauses, mode switches) stay in the game
 */
export const pushbackAnalytics = (
  event: PushbackEvent,
): AnalyticsCall | null => {
  switch (event.type) {
    case 'run:start':
      return ['Pushback Run', { action: 'start', role: event.role }];
    case 'run:finish':
      return ['Pushback Run', { action: 'finish', role: event.role }];
    case 'duel:end':
      return [
        'Pushback Duel',
        { result: event.result, opponent: event.opponent },
      ];
    case 'duel:leave':
      return ['Pushback Duel', { result: 'left', opponent: event.opponent }];
    case 'result:share':
      return ['Pushback Share', { method: event.method }];
    default:
      return null;
  }
};

export const trackPushback = (event: PushbackEvent) => {
  const call = pushbackAnalytics(event);
  if (call) track(call[0], call[1]);
};

/**
 * The few of Postmortem's events worth a custom event. A resolve is split
 * in two, which incident and how it went, to stay within two properties
 */
export const postmortemAnalytics = (
  event: PostmortemEvent,
): AnalyticsCall[] => {
  switch (event.type) {
    case 'incident:start':
      return [
        ['Postmortem Incident', { action: 'start', incident: event.incident }],
      ];
    case 'hint:use':
      return [
        ['Postmortem Incident', { action: 'hint', incident: event.incident }],
      ];
    case 'postmortem:reject':
      return [
        ['Postmortem Incident', { action: 'reject', incident: event.incident }],
      ];
    case 'incident:resolve':
      return [
        [
          'Postmortem Incident',
          { action: 'resolve', incident: event.incident },
        ],
        ['Postmortem Solve', { severity: event.severity, hints: event.hints }],
      ];
    case 'onboarding:finish':
      return [['Postmortem Onboarding', { action: 'finish' }]];
    case 'onboarding:skip':
      return [['Postmortem Onboarding', { action: 'skip' }]];
    case 'result:share':
      return [['Postmortem Share', { method: event.method }]];
    default:
      return [];
  }
};

export const trackPostmortem = (event: PostmortemEvent) => {
  for (const [name, properties] of postmortemAnalytics(event))
    track(name, properties);
};

export const isOutboundUrl = (url: URL, origin: string) =>
  (url.protocol === 'https:' || url.protocol === 'http:') &&
  url.origin !== origin;

/**
 * Seconds of media that were played, from `HTMLMediaElement.played`. The
 * browser merges overlapping ranges, so listening twice counts once.
 */
export const playedSeconds = (
  played: Pick<TimeRanges, 'length' | 'start' | 'end'>,
) => {
  let total = 0;
  for (let i = 0; i < played.length; i++) {
    total += played.end(i) - played.start(i);
  }
  return total;
};

export const createVisibleClock = (now: number, visible: boolean) => {
  let total = 0;
  let since: number | undefined = visible ? now : undefined;

  return {
    setVisible: (visible: boolean, now: number) => {
      if (visible) {
        since ??= now;
      } else if (since !== undefined) {
        total += now - since;
        since = undefined;
      }
    },
    elapsed: (now: number) => total + (since === undefined ? 0 : now - since),
  };
};
