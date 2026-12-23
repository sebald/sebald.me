'use client';

import {
  Actions,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemValue,
  ScreenTitle,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  Title,
  useKeys,
} from '@sebald/blip-ui';
import { useMemo, useState } from 'react';

import type { Incident, IncidentId } from '../lib/incident';
import { FIRST, inProgress, listed, nextUp, statusOf } from '../lib/progress';
import type { Save } from '../lib/save';
import { Controls } from './controls';
import { SEVERITY_LABELS } from './incidents';
import { Page, Stage } from './stage';

const SHOW = ['All', 'Open', 'Resolved'] as const;
type Show = (typeof SHOW)[number];

interface IncidentListProps {
  incidents: readonly Incident[];
  save: Save;
  /** The drafts: named so, and none of them locked */
  drafts: boolean;
  onOpen: (id: IncidentId) => void;
  onBack: () => void;
}

const lockedNote = (incident: Incident) =>
  incident.id === FIRST
    ? 'Opens once Day One is resolved or skipped.'
    : `Opens once ${FIRST} is resolved.`;

/** The ticket queue: every incident by severity, next up marked */
export const IncidentList = ({
  incidents,
  save,
  drafts,
  onOpen,
  onBack,
}: IncidentListProps) => {
  const [show, setShow] = useState<Show>('All');
  useKeys(useMemo(() => ({ Escape: onBack }), [onBack]));

  const all = listed(incidents);
  const next = nextUp(save, incidents, drafts);
  const resolved = all.filter(({ id }) => statusOf(save, id) === 'resolved');
  const shown = all.filter(({ id }) => {
    const status = statusOf(save, id, drafts);
    if (show === 'Open') return status === 'open';
    if (show === 'Resolved') return status === 'resolved';
    return true;
  });

  return (
    <Stage name="Incidents" wholeWindow>
      <Page>
        <ScreenTitle blurb={`${resolved.length} of ${all.length} resolved.`}>
          {drafts ? 'Draft incidents' : 'Incidents'}
        </ScreenTitle>
        <Tabs
          keys="arrows"
          value={show}
          onValueChange={value => setShow(value as Show)}
        >
          <TabList aria-label="Show">
            {SHOW.map(value => (
              <Tab key={value} value={value}>
                {value}
              </Tab>
            ))}
          </TabList>
          <TabPanel value={show}>
            <Title>Queue</Title>
            <Actions>
              <Picker columns={['Incident', 'Severity']} initial={next?.id}>
                {shown.map(incident => {
                  const status = statusOf(save, incident.id, drafts);
                  const playing = inProgress(save, incident.id);
                  return (
                    <PickerItem
                      key={incident.id}
                      id={incident.id}
                      disabled={status === 'locked'}
                      note={
                        status === 'locked'
                          ? lockedNote(incident)
                          : playing
                            ? `Board in progress. ${incident.intro}`
                            : incident.intro
                      }
                      onSelect={() => onOpen(incident.id)}
                    >
                      {`${incident.id} ${incident.title}`}
                      {status === 'resolved' && (
                        <Tag variant="done" className="inline-block">
                          Resolved
                        </Tag>
                      )}
                      {incident.id === next?.id && <Tag>Next</Tag>}
                      <PickerItemValue>
                        {SEVERITY_LABELS[incident.severity]}
                      </PickerItemValue>
                    </PickerItem>
                  );
                })}
                <PickerGroup pinned="bottom">
                  <PickerItem id="back" variant="back" onSelect={onBack}>
                    Back
                  </PickerItem>
                </PickerGroup>
              </Picker>
            </Actions>
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['←→', 'show'],
                ['Enter', 'open'],
                ['Esc', 'back'],
              ]}
              touch="Tap an incident or a tab"
            />
          </TabPanel>
        </Tabs>
      </Page>
      <Controls escape={{ kind: 'back', onPress: onBack }} />
    </Stage>
  );
};
