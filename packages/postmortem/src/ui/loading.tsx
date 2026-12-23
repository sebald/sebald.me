'use client';

import { Stage as BlipStage, Button, Text } from '@sebald/blip-ui';
import { type CSSProperties, useSyncExternalStore } from 'react';

import { OPENING_ART } from '../assets/opening';
import { Stage } from './stage';
import { loadScreens, useScreensFailed } from './use-screens';

const never = () => () => {};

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
 * `InView` puts it: once the game was there, everything jumped up by the
 * height of the page's header. In windows whose stage does not scroll
 */
const CENTRE = `matchMedia('(min-width: 768px) and (min-height: 530px), (orientation: portrait) and (pointer: coarse)').matches && document.querySelector('[data-opening] [data-stage]').scrollIntoView({ block: 'center' })`;

/** Which of them shows is the style sheet's to say: it is the one that knows the window */
const WALL = {
  '--wall-wide': url(wide),
  '--wall-tall': url(tall),
  '--wall-photos': url(photos),
} as CSSProperties;

/**
 * The title's wall before the game's code is there. The stage measures the
 * window only in the browser. Until then, in the server's page,
 * `data-opening` gives it the window's size by CSS alone, so the game is as
 * large from the first paint as on every screen after it
 */
export const Loading = () => {
  const opening = useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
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
        <BlipStage.Center>
          <Text>Loading…</Text>
        </BlipStage.Center>
      </Stage>
      {opening && (
        // oxlint-disable-next-line react/no-danger -- runs as the page is read, before React; nothing in it comes from outside
        <script dangerouslySetInnerHTML={{ __html: CENTRE }} />
      )}
    </div>
  );
};

/** Someone was faster than the screens behind the title, or those never came */
export const LoadingScreens = () => {
  const failed = useScreensFailed();
  return (
    <Stage name="Loading" wholeWindow>
      <BlipStage.Center>
        {failed ? (
          <>
            <Text>The game could not be loaded.</Text>
            <Button onClick={loadScreens}>Try again</Button>
          </>
        ) : (
          <Text>Loading…</Text>
        )}
      </BlipStage.Center>
    </Stage>
  );
};
