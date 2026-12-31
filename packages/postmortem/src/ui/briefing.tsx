'use client';

import {
  Actions,
  Confirm,
  Content,
  fontSizeFor,
  Legend,
  NamedPortrait,
  Nameplate,
  NameplateInfo,
  Picker,
  PickerGroup,
  PickerItem,
  Portrait,
  PortraitList,
  ScreenTitle,
  Text,
  Title,
  Typewriter,
  useKeys,
  usePixels,
  Window,
} from '@sebald/blip-ui';
import { type CSSProperties, type PropsWithChildren, useState } from 'react';

import { isPerson, JOBS, SHORT_JOBS } from '../lib/cast';
import { goalText } from '../lib/ending';
import type { CastMember, Incident } from '../lib/incident';
import { capital } from '../lib/named';
import { cardName, Face, FaceTile } from './cast';
import { Controls } from './controls';
import { HUGS_ROWS } from './dialog-size';
import { SEVERITY_LABELS } from './incidents';
import { SkipOffer } from './skip-offer';
import { Page, Stage } from './stage';
import { cn } from './styles.utils';

interface BriefingProps {
  incident: Incident;
  /** A board is in progress: Continue it, or start over */
  playing: boolean;
  resolved: boolean;
  onStart: () => void;
  onContinue: () => void;
  onBack: () => void;
  /** Day One, until it is solved or skipped: the ghost asks */
  onSkip?: () => void;
}

/** A suspect's face without its border, in stage pixels; on a low stage smaller, so the menu stays in view */
const SUSPECT_TILE = {
  wide: { usual: 28, low: 22 },
  tall: { usual: 40, low: 36 },
} as const;

/** The target's on a low phone, the least that leaves “Yoghurt” on its plate letters to read */
const TINY_TARGET = 38;

const tileOf = (size: number) =>
  ({ '--tile': `calc(var(--px) * ${size})` }) as CSSProperties;

/** From here on the wide stage has room for the whole menu below the usual sizes */
const WIDE_ROWS = 250;

/** With fewer the keys under the menu go too (960 by 540 has 216) */
const KEYS_ROWS = 230;

/** The same as `WIDE_ROWS` for a phone, in ems as text has a smallest size: 360 by 640 has the room, 320 by 568 does not */
const PHONE_EMS = 36;

/** More of them where the ghost's offer comes under the suspects' jobs and a board in progress, a line each: 412 by 640 has not the room, 390 by 664 has */
const OFFER_EMS = 2;

/** Narrower than this (357 px) “Designer” has letters of less than 9.5 px on a plate. On a low phone no job shows, for the room under it */
const JOBS_EMS = 21;

/** A face so wide, in CSS pixels, has “Agile Coach” on its plate in letters of 10 px, a smaller one only “Coach” */
const LONG_JOBS_FROM = 70;

/** Nothing for a thing, which has no job */
const jobOf = ({ character }: CastMember, short = false) =>
  isPerson(character)
    ? (short && SHORT_JOBS[character]) || JOBS[character]
    : '';

/** The incident's ticket, in the order it is needed: what happened, what to find out, who it could be */
export const Briefing = ({
  children,
  ...props
}: PropsWithChildren<BriefingProps>) => (
  <Stage name="Briefing" wholeWindow>
    <Ticket {...props} />
    {children}
  </Stage>
);

const Ticket = ({
  incident,
  playing,
  resolved,
  onStart,
  onContinue,
  onBack,
  onSkip,
}: BriefingProps) => {
  const { tall, rows, columns, scale } = usePixels();
  const font = fontSizeFor(scale, tall);
  const fitsJobs = !tall || (columns * scale) / font >= JOBS_EMS;
  const least = PHONE_EMS + (onSkip && playing && fitsJobs ? OFFER_EMS : 0);
  const low = tall ? (rows * scale) / font < least : rows < WIDE_ROWS;
  const tiny = tall && low;
  const hasJobs = fitsJobs && !tiny;
  const keys = tall ? !low : rows >= KEYS_ROWS;
  const [asking, setAsking] = useState(false);
  useKeys({ Escape: onBack }, !asking);
  const target = incident.cast.find(member => member.id === incident.target);

  const tile = SUSPECT_TILE[tall ? 'tall' : 'wide'][low ? 'low' : 'usual'];
  const isSmall = tile * scale < LONG_JOBS_FROM;
  const intro = (
    <p className="m-0">
      <Typewriter aria-hidden sound>
        {incident.intro}
      </Typewriter>
      <span className="sr-only">{incident.intro}</span>
    </p>
  );

  const back = (
    <PickerItem id="back" variant="back" onSelect={onBack}>
      Back to incidents
    </PickerItem>
  );

  return (
    <>
      <Page>
        <ScreenTitle
          blurb={`${incident.id}, ${SEVERITY_LABELS[incident.severity]}`}
        >
          {incident.title}
        </ScreenTitle>
        <Window className="not-tall:w-[calc(var(--px)*272)]">
          <Title className="sr-only">Briefing</Title>
          {/* The hidden title above leaves its gap */}
          <Content
            className={cn(
              'mt-0! flex flex-col',
              low ? 'gap-regular' : 'gap-section',
            )}
          >
            {tall && intro}
            <div
              className={cn(
                'flex items-center',
                // The plate hangs into the gap below, or the menu scrolls on 360
                // by 640, ends past an 800 by 560 window, and Day One's ghost has
                // no room on 375 by 553
                low
                  ? tall
                    ? '-mb-joined'
                    : '-mb-related'
                  : 'tall:-mb-regular',
                tiny ? 'gap-regular' : 'gap-section',
              )}
            >
              {target && (
                <NamedPortrait>
                  {tiny ? (
                    <Portrait
                      className="size-(--tile)"
                      style={tileOf(TINY_TARGET)}
                    >
                      <FaceTile member={target} />
                    </Portrait>
                  ) : (
                    <Face member={target} size="large" />
                  )}
                  <Nameplate variant="special">
                    {cardName(target, tall)}
                  </Nameplate>
                </NamedPortrait>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-regular">
                {!tall && intro}
                <p className="m-0 font-semibold text-balance text-(--bui-text-bright)">
                  {goalText(incident)}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-related">
              <Text size="small">Suspects</Text>
              <PortraitList
                aria-label="Suspects"
                className="gap-section tall:gap-regular tall:text-[0.93em]"
              >
                {incident.suspects.map(member => {
                  const name = capital(member.name);
                  const job = jobOf(member);
                  return (
                    <li key={member.id}>
                      <NamedPortrait>
                        <Portrait
                          className="size-(--tile)"
                          style={tileOf(tile)}
                        >
                          <FaceTile member={member} />
                        </Portrait>
                        <Nameplate>
                          {name}
                          {job && hasJobs && (
                            <NameplateInfo>
                              {jobOf(member, isSmall)}
                            </NameplateInfo>
                          )}
                        </Nameplate>
                        <span className="sr-only">
                          {[name, job].filter(Boolean).join(', ')}
                        </span>
                      </NamedPortrait>
                    </li>
                  );
                })}
              </PortraitList>
            </div>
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
              {/* Upright the bar of controls has it */}
              {!tall && (playing ? <PickerGroup>{back}</PickerGroup> : back)}
              {onSkip && (
                <SkipOffer size={incident.board.size} onSkip={onSkip} />
              )}
            </Picker>
          </Actions>
          {keys && (
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['Enter', 'confirm'],
                ['Esc', 'incidents'],
              ]}
              touch="Tap a line"
            />
          )}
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
    </>
  );
};
