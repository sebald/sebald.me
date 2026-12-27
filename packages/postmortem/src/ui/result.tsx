'use client';

import {
  Actions,
  fontSizeFor,
  Content,
  Ledger,
  LedgerRow,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  ScreenTitle,
  Title,
  Window,
  useKeys,
  usePixels,
  useReducedMotion,
  useSound,
} from '@sebald/blip-ui';
import {
  type CSSProperties,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

import { DAY_ONE_GOODBYE } from '../incidents/day-one';
import { lastLine, outcomeText, solvedText } from '../lib/ending';
import type { Incident } from '../lib/incident';
import { DAY_ONE, hintsCount, missesCount } from '../lib/progress';
import type { Run } from '../lib/save';
import { shareText } from '../lib/share';
import { formatTime } from '../lib/verdict';
import { Controls } from './controls';
import { CulpritPhoto, type PhotoSize } from './culprit-photo';
import { SKIP_AFTER_MS } from './ending';
import { Goodbye, RESULT_WIDTH } from './goodbye';
import { SEVERITY_LABELS } from './incidents';
import { PHOTO } from './photo';
import type { RevealPace } from './reveal-parts';
import { RevealScene } from './reveal-scene';
import { SOUNDS } from './sounds';
import { px } from './sprite';
import { FULL_ROWS, Page, SHORT_ROWS, Stage } from './stage';
import { cn } from './styles.utils';
import { useTrack } from './tracking';

/**
 * How many ems a phone needs for the photo's large size, else it has the
 * small one beside the text. Measured on Day One's card, the longest: at
 * 375 by 812 its menu fits, at 375 by 780 it does not, and 360 px are so
 * narrow that more lines wrap. Not rows, as text has a smallest size
 */
const LARGE_PHOTO_EMS = { width: 22, height: 47.5 } as const;

const PHOTO_ALONE_MS = 1250;

/** From the photo's fall on: it lands, and then the tune starts */
const LANDED_MS = 125;
const TUNE_MS = 500;

/** The large photo on a wide stage, its tape and one line under the picture included, in stage pixels */
const PHOTO_HEIGHT = 135;

/**
 * How many ems high a wide stage is, below which the card has no room for
 * its own name, and then none for the keys: a small window's text is large
 * for it (`fontSizeFor`), so its rows alone don't tell
 */
const NAMED_EMS = 41;
const KEYS_EMS = 39.5;

/**
 * With fewer rows a phone's card on Day One keeps its parts close: the room
 * between them would push the ghost from under it up over the incident's
 * line. Measured from 360 to 430 px wide, where 523 rows were too few
 */
const GOODBYE_ROWS = 530;

const canShareText = () => typeof navigator.share === 'function';

interface ResultProps {
  incident: Incident;
  run: Run;
  /** Whether this run is now the incident's best */
  best: boolean;
  /** Solved with the solution shown (`GameProps.cheats`): nothing was saved */
  assisted: boolean;
  pace: RevealPace;
  /** The player cut the board's part of the ending short: the scene starts lit */
  skipped: boolean;
  /** The incident to go on with, if any */
  next: Incident | null;
  onNext: () => void;
  /** Set on the incident that completes the list: the closing screen is what comes next */
  onClosing?: () => void;
  onIncidents: () => void;
}

type CardProps = Omit<ResultProps, 'pace' | 'skipped'> & {
  /** The photo falls onto it, right after the flash */
  lands: boolean;
  /** The scene has shown the culprit's line. Its words are hidden from a screen reader there, so the card still has them for one */
  told: boolean;
};

/**
 * What parts the card's three regions more than its lines, on top of the
 * gap they keep. It is the first to give way in a low window, before the
 * menu, which would scroll
 */
const Room = ({ className }: { className: string }) => (
  <div aria-hidden className={cn('min-h-0 shrink-[9999]', className)} />
);

/** The incident's postmortem. The only place that shows the time: the board's clock is hidden */
const Card = ({
  incident,
  run,
  best,
  assisted,
  lands,
  told,
  next,
  onNext,
  onClosing,
  onIncidents,
}: CardProps) => {
  const { tall, columns, rows, scale } = usePixels();
  const short = tall && rows < SHORT_ROWS;
  const tiny = tall && rows < FULL_ROWS;
  const font = fontSizeFor(scale, tall);
  const ems = (rows * scale) / font;
  const roomy =
    ems >= LARGE_PHOTO_EMS.height &&
    (columns * scale) / font >= LARGE_PHOTO_EMS.width;
  const close = tall && incident.id === DAY_ONE && rows < GOODBYE_ROWS;
  const unnamed = tall || ems < NAMED_EMS;
  const photo = {
    incident,
    size: (tall && !roomy ? 'small' : 'large') as PhotoSize,
    lands,
  };
  useKeys({ Escape: onIncidents });
  const track = useTrack();
  const sheet = canShareText();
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
    <>
      <Page>
        <ScreenTitle
          blurb={`${incident.id}${short ? '' : ` ${incident.title}`}, ${SEVERITY_LABELS[incident.severity]}, ${assisted ? 'solution shown, not saved' : best ? 'best run' : 'resolved'}`}
        >
          {outcomeText(incident, run)}
        </ScreenTitle>
        <Window
          className="not-tall:max-w-(--card-most) not-tall:[&>[data-slot=window-body]]:min-h-(--photo-room) not-tall:[&>[data-slot=window-body]]:pl-(--photo-beside)"
          // As high as its photo at least, and what else is in it stands beside it
          style={
            {
              '--card-most': px(RESULT_WIDTH),
              '--photo-room': `calc(${px(PHOTO_HEIGHT)} + 2 * var(--spacing-window))`,
              '--photo-beside': `calc(${px(PHOTO.large.width)} + var(--spacing-window) + var(--spacing-section))`,
            } as CSSProperties
          }
        >
          {!tall && (
            <CulpritPhoto
              {...photo}
              className="absolute top-window left-window"
            />
          )}
          <Title className={unnamed ? 'sr-only' : undefined}>Postmortem</Title>
          {/* The hidden title above leaves its gap */}
          <Content className={unnamed ? 'mt-0!' : undefined}>
            <div
              className={cn(
                'flex gap-related',
                photo.size === 'large' && 'flex-col',
              )}
            >
              {tall && !tiny && (
                <CulpritPhoto {...photo} className="self-center" />
              )}
              <div
                className={cn(
                  'flex min-w-0 flex-1 flex-col justify-center',
                  !tiny && 'gap-related',
                )}
              >
                <p className="m-0 text-(--bui-text-bright)">
                  {solvedText(incident)}
                </p>
                <p className={told ? 'sr-only' : 'm-0 text-(--bui-muted)'}>
                  {lastLine(incident)}
                </p>
              </div>
            </div>
          </Content>
          {!close && <Room className="h-related" />}
          <Ledger className="mt-related shrink-0">
            <LedgerRow label="Time">{formatTime(run.timeMs)}</LedgerRow>
            <LedgerRow label="Hints">
              {hintsCount(incident.id) ? run.hints : 'free'}
            </LedgerRow>
            <LedgerRow label="Wrong person named">
              {run.rejected === 0 ? 'none!' : run.rejected}
            </LedgerRow>
            {missesCount(incident.id) && (
              <LedgerRow label="Wrong full boards">
                {run.misses === 0 ? 'none!' : run.misses}
              </LedgerRow>
            )}
          </Ledger>
          {!close && <Room className="h-regular" />}
          <Actions>
            <Picker>
              {onClosing ? (
                <PickerItem id="closing" variant="accent" onSelect={onClosing}>
                  Check the fridge
                </PickerItem>
              ) : (
                next && (
                  <PickerItem id="next" variant="accent" onSelect={onNext}>
                    {`Next: ${next.title}`}
                  </PickerItem>
                )
              )}
              <PickerItem id="share" onSelect={share}>
                {sent === 'shared'
                  ? 'Shared'
                  : sent === 'copied'
                    ? 'Copied'
                    : sheet
                      ? 'Share…'
                      : 'Copy result'}
              </PickerItem>
              {/* Upright the bar of controls has it */}
              {!tall && (
                <PickerGroup>
                  <PickerItem id="back" variant="back" onSelect={onIncidents}>
                    Back to incidents
                  </PickerItem>
                </PickerGroup>
              )}
            </Picker>
          </Actions>
          {!short && (tall || ems >= KEYS_EMS) && (
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['Enter', 'confirm'],
                ['Esc', 'incidents'],
              ]}
              touch="Tap a line"
            />
          )}
          {incident.id === DAY_ONE && (
            <Goodbye says={DAY_ONE_GOODBYE} size={incident.board.size} />
          )}
        </Window>
      </Page>
      <Controls back={{ to: 'incidents', onPress: onIncidents }} />
    </>
  );
};

/** Where the card has no room for the photo: on its own in the dark, until a press or for a moment */
const PhotoAlone = ({
  incident,
  onDone,
}: {
  incident: Incident;
  onDone: () => void;
}) => {
  const doneInTime = useEffectEvent(onDone);
  useEffect(() => {
    const timer = setTimeout(() => doneInTime(), PHOTO_ALONE_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <button
      type="button"
      aria-label="Go on to the result"
      onClick={onDone}
      className="absolute inset-0 flex cursor-pointer items-center justify-center text-[1em] outline-none"
    >
      <CulpritPhoto incident={incident} size="large" lands />
    </button>
  );
};

/** The culprit's scene, then the card with the photo taken in it; with reduced motion the card alone */
export const Result = ({ pace, skipped, ...props }: ResultProps) => {
  const { incident, onNext, onClosing, onIncidents } = props;
  const [shown, setShown] = useState<'scene' | 'photo' | 'card'>(
    useReducedMotion() ? 'card' : 'scene',
  );
  const [lands, setLands] = useState(false);
  const shownAt = useRef(-Infinity);
  /** The press that ended the scene may be a double tap: its second half is not for what comes next */
  const isMeant = () => performance.now() - shownAt.current > SKIP_AFTER_MS;
  const show = (next: typeof shown) => {
    shownAt.current = performance.now();
    setShown(next);
  };
  const sound = useSound();
  const hear = useEffectEvent((what: 'paper' | 'solved') =>
    sound.effect(SOUNDS[what]),
  );
  // With reduced motion the board has played the tune already
  const [plays] = useState(shown === 'scene');
  const isCaught = plays && shown !== 'scene';
  useEffect(() => {
    if (!isCaught) return;
    if (!lands) return hear('solved');
    let stop = () => {};
    const timers = [
      setTimeout(() => hear('paper'), LANDED_MS),
      setTimeout(() => {
        stop = hear('solved');
      }, TUNE_MS),
    ];
    return () => {
      timers.forEach(clearTimeout);
      stop();
    };
  }, [isCaught, lands]);
  return (
    <Stage
      name="Result"
      wholeWindow
      // The room goes on over the part of a stage pixel left at the window's edges, or it has a dark line around it
      className={
        shown === 'scene'
          ? 'not-tall:overflow-clip not-tall:[overflow-clip-margin:var(--px)]'
          : undefined
      }
    >
      {shown === 'scene' && (
        <RevealScene
          incident={incident}
          pace={pace}
          lit={skipped}
          onDone={(flashed, alone) => {
            setLands(flashed);
            show(alone ? 'photo' : 'card');
          }}
        />
      )}
      {shown === 'photo' && (
        <PhotoAlone
          incident={incident}
          onDone={() => isMeant() && show('card')}
        />
      )}
      {shown === 'card' && (
        <Card
          {...props}
          lands={lands}
          told={plays}
          onNext={() => isMeant() && onNext()}
          onClosing={onClosing && (() => isMeant() && onClosing())}
          onIncidents={() => isMeant() && onIncidents()}
        />
      )}
    </Stage>
  );
};
