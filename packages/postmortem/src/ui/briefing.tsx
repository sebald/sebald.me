'use client';

import {
  Actions,
  Confirm,
  Content,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Screen,
  ScreenTitle,
  Title,
  Typewriter,
  Window,
  useKeys,
} from '@sebald/blip-ui';
import { useMemo, useState } from 'react';

import type { Incident } from '../lib/incident';
import { Face, lineStart } from './cast';
import { Controls } from './controls';
import { SEVERITY_LABELS } from './incidents';
import { Stage } from './stage';

interface BriefingProps {
  incident: Incident;
  /** A board is in progress: Continue it, or start over */
  playing: boolean;
  resolved: boolean;
  onStart: () => void;
  onContinue: () => void;
  onBack: () => void;
}

/** The incident's ticket: what happened, who was there, what went missing */
export const Briefing = ({
  incident,
  playing,
  resolved,
  onStart,
  onContinue,
  onBack,
}: BriefingProps) => {
  const [asking, setAsking] = useState(false);
  useKeys(
    useMemo(() => ({ Escape: onBack }), [onBack]),
    !asking,
  );
  const target = incident.cast.find(member => member.id === incident.target);

  return (
    <Stage name="Briefing">
      <Screen>
        <ScreenTitle
          blurb={`${incident.id}, ${SEVERITY_LABELS[incident.severity]}`}
        >
          {incident.title}
        </ScreenTitle>
        <Window>
          <Title>Briefing</Title>
          <Content>
            <p className="m-0">
              <Typewriter aria-hidden sound>
                {incident.intro}
              </Typewriter>
              <span className="sr-only">{incident.intro}</span>
            </p>
            <ul
              aria-label="Suspects"
              className="m-0 flex list-none flex-wrap gap-related p-0"
            >
              {incident.suspects.map(member => (
                <li key={member.id} className="flex items-center gap-related">
                  <Face member={member} size="medium" />
                  <span>{lineStart(member.name)}</span>
                </li>
              ))}
            </ul>
            {target && (
              <p className="m-0 flex items-center gap-related">
                <Face member={target} size="medium" />
                <span>Target: {target.name}</span>
              </p>
            )}
          </Content>
          <Actions>
            <Picker active={!asking}>
              {playing ? (
                <>
                  <PickerItem
                    id="continue"
                    variant="accent"
                    onSelect={onContinue}
                  >
                    Continue
                  </PickerItem>
                  <PickerItem id="restart" onSelect={() => setAsking(true)}>
                    Start over
                  </PickerItem>
                </>
              ) : (
                <PickerItem id="start" variant="accent" onSelect={onStart}>
                  {resolved ? 'Play again' : 'Start'}
                </PickerItem>
              )}
              <PickerGroup>
                <PickerItem id="back" variant="back" onSelect={onBack}>
                  Back
                </PickerItem>
              </PickerGroup>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
              ['Esc', 'back'],
            ]}
            touch="Tap a line"
          />
        </Window>
      </Screen>
      <Controls escape={{ kind: 'back', onPress: onBack }} />
      {asking && (
        <Confirm
          title="Start over?"
          confirm="Start over"
          cancel="Keep the board"
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            onStart();
          }}
        >
          A fresh board replaces the one in progress, with its time and hints.
        </Confirm>
      )}
    </Stage>
  );
};
