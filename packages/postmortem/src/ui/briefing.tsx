'use client';

import {
  Actions,
  Confirm,
  Content,
  fontSizeFor,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Portrait,
  ScreenTitle,
  Text,
  Title,
  Typewriter,
  useKeys,
  usePixels,
  Window,
} from '@sebald/blip-ui';
import { type CSSProperties, type PropsWithChildren, useState } from 'react';

import { isPerson, JOBS } from '../lib/cast';
import { goalText } from '../lib/ending';
import type { Incident } from '../lib/incident';
import { capital } from '../lib/named';
import { Face, FaceTile } from './cast';
import { Controls } from './controls';
import { HUGS_ROWS } from './dialog-size';
import { SEVERITY_LABELS } from './incidents';
import { SkipOffer } from './skip-offer';
import { Page, SHORT_ROWS, Stage } from './stage';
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
  tall: { usual: 40, low: 30 },
} as const;

/** From here on the wide stage has room for the whole menu below the usual sizes */
const WIDE_ROWS = 250;

/** With fewer the keys under the menu go too (960 by 540 has 216) */
const KEYS_ROWS = 230;

/** The same as `WIDE_ROWS` for a phone, in ems as text has a smallest size: 360 by 640 has the room, 320 by 568 does not */
const PHONE_EMS = 36;

/** Narrower than this (390 px) five jobs in a row touch: Designer beside Designer */
const JOBS_EMS = 22.5;

/** A phone with fewer rows (375 by 553 has 472) has no room for the ghost under the window; with a board in progress, whose menu has a line more, already below `SHORT_ROWS` */
const OFFER_ROWS = 465;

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
  const low = tall ? (rows * scale) / font < PHONE_EMS : rows < WIDE_ROWS;
  const tiny = tall && low;
  const keys = tall ? !low : rows >= KEYS_ROWS;
  const jobs = !tall || (columns * scale) / font >= JOBS_EMS;
  const [asking, setAsking] = useState(false);
  useKeys({ Escape: onBack }, !asking);
  const target = incident.cast.find(member => member.id === incident.target);

  const tile = SUSPECT_TILE[tall ? 'tall' : 'wide'][low ? 'low' : 'usual'];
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
                tiny ? 'gap-regular' : 'gap-section',
              )}
            >
              {target && (
                <Face member={target} size={tiny ? 'medium' : 'large'} />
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
              <ul
                aria-label="Suspects"
                className="m-0 grid w-fit max-w-full list-none auto-cols-fr grid-flow-col gap-section p-0 tall:gap-regular tall:text-[0.85em]"
                style={
                  { '--tile': `calc(var(--px) * ${tile})` } as CSSProperties
                }
              >
                {incident.suspects.map(member => (
                  <li
                    key={member.id}
                    className="flex flex-col items-start gap-related leading-[1.2]"
                  >
                    <Portrait className="size-(--tile)">
                      <FaceTile member={member} />
                    </Portrait>
                    <div className="min-w-0">
                      {capital(member.name)}
                      {isPerson(member.character) && (
                        <Text
                          size="small"
                          className={jobs ? undefined : 'sr-only'}
                        >
                          {JOBS[member.character]}
                        </Text>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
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
                <SkipOffer
                  size={incident.board.size}
                  short={tall && rows < (playing ? SHORT_ROWS : OFFER_ROWS)}
                  onSkip={onSkip}
                />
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
