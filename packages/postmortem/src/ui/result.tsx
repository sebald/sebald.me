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
  useSyncExternalStore,
} from 'react';

import { DAY_ONE_GOODBYE } from '../incidents/day-one';
import { lastLine, outcomeText, solvedText } from '../lib/ending';
import type { CastMember, Incident } from '../lib/incident';
import { DAY_ONE, hintsCount, missesCount } from '../lib/progress';
import type { Run } from '../lib/save';
import { shareText } from '../lib/share';
import { formatTime } from '../lib/verdict';
import { GhostFace } from './cast';
import { Controls } from './controls';
import { CulpritPhoto, type PhotoSize } from './culprit-photo';
import { SKIP_AFTER_MS } from './ending';
import { Tailless } from './ghost';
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
 * 390 by 844 its menu just fits, at 412 by 839 it does not, and 360 px are
 * so narrow that more lines wrap. Not rows, as text has a smallest size
 */
const LARGE_PHOTO_EMS = { width: 22, height: 49.5 } as const;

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
};

/**
 * The incident's postmortem: how it went, then the scene's last picture
 * with who it was and why, and the numbers: the time, which the hidden
 * clock shows only here, the hints and what went wrong on the way
 */
const Card = ({
  incident,
  run,
  best,
  assisted = false,
  lands,
  next,
  onNext,
  onClosing,
  onIncidents,
}: CardProps) => {
  const { tall, columns, rows, scale } = usePixels();
  const short = tall && rows < SHORT_ROWS;
  const tiny = tall && rows < FULL_ROWS;
  const culprit = incident.cast.find(member => member.id === incident.culprit)!;
  const font = fontSizeFor(scale, tall);
  const ems = (rows * scale) / font;
  const roomy =
    ems >= LARGE_PHOTO_EMS.height &&
    (columns * scale) / font >= LARGE_PHOTO_EMS.width;
  const unnamed = tall || ems < NAMED_EMS;
  const photo = {
    scene: incident.revealScene,
    culprit,
    target: incident.cast.find(({ id }) => id === incident.target)!,
    size: (tall && !roomy ? 'small' : 'large') as PhotoSize,
    lands,
  };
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
    <>
      <Page>
        <ScreenTitle
          blurb={`${incident.id}${short ? '' : ` ${incident.title}`}, ${SEVERITY_LABELS[incident.severity]}, ${assisted ? 'solution shown, not saved' : best ? 'best run' : 'resolved'}`}
        >
          {outcomeText(incident, run)}
        </ScreenTitle>
        <Window
          className="not-tall:max-w-[calc(var(--px)*304)] not-tall:[&>[data-slot=window-body]]:min-h-(--photo-room) not-tall:[&>[data-slot=window-body]]:pl-(--photo-beside)"
          // As high as its photo at least, and what else is in it stands beside it
          style={
            {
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
            <div className="flex flex-col gap-related">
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
                  <p className="m-0 text-(--bui-muted)">{lastLine(incident)}</p>
                </div>
              </div>
              <Ledger>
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
              {incident.id === DAY_ONE && (
                <Tailless>
                  <GhostFace size="small" />
                  {DAY_ONE_GOODBYE}
                </Tailless>
              )}
            </div>
          </Content>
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
                {/* No room there, and Back opens them too */}
                {!short && (
                  <PickerItem id="incidents" onSelect={onIncidents}>
                    Incidents
                  </PickerItem>
                )}
              </PickerGroup>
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
        </Window>
      </Page>
      <Controls escape={{ kind: 'back', onPress: onIncidents }} />
    </>
  );
};

/** Where the card has no room for the photo: on its own in the dark, until a press or for a moment */
const PhotoAlone = ({
  incident,
  culprit,
  onDone,
}: {
  incident: Incident;
  culprit: CastMember;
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
      <CulpritPhoto
        scene={incident.revealScene}
        culprit={culprit}
        target={incident.cast.find(({ id }) => id === incident.target)!}
        size="large"
        lands
      />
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
  const culprit = incident.cast.find(({ id }) => id === incident.culprit)!;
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
          culprit={culprit}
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
          culprit={culprit}
          onDone={() => isMeant() && show('card')}
        />
      )}
      {shown === 'card' && (
        <Card
          {...props}
          lands={lands}
          onNext={() => isMeant() && onNext()}
          onClosing={onClosing && (() => isMeant() && onClosing())}
          onIncidents={() => isMeant() && onIncidents()}
        />
      )}
    </Stage>
  );
};
