'use client';

import {
  SpeechBubble,
  Stamp,
  stampSize,
  Typewriter,
  useKeydown,
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { canTalk } from '../lib/cast';
import { lastLine } from '../lib/ending';
import type { CastMember, Incident } from '../lib/incident';
import { SKIP_AFTER_MS } from './ending';
import { Tailless } from './ghost';
import { STEP_MS } from './ghost-moves';
import { Reveal } from './reveal';
import { px } from './sprite';

export const ROOT_CAUSE = 'ROOT CAUSE';

/** Two letters a step */
const LETTERS_A_SECOND = 16;

/** The scene's parts and their lengths in steps; `talk` takes as long as the line */
const STEPS = { calm: 6, win: 4, rest: 11 } as const;

const NEXT = { calm: 'talk', win: 'rest' } as const;

type Part = keyof typeof STEPS | 'talk';

const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab']);

/** The stamp over the picture's lower edge, in its middle */
export const RootCause = ({ sound }: { sound?: boolean }) => (
  <Stamp
    word={ROOT_CAUSE}
    size="large"
    sound={sound}
    className="absolute bottom-(--px)"
    style={{
      left: `calc(50% - var(--px) * ${Math.floor(stampSize(ROOT_CAUSE, 'large').width / 2)})`,
    }}
  />
);

interface RevealSceneProps {
  incident: Incident;
  culprit: CastMember;
  onDone: () => void;
}

/**
 * The culprit in the room where it is told: a beat, their line as they
 * say it, the last word, and the ROOT CAUSE stamp. A press anywhere, or
 * any key, goes on to the card
 */
export const RevealScene = ({
  incident,
  culprit,
  onDone,
}: RevealSceneProps) => {
  const { tall, columns, rows } = usePixels();
  // The wide stage's picture, 250 by 142 of 320 by 214, grows with the window
  const grown = tall ? 1 : Math.max(1, Math.min(columns / 320, rows / 214));
  const [part, setPart] = useState<Part>('calm');
  const [mouthOpen, setMouthOpen] = useState(false);
  const since = useRef(0);
  useEffect(() => {
    since.current = performance.now();
  }, []);
  const skip = () => {
    if (performance.now() - since.current > SKIP_AFTER_MS) onDone();
  };
  useKeydown(event => {
    if (event.repeat || MODIFIERS.has(event.key)) return;
    event.preventDefault();
    skip();
  }, true);
  const go = useEffectEvent((next: Part | null) =>
    next === null ? onDone() : setPart(next),
  );
  useEffect(() => {
    if (part === 'talk') {
      const timer = setInterval(() => setMouthOpen(open => !open), STEP_MS * 2);
      return () => clearInterval(timer);
    }
    const next = part === 'rest' ? null : NEXT[part];
    const timer = setTimeout(() => go(next), STEPS[part] * STEP_MS);
    return () => clearTimeout(timer);
  }, [part]);
  const pose =
    part === 'calm'
      ? 'idle'
      : part === 'talk'
        ? mouthOpen || !canTalk(culprit.character)
          ? 'idle'
          : 'talk'
        : 'win';
  const talks = canTalk(culprit.character);
  const line = lastLine(incident);
  const words =
    part === 'calm' ? (
      <span className="invisible">{line}</span>
    ) : (
      <Typewriter
        rate={LETTERS_A_SECOND}
        sound={talks}
        onDone={() => setPart('win')}
      >
        {line}
      </Typewriter>
    );
  return (
    <button
      type="button"
      aria-label="Go on to the result"
      onClick={skip}
      className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-regular px-window text-left text-[1em] outline-none tall:px-0"
    >
      <Reveal
        scene={incident.revealScene}
        culprit={culprit}
        pose={pose}
        zoom={tall ? 2 : grown}
        height={tall ? Math.min(250, rows - 150) : Math.floor(142 * grown)}
        style={{ width: tall ? undefined : px(Math.floor(250 * grown)) }}
        className="shrink-0 animate-lights-on motion-reduce:animate-none tall:w-full"
      >
        {part === 'rest' && <RootCause sound />}
      </Reveal>
      <span
        aria-hidden
        className="block w-[calc(var(--px)*250)] tall:w-full tall:px-window"
      >
        {talks ? (
          <SpeechBubble align="start" offset={tall ? 150 : 125}>
            {words}
          </SpeechBubble>
        ) : (
          <Tailless>{words}</Tailless>
        )}
      </span>
    </button>
  );
};
