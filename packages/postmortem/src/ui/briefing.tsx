'use client';

import {
  Actions,
  Confirm,
  Content,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  ScreenTitle,
  Text,
  Title,
  Typewriter,
  Window,
  useKeys,
  usePixels,
} from '@sebald/blip-ui';
import { useMemo, useState } from 'react';

import { isPerson, JOBS } from '../lib/cast';
import type { Incident } from '../lib/incident';
import { Face, lineStart } from './cast';
import { Controls } from './controls';
import { HUGS_ROWS } from './dialog-size';
import { SEVERITY_LABELS } from './incidents';
import { Page, Stage } from './stage';

interface BriefingProps {
  incident: Incident;
  /** A board is in progress: Continue it, or start over */
  playing: boolean;
  resolved: boolean;
  onStart: () => void;
  onContinue: () => void;
  onBack: () => void;
}

/** Upright the bar of controls has it. Its own part: only inside the stage is its shape known */
const WayBack = ({ onSelect }: { onSelect: () => void }) => {
  const { tall } = usePixels();
  if (tall) return null;
  return (
    <PickerGroup>
      <PickerItem id="back" variant="back" onSelect={onSelect}>
        Back to incidents
      </PickerItem>
    </PickerGroup>
  );
};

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
    <Stage name="Briefing" wholeWindow>
      <Page>
        <ScreenTitle
          blurb={`${incident.id}, ${SEVERITY_LABELS[incident.severity]}`}
        >
          {incident.title}
        </ScreenTitle>
        <Window className="not-tall:max-w-[calc(var(--px)*304)]">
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
              className="m-0 flex list-none flex-wrap gap-x-section gap-y-related p-0 tall:flex-nowrap tall:justify-between tall:gap-x-related"
            >
              {incident.suspects.map(member => (
                <li
                  key={member.id}
                  className="flex items-center gap-related tall:flex-col tall:text-center tall:text-[0.85em]"
                >
                  <Face member={member} size="medium" />
                  <div>
                    {lineStart(member.name)}
                    {isPerson(member.character) && (
                      <Text size="small">{JOBS[member.character]}</Text>
                    )}
                  </div>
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
              <WayBack onSelect={onBack} />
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
      </Page>
      <Controls back={{ to: 'incidents', onPress: onBack }} />
      {asking && (
        <Confirm
          className={HUGS_ROWS}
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
