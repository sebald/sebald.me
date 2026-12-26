'use client';

import {
  Actions,
  Content,
  Empty,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  ScreenTitle,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  Title,
  useFeedback,
  useKeys,
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useMemo, useRef, useState } from 'react';

import { type Incident, type IncidentId, SEVERITIES } from '../lib/incident';
import {
  DAY_ONE,
  FIRST,
  inProgress,
  listed,
  nextUp,
  statusOf,
} from '../lib/progress';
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
  /** Those the tab leaves out too, for the headings' counts */
  all: readonly Incident[];
  /** The row it opens on */
  initial: IncidentId | undefined;
  onOpen: (id: IncidentId) => void;
  next: IncidentId | undefined;
  /** Why there is none to list */
  why: string;
}

interface HeadingProps {
  severity: Incident['severity'];
  /** Every incident of it, whichever the tab shows */
  all: readonly Incident[];
  save: Save;
}

/** Over its incidents, and at the list's top while they pass under it */
const Heading = ({ severity, all, save }: HeadingProps) => {
  const resolved = all.filter(({ id }) => statusOf(save, id) === 'resolved');
  return (
    <li
      data-heading
      // The shadow covers a pixel over it: between two whole pixels a line of
      // the row passing under it would show there
      className="sticky top-0 z-1 bg-(--bui-surface) px-control pb-joined text-(--bui-muted) shadow-[0_-1px_0_var(--bui-surface)]"
    >
      <h3 className="m-0 flex items-baseline justify-between font-normal">
        {SEVERITY_LABELS[severity]}
        {severity !== 'onboarding' && (
          <span className="text-[0.85em] tabular-nums">
            {`${resolved.length} of ${all.length}`}
            <span className="sr-only"> resolved</span>
          </span>
        )}
      </h3>
    </li>
  );
};

/** Upright, where the word would take a line of its own under most titles */
const Tick = () => (
  <span className="ml-related inline-block text-(--bui-muted)">
    <span className="sr-only"> Resolved</span>
    <svg
      aria-hidden
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      className="inline-block size-[calc(var(--bui-px)*5)]"
    >
      <path
        fill="currentColor"
        d="M0 2h1v2h-1zM1 3h1v2h-1zM2 2h1v2h-1zM3 1h1v2h-1zM4 0h1v2h-1z"
      />
    </svg>
  </span>
);

/** The tick stays on the line of the title's last word */
const Ticked = ({ children }: { children: string }) => {
  const last = children.lastIndexOf(' ') + 1;
  return (
    <>
      {children.slice(0, last)}
      <span className="whitespace-nowrap">
        {children.slice(last)}
        <Tick />
      </span>
    </>
  );
};

const headingOver = (row: Element) =>
  row
    .closest('[data-slot=picker-group]')
    ?.querySelector<HTMLElement>('[data-heading]');

const rowsIn = (list: Element | null | undefined) => [
  ...(list?.querySelectorAll<HTMLElement>(
    '[data-slot=picker-group]:has([data-heading]) button',
  ) ?? []),
];

const Queue = ({
  incidents,
  all,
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
        half.top +
        half.height / 2 -
        top -
        (headingOver(rows[at - 2]!)?.offsetHeight ?? 0);
    });
    sized.observe(list);
    return () => sized.disconnect();
  }, []);
  // The picker brings its row to the list's top edge, where the heading lies
  // over it. It gives the row the focus first and scrolls after, so this waits
  // for the frame
  useEffect(() => {
    const list = root.current?.querySelector('ul');
    if (!list) return;
    let frame = 0;
    const clear = ({ target }: FocusEvent) => {
      if (!(target instanceof Element)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const heading = headingOver(target);
        if (!heading) return;
        const hidden =
          list.getBoundingClientRect().top +
          heading.offsetHeight -
          target.getBoundingClientRect().top;
        if (hidden > 0) list.scrollTop -= hidden;
      });
    };
    list.addEventListener('focusin', clear);
    return () => {
      list.removeEventListener('focusin', clear);
      cancelAnimationFrame(frame);
    };
  }, []);
  const play = useFeedback();
  useKeys(
    useMemo(() => {
      // The picker's cursor follows the focus
      const goTo = (at: 0 | -1) => {
        const row = rowsIn(root.current).at(at);
        if (!row || row.ariaCurrent === 'true') return;
        play('move');
        row.focus({ preventScroll: true });
      };
      return { Home: () => goTo(0), End: () => goTo(-1) };
    }, [play]),
  );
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
        initial={initial}
      >
        {SEVERITIES.map(severity => {
          const ofIt = (incident: Incident) => incident.severity === severity;
          const shown = incidents.filter(ofIt);
          if (shown.length === 0) return null;
          return (
            <PickerGroup key={severity}>
              <Heading severity={severity} all={all.filter(ofIt)} save={save} />
              {shown.map(incident => {
                const status = statusOf(save, incident.id, drafts);
                const playing = inProgress(save, incident.id);
                const name = `${incident.id} ${incident.title}`;
                const resolved = status === 'resolved';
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
                    {resolved && tall ? <Ticked>{name}</Ticked> : name}
                    {resolved && !tall && (
                      <Tag variant="done" className="inline-block">
                        Resolved
                      </Tag>
                    )}
                    {playing ? (
                      <Tag className="inline-block">In progress</Tag>
                    ) : (
                      incident.id === next && <Tag>Next</Tag>
                    )}
                    {severity !== 'onboarding' && (
                      <span className="sr-only">
                        {' '}
                        {SEVERITY_LABELS[severity]}
                      </span>
                    )}
                  </PickerItem>
                );
              })}
            </PickerGroup>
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
  // Day One only teaches
  const counted = all.filter(({ id }) => id !== DAY_ONE);
  const resolved = counted.filter(
    ({ id }) => statusOf(save, id) === 'resolved',
  );
  const shown = all.filter(({ id }) => {
    const status = statusOf(save, id, drafts);
    if (show === 'Open') return status === 'open';
    if (show === 'Resolved') return status === 'resolved';
    return true;
  });

  return (
    <Stage name="Incidents" wholeWindow>
      <Page className={NOTE_ROOM}>
        <ScreenTitle
          blurb={`${resolved.length} of ${counted.length} resolved.`}
        >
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
              all={all}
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
