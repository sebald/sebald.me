'use client';

import {
  Actions,
  Content,
  Ledger,
  LedgerRow,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Screen,
  ScreenTitle,
  Stamp,
  stampSize,
  Title,
  Window,
  useKeys,
} from '@sebald/blip-ui';
import { useRef, useState, useSyncExternalStore } from 'react';

import { CHECKLIST } from '../lib/checklist';
import type { Incident } from '../lib/incident';
import { DAY_ONE, hintsCount } from '../lib/progress';
import type { Run } from '../lib/save';
import { shareText } from '../lib/share';
import { formatTime } from '../lib/verdict';
import { Face } from './cast';
import { Controls } from './controls';
import { SEVERITY_LABELS } from './incidents';
import { PORTRAIT_PADDING, PORTRAIT_SIZES } from './sprite';
import { Stage } from './stage';
import { useTrack } from './tracking';

const ROOT_CAUSE = 'ROOT CAUSE';

const STAMP_BOTTOM = 2;

const noChange = () => () => {};

const canShareText = () =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function';

interface ResultProps {
  incident: Incident;
  run: Run;
  /** Whether this run is now the incident's best */
  best: boolean;
  /** Solved with the solution shown (`GameProps.cheats`): nothing was saved */
  assisted?: boolean;
  /** The incident to go on with, if any */
  next: Incident | null;
  onNext: () => void;
  onIncidents: () => void;
}

/**
 * The incident's postmortem: the culprit and their line under the ROOT
 * CAUSE stamp, then the card with the time, which the hidden clock shows
 * only here, the hints and the rejected postmortems
 */
export const Result = ({
  incident,
  run,
  best,
  assisted = false,
  next,
  onNext,
  onIncidents,
}: ResultProps) => {
  const culprit = incident.cast.find(member => member.id === incident.culprit)!;
  useKeys({ Escape: onIncidents });
  const track = useTrack();
  // Read on the client only, so the server's render hydrates with the same menu
  const sheet = useSyncExternalStore(noChange, canShareText, () => false);
  const [sent, setSent] = useState<'shared' | 'copied' | null>(null);
  // One share at a time: a second press while a sheet is open would fail
  const busy = useRef(false);
  const handed = (method: 'shared' | 'copied') => {
    setSent(method);
    track({
      type: 'result:share',
      method,
      incident: incident.id,
      severity: incident.severity,
    });
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      handed('copied');
    } catch {
      setSent(null);
    }
  };
  const share = async () => {
    if (busy.current) return;
    busy.current = true;
    const text = shareText(incident, run);
    try {
      if (!sheet) return await copy(text);
      try {
        await navigator.share({ text });
        handed('shared');
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError'))
          await copy(text);
      }
    } finally {
      busy.current = false;
    }
  };
  return (
    <Stage name="Result">
      <Screen>
        <ScreenTitle
          blurb={`${incident.id}, ${assisted ? 'solution shown' : 'resolved'}`}
        >
          {incident.title}
        </ScreenTitle>
        <Window>
          <Title>Postmortem</Title>
          <Content>
            {/* Side by side on a wide stage, or the menu below has to scroll */}
            <div className="flex items-center gap-regular *:min-w-0 *:flex-1 tall:flex-col tall:items-stretch">
              <figure className="m-0 flex items-center gap-related">
                <div className="relative shrink-0">
                  <Face member={culprit} size="large" />
                  <Stamp
                    word={ROOT_CAUSE}
                    sound
                    className="absolute"
                    style={{
                      left: `calc(var(--px) * ${(PORTRAIT_SIZES.large + 2 * PORTRAIT_PADDING - stampSize(ROOT_CAUSE).width) / 2})`,
                      bottom: `calc(var(--px) * ${STAMP_BOTTOM})`,
                    }}
                  />
                </div>
                <blockquote className="m-0">
                  <p className="m-0">“{incident.reveal}”</p>
                  <figcaption className="text-(--bui-muted)">
                    {culprit.name}
                  </figcaption>
                </blockquote>
                <p className="sr-only">{ROOT_CAUSE}</p>
              </figure>
              <Ledger>
                <LedgerRow label="Incident">{incident.id}</LedgerRow>
                <LedgerRow label="Severity">
                  {SEVERITY_LABELS[incident.severity]}
                </LedgerRow>
                <LedgerRow label="Time">{formatTime(run.timeMs)}</LedgerRow>
                <LedgerRow label="Hints">
                  {hintsCount(incident.id) ? run.hints : 'free'}
                </LedgerRow>
                <LedgerRow label="Rejected">{run.rejected}</LedgerRow>
                {incident.id === DAY_ONE && (
                  <LedgerRow label="Checklist">
                    {`${CHECKLIST.length}/${CHECKLIST.length} done`}
                  </LedgerRow>
                )}
              </Ledger>
            </div>
            {assisted ? (
              <p className="m-0 text-(--bui-text-bright)">
                Solution shown: not saved.
              </p>
            ) : (
              best && <p className="m-0 text-(--bui-text-bright)">Best run.</p>
            )}
          </Content>
          <Actions>
            <Picker>
              {next && (
                <PickerItem id="next" variant="accent" onSelect={onNext}>
                  {`Next: ${next.id} ${next.title}`}
                </PickerItem>
              )}
              <PickerGroup>
                <PickerItem id="share" onSelect={share}>
                  {sent === 'shared'
                    ? 'Shared'
                    : sent === 'copied'
                      ? 'Copied'
                      : sheet
                        ? 'Share…'
                        : 'Copy result'}
                </PickerItem>
                <PickerItem id="incidents" onSelect={onIncidents}>
                  Incidents
                </PickerItem>
              </PickerGroup>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
              ['Esc', 'incidents'],
            ]}
            touch="Tap a line"
          />
        </Window>
      </Screen>
      <Controls escape={{ kind: 'back', onPress: onIncidents }} />
    </Stage>
  );
};
