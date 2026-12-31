'use client';

import {
  Announcer,
  Loading as BlipLoading,
  FULL_WEEK,
  SoundProvider,
  Text,
} from '@sebald/blip-ui';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useSyncExternalStore } from 'react';

import type { PushbackEvent } from '../lib/events';
import { PALETTE } from './palette';
import { SILENCED, SOUND_KEY } from './sound-switches';
import { Stage } from './stage';
import { TrackingProvider } from './tracking';

const never = () => () => {};

/**
 * The stage to the middle of the window before the first paint, where
 * `InView` puts it: once the game was there, everything would jump up by the
 * height of the page's header. Not on a phone, which keeps the page as it is,
 * nor on one held sideways, which is asked to turn
 */
const CENTRE = `matchMedia('(orientation: landscape) and (min-width: 720px) and (min-height: 385px)').matches && !matchMedia('(pointer: coarse) and (max-height: 500px)').matches && document.querySelector('[data-opening] [data-stage]').scrollIntoView({ block: 'center' })`;

/** Nobody waits longer than this without a word. What comes after it still counts */
const LATE_MS = 15_000;

/** The best one first: many see no other */
const LINES = [
  'Loading a better comeback',
  'Loading. How appropriate.',
  'Loading. Look behind you!',
];

const LATE_DELAY = { ['--late' as string]: `${LATE_MS}ms` };

/**
 * The late page's line answers Enter as well as a tap once it has the focus,
 * and `RETRY` does both in the server's page, whose React may never run. The
 * click on the document: React puts a second copy of the stage in the
 * first's place
 */
const focusRetry = (ms: number) => {
  const timer = setTimeout(() => {
    if (!document.activeElement?.closest('a, button'))
      document
        .querySelector<HTMLElement>('[data-retry]')
        ?.focus({ preventScroll: true });
  }, ms);
  return () => clearTimeout(timer);
};

const RETRY = `(()=>{const onClick=event=>{if(!document.querySelector('[data-opening]'))document.removeEventListener('click',onClick);else if(event.target instanceof Element&&event.target.closest('[data-opening] [data-retry]'))location.reload()};document.addEventListener('click',onClick);setTimeout(()=>!document.activeElement?.closest('a, button')&&document.querySelector('[data-opening] [data-retry]')?.focus({preventScroll:true}),${LATE_MS + 50})})()`;

const Retry = ({ children }: { children: string }) => (
  <Stage.Center>
    <div role="alert">
      <Text className="text-(--bui-text-bright)">{children}</Text>
    </div>
    {/* A call like the title's, a tap anywhere on the stage as there. The style
        sheet picks its words, as the server's page can't. Asked for again, a file
        still under way is not fetched anew: only a reload does that */}
    <button
      type="button"
      data-retry
      className="cursor-pointer outline-none [--blink-low:0] after:absolute after:inset-0"
      onClick={() => location.reload()}
    >
      <Text variant="call" size="large" className="touch:hidden">
        Press Enter to try again
      </Text>
      <Text variant="call" size="large" className="hidden touch:inline">
        Tap to try again
      </Text>
    </button>
  </Stage.Center>
);

/** The game's code could not be fetched: thrown on, it would take the page with it */
const Missing = () => {
  useEffect(() => focusRetry(0), []);
  return (
    <Stage>
      <Retry>The game could not be loaded.</Retry>
    </Stage>
  );
};

/**
 * The stage measures the window only in the browser. In the server's page
 * `data-opening` lets the page's CSS give it that size (`pushback.css`), so
 * it doesn't start small and jump
 */
const Loading = () => {
  const opening = useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
  useEffect(() => focusRetry(LATE_MS + 50), []);
  return (
    <div data-opening={opening || undefined}>
      <Stage>
        <div data-until-late style={LATE_DELAY}>
          <BlipLoading picture={FULL_WEEK} lines={LINES} />
        </div>
        <div data-late style={LATE_DELAY}>
          <Retry>The game is taking too long to load.</Retry>
        </div>
      </Stage>
      {opening && (
        // oxlint-disable-next-line react/no-danger -- runs as the page is read, before React; nothing in it comes from outside
        <script dangerouslySetInnerHTML={{ __html: `${CENTRE};${RETRY}` }} />
      )}
    </div>
  );
};

// The game reads `localStorage` and `matchMedia` on mount and later draws
// into a canvas, none of which exists on the server, so it is client-only.
// `ssr: false` is only allowed in a Client Component, hence this wrapper.
const Pushback = dynamic(
  () =>
    import('./pushback').then(
      module => module.Pushback,
      () => Missing,
    ),
  {
    ssr: false,
    loading: Loading,
  },
);

export interface GameProps {
  /**
   * Called at the moments worth counting (`PushbackEvent`): a run
   * started or finished, a duel started, ended or left, … The same
   * events bubble up from the game's root as `PUSHBACK_EVENT`.
   */
  onEvent?: (event: PushbackEvent) => void;
}

/**
 * The game, in the element that goes fullscreen: the stage centred on
 * the dark ground, every screen inside it, Blip UI's parts sounding as
 * the game does and speaking through one live region
 */
export const Game = ({ onEvent }: GameProps) => {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={root}
      data-game="pushback"
      data-fullscreen-root
      className="[&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:overflow-y-auto [&:fullscreen]:bg-(--pb-bg)"
      style={{ ['--pb-bg' as string]: PALETTE.bg }}
    >
      <TrackingProvider onEvent={onEvent} target={root}>
        <SoundProvider storageKey={SOUND_KEY} overrides={SILENCED}>
          {/* One live region for every screen: each renders its own stage,
              and a screen speaks from outside it (the duel's narration) */}
          <Announcer>
            <Pushback />
          </Announcer>
        </SoundProvider>
      </TrackingProvider>
    </div>
  );
};
