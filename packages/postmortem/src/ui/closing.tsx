'use client';

import {
  Button,
  Heading,
  SpeechBubble,
  useKeys,
  usePixels,
} from '@sebald/blip-ui';

import { artFor } from '../assets/art';
import { CLOSING, CLOSING_CALM, GHOST } from '../assets/manifest';
import { onArtGrid } from './art-pixel';
import { FLOATS } from './floats';
import {
  artPx,
  artUnit,
  px,
  spriteBackground,
  useDevicePixelRatio,
} from './sprite';
import { Stage } from './stage';
import { cn } from './styles.utils';

const TITLE = 'All quiet';
const GHOST_SAYS = [
  'Every incident is resolved. I checked the fridge.',
  'The yoghurt’s shelf is still empty. Leave it that way. It’s safer.',
];

const SAID = 'closing-said';

/** Between the words and the picture's bottom edge on the wide stage, in the picture's pixels */
const FLOOR = 24;

const View = ({ onClose }: { onClose: () => void }) => {
  const { tall, columns, rows, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  useKeys({ Escape: onClose });
  // As in `CaseWall`: not measured yet, and a phone would load the wide one too
  if (!tall && scale <= 1) return null;

  const name = tall ? 'tall' : 'wide';
  const { width, height } = CLOSING[name];
  const calm = CLOSING_CALM[name];
  const grow = tall
    ? columns / width
    : Math.max(columns / width, rows / height);
  const picture = artFor(`closing/${name}`);
  const ghost = artFor('ghost/talk');
  return (
    <>
      {picture && (
        <div
          aria-hidden
          className="absolute inset-0 bg-bottom bg-no-repeat"
          style={{
            backgroundImage: `url(${picture.image.src})`,
            backgroundSize: `${px(width * grow)} ${px(height * grow)}`,
            imageRendering: onArtGrid(
              (width * grow * scale * dpr) / picture.image.width,
              1,
            )
              ? 'pixelated'
              : undefined,
          }}
        />
      )}
      <div
        className="absolute flex flex-col items-center gap-regular tall:inset-x-0 tall:top-[calc(var(--px)*8)] tall:justify-center-safe tall:px-[calc(var(--px)*14)]"
        style={
          tall
            ? { bottom: px(calm.bottom * grow) }
            : {
                left: px(columns / 2 + (calm.x - width / 2) * grow),
                width: px(calm.width * grow),
                bottom: px(FLOOR * grow),
              }
        }
      >
        <Heading className="text-[3em] leading-none text-(--bui-text-bright) tall:text-[1.5em]">
          {TITLE}
        </Heading>
        <SpeechBubble
          side="bottom"
          align="start"
          offset={24}
          className="w-full"
        >
          <span id={SAID} className="flex flex-col gap-related">
            {GHOST_SAYS.map(line => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </SpeechBubble>
        <div className="flex w-full items-center justify-between">
          <span
            aria-hidden
            data-slot="ghost"
            className="block shrink-0"
            style={{
              ...artUnit('var(--px)'),
              width: artPx(GHOST.width),
              height: artPx(GHOST.height),
            }}
          >
            <span
              className={cn('block size-full', FLOATS)}
              style={ghost && spriteBackground(ghost, GHOST.width)}
            />
          </span>
          {/* oxlint-disable-next-line jsx-a11y/no-autofocus -- a new screen with one thing to do; the keyboard's focus was on a row that is gone */}
          <Button autoFocus aria-describedby={SAID} onClick={onClose}>
            Close the fridge
          </Button>
        </div>
      </div>
    </>
  );
};

/** After the incident that completes the list, and from the list ever after */
export const Closing = ({ onClose }: { onClose: () => void }) => (
  <Stage name={TITLE} wholeWindow>
    <View onClose={onClose} />
  </Stage>
);
