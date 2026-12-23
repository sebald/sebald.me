'use client';

import { useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useState } from 'react';

import {
  sizeOf,
  TURN_PHONE,
  TURN_PHONE_ROUNDS,
  TURN_PHONE_STEPS,
  type TurnPhonePose,
} from '../assets/manifest';
import { OPENING_ART } from '../assets/opening';
import { artPx, artUnit, spriteBackground } from './sprite';

/** Room for every pose: the last one is wider and lower than the turn */
const ROOM = {
  width: TURN_PHONE.still.width,
  height: TURN_PHONE.sideways.height,
};

const STEPS = TURN_PHONE_STEPS.length * TURN_PHONE_ROUNDS;

/** A phone turning upright a few times, then at rest; the words beside it say the same */
export const TurnPhone = () => {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const now =
    !reduced && step < STEPS
      ? TURN_PHONE_STEPS[step % TURN_PHONE_STEPS.length]
      : undefined;
  const ms = now?.ms;
  useEffect(() => {
    if (ms === undefined) return;
    const timer = setTimeout(() => setStep(step + 1), ms);
    return () => clearTimeout(timer);
  }, [step, ms]);

  const name =
    `turn-phone/${now?.pose ?? ('still' satisfies TurnPhonePose)}` as const;
  const art = OPENING_ART[name];
  const { width, height } = sizeOf(name);
  return (
    <span
      aria-hidden
      data-slot="turn-phone"
      className="mx-auto grid place-content-center"
      style={{
        ...artUnit('var(--px)'),
        width: artPx(ROOM.width),
        height: artPx(ROOM.height),
      }}
    >
      <span
        style={{
          width: artPx(width),
          height: artPx(height),
          ...spriteBackground(art, width),
        }}
      />
    </span>
  );
};
