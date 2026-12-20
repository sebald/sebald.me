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
  STAMP_GLYPHS,
  Screen,
  ScreenTitle,
  Stamp,
  Title,
  Window,
  useKeys,
} from '@sebald/blip-ui';

import type { Incident } from '../lib/incident';
import { hintsCount } from '../lib/progress';
import type { Run } from '../lib/save';
import { formatTime } from '../lib/verdict';
import { Face } from './cast';
import { Controls } from './controls';
import { SEVERITY_LABELS } from './incidents';
import { Stage } from './stage';

const ROOT_CAUSE = 'ROOT CAUSE';

/** Until Blip UI's stamp has every letter of it (#414) it is written out instead */
const stampable = (word: string) =>
  [...word.replace(/ /g, '')].every(letter => STAMP_GLYPHS.includes(letter));

interface ResultProps {
  incident: Incident;
  run: Run;
  /** Whether this run is now the incident's best */
  best: boolean;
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
  next,
  onNext,
  onIncidents,
}: ResultProps) => {
  const culprit = incident.cast.find(member => member.id === incident.culprit)!;
  useKeys({ Escape: onIncidents });
  return (
    <Stage name="Result">
      <Screen>
        <ScreenTitle blurb={`${incident.id}, resolved`}>
          {incident.title}
        </ScreenTitle>
        <Window>
          <Title>Postmortem</Title>
          <Content>
            <div className="flex items-center gap-regular">
              {stampable(ROOT_CAUSE) ? (
                <Stamp word={ROOT_CAUSE} aria-label={ROOT_CAUSE} />
              ) : (
                <p className="m-0 text-(--bui-danger-light)">{ROOT_CAUSE}</p>
              )}
            </div>
            <figure className="m-0 flex items-center gap-related">
              <Face member={culprit} size="medium" />
              <blockquote className="m-0">
                <p className="m-0">“{incident.reveal}”</p>
                <figcaption className="text-(--bui-muted)">
                  {culprit.name}
                </figcaption>
              </blockquote>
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
            </Ledger>
            {best && <p className="m-0 text-(--bui-text-bright)">Best run.</p>}
          </Content>
          <Actions>
            <Picker>
              {next && (
                <PickerItem id="next" variant="accent" onSelect={onNext}>
                  {`Next: ${next.id} ${next.title}`}
                </PickerItem>
              )}
              <PickerGroup>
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
