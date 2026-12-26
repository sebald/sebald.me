'use client';

import {
  Actions,
  Content,
  Empty,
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
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { Incident, IncidentId } from '../lib/incident';
import { FIRST, inProgress, listed, nextUp, statusOf } from '../lib/progress';
import type { Save } from '../lib/save';
import { Controls } from './controls';
import { SEVERITY_LABELS } from './incidents';
import { Page, Stage } from './stage';

const SHOW = ['All', 'Open', 'Resolved'] as const;
type Show = (typeof SHOW)[number];

/** Where an incident was opened from, to come back to */
export interface ListPlace {
  show: Show;
  id: IncidentId;
}

interface IncidentListProps {
  incidents: readonly Incident[];
  save: Save;
  /** The drafts: named so, and none of them locked */
  drafts: boolean;
  /** Where it stands when it opens: at the next one, unless the player comes back from an incident */
  place?: ListPlace;
  onOpen: (place: ListPlace) => void;
  /** Shows the closing screen again, once every incident is resolved */
  onClosing?: () => void;
  onBack: () => void;
}

/** Upright an incident's note is under the window: four lines of it and its frame */
const NOTE_ROOM =
  'tall:[--s-bottom:calc(var(--bui-bar)+var(--px)*12+0.85em*1.35*4+--theme(--spacing-edge))]';

const lockedNote = (incident: Incident) =>
  incident.id === FIRST
    ? 'Opens once Day One is resolved or skipped.'
    : `Opens once ${FIRST} is resolved.`;

interface QueueProps extends Omit<
  IncidentListProps,
  'incidents' | 'place' | 'onOpen'
> {
  incidents: readonly Incident[];
  /** The row it opens on */
  initial: IncidentId | undefined;
  onOpen: (id: IncidentId) => void;
  next: IncidentId | undefined;
  /** Why there is none to list */
  why: string;
}

/** Upright only the level, under `SEV`: a narrow column leaves the titles the width */
const severityIn = ({ severity }: Incident, tall: boolean) => {
  if (!tall) return SEVERITY_LABELS[severity];
  return severity === 'onboarding' ? '–' : severity.replace('SEV-', '');
};

const Queue = ({
  incidents,
  initial,
  next,
  why,
  save,
  drafts,
  onOpen,
  onClosing,
  onBack,
}: QueueProps) => {
  const { tall } = usePixels();
  const root = useRef<HTMLDivElement>(null);
  // The picker brings its row just into view, at the list's edge. Opened
  // further down, the one before it is whole above it, and half of another
  // says there is more
  useEffect(() => {
    const list = root.current?.querySelector('ul');
    if (!list) return;
    // The stage has no size yet when the list mounts
    const sized = new ResizeObserver(() => {
      if (list.clientHeight === 0) return;
      sized.disconnect();
      const rows = [...list.querySelectorAll('button')];
      const at = rows.findIndex(row => row.ariaCurrent === 'true');
      const top = list.getBoundingClientRect().top - list.scrollTop;
      const boxOf = (row: number) => rows[row]!.getBoundingClientRect();
      const room = list.clientHeight - Number(list.dataset.pinned ?? 0);
      if (at < 2 || boxOf(at).bottom - top <= room) {
        list.scrollTop = 0;
        return;
      }
      const half = boxOf(at - 2);
      list.scrollTop =
        half.top + half.height / 2 - top - Number(list.dataset.covered ?? 0);
    });
    sized.observe(list);
    return () => sized.disconnect();
  }, []);
  // Upright the bar of controls has Back, and the list its room
  const foot = (!tall || onClosing) && (
    <PickerGroup pinned="bottom">
      {onClosing && (
        <PickerItem id="closing" onSelect={onClosing}>
          Check the fridge
        </PickerItem>
      )}
      {!tall && (
        <PickerItem id="back" variant="back" onSelect={onBack}>
          Back to main menu
        </PickerItem>
      )}
    </PickerGroup>
  );
  if (incidents.length === 0)
    return foot ? (
      <Actions>
        <Empty why={why}>
          <Picker>{foot}</Picker>
        </Empty>
      </Actions>
    ) : (
      <Content>
        <Empty why={why} />
      </Content>
    );
  return (
    <Actions>
      <Picker
        ref={root}
        // At its end the wheel stays in the list, the page never moves under it
        className="overscroll-contain"
        columns={['Incident', tall ? 'SEV' : 'Severity']}
        initial={initial}
      >
        {incidents.map(incident => {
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
              {playing ? (
                <Tag className="inline-block">In progress</Tag>
              ) : (
                incident.id === next && <Tag>Next</Tag>
              )}
              <PickerItemValue>{severityIn(incident, tall)}</PickerItemValue>
            </PickerItem>
          );
        })}
        {foot}
      </Picker>
    </Actions>
  );
};

/** Its row, or once it is solved and gone from the open ones the one now in its place */
const rowAt = (
  id: IncidentId,
  all: readonly Incident[],
  shown: readonly Incident[],
) => {
  const at = all.findIndex(incident => incident.id === id);
  const row =
    shown.find(incident => all.indexOf(incident) >= at) ?? shown.at(-1);
  return row?.id;
};

/** The ticket queue: every incident by severity, next up marked */
export const IncidentList = ({
  incidents,
  save,
  drafts,
  place,
  onOpen,
  onClosing,
  onBack,
}: IncidentListProps) => {
  const [show, setShow] = useState<Show>(place?.show ?? 'All');
  const [back, setBack] = useState(place?.id);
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
      <Page className={NOTE_ROOM}>
        <ScreenTitle blurb={`${resolved.length} of ${all.length} resolved.`}>
          {drafts ? 'Draft incidents' : 'Incidents'}
        </ScreenTitle>
        <Tabs
          keys="arrows"
          value={show}
          onValueChange={value => {
            setShow(value as Show);
            setBack(undefined);
          }}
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
            <Queue
              incidents={shown}
              next={next?.id}
              initial={back ? rowAt(back, all, shown) : next?.id}
              why={
                show === 'Open'
                  ? 'Every incident is resolved.'
                  : 'No incident is resolved yet.'
              }
              save={save}
              drafts={drafts}
              onOpen={id => onOpen({ show, id })}
              onClosing={onClosing}
              onBack={onBack}
            />
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['←→', 'show'],
                ['Enter', 'open'],
                ['Esc', 'main menu'],
              ]}
              touch="Tap an incident or a tab"
            />
          </TabPanel>
        </Tabs>
      </Page>
      <Controls back={{ to: 'main menu', onPress: onBack }} />
    </Stage>
  );
};
