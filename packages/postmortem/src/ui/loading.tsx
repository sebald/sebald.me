'use client';

import {
  Loading as BlipLoading,
  Stage as BlipStage,
  FULL_WEEK,
  Text,
  useFeedback,
  useInputKind,
  useKeys,
} from '@sebald/blip-ui';
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

import { OPENING_ART } from '../assets/opening';
import { Stage } from './stage';
import { LATE_MS, loadScreens, useScreensMissing } from './use-screens';

const never = () => () => {};

/** False in the server's page, and while it hydrates */
export const useInBrowser = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

const {
  logo,
  'title/wide': wide,
  'title/tall': tall,
  'title/tall-photos': photos,
} = OPENING_ART;

const url = ({ image }: typeof wide) => `url(${image.src})`;

const UPRIGHT = '(orientation: portrait)';

/** The wall and the logo ahead of the page's scripts, found before its long style sheet has been read */
const OpeningPreload = () =>
  (
    [
      [wide, '(orientation: landscape)'],
      [tall, UPRIGHT],
      [photos, UPRIGHT],
      [logo, undefined],
    ] as const
  ).map(([{ image }, media]) => (
    <link
      key={image.src}
      rel="preload"
      as="image"
      href={image.src}
      media={media}
      fetchPriority="high"
    />
  ));

/**
 * The stage to the middle of the window before the first paint, where
 * `InView` puts it, or everything jumps up by the height of the page's
 * header once the game is there. In windows whose stage does not scroll
 */
const CENTRE = `matchMedia('(min-width: 768px) and (min-height: 530px), (orientation: portrait) and (pointer: coarse)').matches && document.querySelector('[data-opening] [data-stage]').scrollIntoView({ block: 'center' })`;

/**
 * Trying again in the server's page, whose React may never run: Enter
 * wherever the focus is, but on a link, or a press on the button. On the
 * document: React puts a second copy of the page's stage in the first's place
 */
const RELOAD = `{
const button = () => document.querySelector('[data-opening-late] button');
document.addEventListener('click', event => event.target.closest('[data-opening-late] button') && location.reload());
document.addEventListener('keydown', event => event.key === 'Enter' && !event.repeat && !event.target.closest('a, button') && button() && getComputedStyle(button()).visibility === 'visible' && location.reload());
}`;

/** In this order each time, a new one every 4 seconds: most players see only the first */
const LINES = [
  'Loading. This could be an email.',
  'Loading. Can everyone see this?',
  'Finding a free slot to load',
  'Loading. Nobody touch anything.',
  'Loading. The printer says no.',
  'Loading clashes with the standup',
];

const LATE = 'The game is taking too long to load.';

const Missing = ({
  children,
  retry,
}: {
  children: string;
  retry: ReactNode;
}) => (
  <BlipStage.Center>
    <div role="alert">
      <Text className="text-(--bui-text-bright)">{children}</Text>
    </div>
    {retry}
  </BlipStage.Center>
);

/** As the title's call to play. A tap counts anywhere on the stage, as there */
const CALL = 'cursor-pointer outline-none after:absolute after:inset-0';

const Retry = ({ onRetry }: { onRetry: () => void }) => {
  const touch = useInputKind() === 'touch';
  const play = useFeedback();
  const retry = () => {
    play('confirm');
    onRetry();
  };
  // Not the press that asked for the screen, still held
  useKeys({ Enter: event => !event.repeat && retry() });
  return (
    <button
      type="button"
      // oxlint-disable-next-line jsx-a11y/no-autofocus -- one thing to do; the keyboard's focus was on a row that is gone
      autoFocus
      onKeyDown={event => {
        if (event.repeat) event.preventDefault();
      }}
      onClick={retry}
      className={CALL}
    >
      <Text variant="call" size="large">
        {touch ? 'Tap to try again' : 'Press Enter to try again'}
      </Text>
    </button>
  );
};

/** `Retry` in the server's page: which words it says is the style sheet's to decide */
const OpeningRetry = () => (
  <button type="button" className={CALL}>
    <Text variant="call" size="large" className="touch:hidden">
      Press Enter to try again
    </Text>
    <Text variant="call" size="large" className="hidden touch:inline">
      Tap to try again
    </Text>
  </button>
);

/** Which of them shows is the style sheet's to say: it is the one that knows the window */
const WALL = {
  '--wall-wide': url(wide),
  '--wall-tall': url(tall),
  '--wall-photos': url(photos),
} as CSSProperties;

const LATE_DELAY = { '--late': `${LATE_MS}ms` } as CSSProperties;

/**
 * The title's wall before the game's code is there. The stage measures the
 * window only in the browser. Until then, in the server's page,
 * `data-opening` gives it the window's size by CSS alone, so the game is as
 * large from the first paint as on every screen after it
 */
export const Loading = () => {
  const opening = !useInBrowser();
  return (
    <div data-first-screen data-opening={opening || undefined}>
      <OpeningPreload />
      <Stage name="Loading" wholeWindow>
        <div
          aria-hidden
          data-opening-wall
          className="absolute inset-0"
          style={WALL}
        />
        <div data-opening-until-late style={LATE_DELAY}>
          <BlipLoading picture={FULL_WEEK} lines={LINES} />
        </div>
        {opening && (
          <div data-opening-late style={LATE_DELAY}>
            <Missing retry={<OpeningRetry />}>{LATE}</Missing>
          </div>
        )}
      </Stage>
      {opening && (
        // oxlint-disable-next-line react/no-danger -- runs as the page is read, before React; nothing in it comes from outside
        <script dangerouslySetInnerHTML={{ __html: `${CENTRE};${RELOAD}` }} />
      )}
    </div>
  );
};

/** `missing` says what became of what the player waits for, if it did not come */
const LoadingStage = ({ missing }: { missing: 'late' | 'failed' | null }) => (
  <Stage name="Loading" wholeWindow>
    {missing === 'failed' && (
      <Missing retry={<Retry onRetry={loadScreens} />}>
        The game could not be loaded.
      </Missing>
    )}
    {missing === 'late' && (
      // Asked for again, a file still under way is not fetched anew
      <Missing retry={<Retry onRetry={() => location.reload()} />}>
        {LATE}
      </Missing>
    )}
    {!missing && <BlipLoading picture={FULL_WEEK} lines={LINES} />}
  </Stage>
);

/** Someone was faster than the screens behind the title, or those never came */
export const LoadingScreens = () => (
  <LoadingStage missing={useScreensMissing()} />
);

/** The closing has a file of its own. Where that fails, the list takes its place */
export const LoadingClosing = () => {
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = setTimeout(setLate, LATE_MS, true);
    return () => clearTimeout(timer);
  }, []);
  return <LoadingStage missing={late ? 'late' : null} />;
};
