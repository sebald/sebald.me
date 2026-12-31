'use client';

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import type { Arena } from '../lib/arena/arena';
import type { DuelState, Side } from '../lib/duel';
import type { Step } from '../lib/stage';

interface DuelArenaSyncOptions {
  arena: Arena | null;
  fought: boolean;
  entering: boolean;
  state: DuelState;
  steps: readonly Step[];
  step: Step | undefined;
  cursorIndex: number;
  at: string;
  typingDone: boolean;
  thrower: Side | null;
}

/** Tracks committed duel progress for late-loading arena preparation */
export const useDuelProgressRef = (
  phase: DuelState['phase'],
  step: Step | undefined,
) => {
  const ref = useRef<{
    phase: DuelState['phase'];
    stepKind?: Step['kind'];
    before: boolean;
  }>({
    phase,
    stepKind: undefined,
    before: false,
  });
  const stepKind = step?.kind;
  const stepBefore = step?.kind === 'line' && Boolean(step.before);
  useLayoutEffect(() => {
    ref.current = {
      phase,
      stepKind,
      before: stepBefore,
    };
  }, [phase, stepKind, stepBefore]);
  return ref;
};

/** Synchronizes duel script steps with imperative Arena choreography and hit events */
export const useDuelArenaSync = ({
  arena,
  fought,
  entering,
  state,
  steps,
  step,
  cursorIndex,
  at,
  typingDone,
  thrower,
}: DuelArenaSyncOptions) => {
  const [landedAt, setLandedAt] = useState<string | null>(null);
  const [landing, setLanding] = useState({ at: '', jolt: false });

  const stage = useEffectEvent(() => {
    if (!arena || !fought || !step) return;
    if (step.kind === 'strike') {
      arena.listen({
        onHit: () => setLandedAt(at),
        onLand: jolt => setLanding({ at, jolt }),
      });
      arena.strike(
        step.by === 'player' ? 0 : 1,
        step.epic ? 'epic' : 'attack',
        step.short,
        state.winner !== null,
      );
    } else if (state.phase === 'end') {
      if (cursorIndex > 0) return;
      arena.gesture(0, state.winner === 'player' ? 'win' : 'lose');
      arena.gesture(1, state.winner === 'player' ? 'lose' : 'win');
    } else if (step.kind === 'enter') {
      if (arena.fighters[0].doing !== 'enter') arena.gesture(0, 'enter');
    } else if (step.kind === 'line' && step.before) {
      arena.gesture(0, step.before);
    } else {
      if (arena.fighters[0].doing === 'outside') arena.arrive();
      if (step.kind === 'line') {
        // Skipped on the way in: they are caught all the same
        if (entering && state.phase === 'intro') arena.arrive();
        const closing =
          thrower === step.speaker && steps[cursorIndex + 1]?.kind !== 'strike';
        arena.gesture(
          step.speaker === 'player' ? 0 : 1,
          closing ? 'boast' : 'talk',
          step.text,
        );
      }
    }
  });

  useEffect(() => stage(), [at, arena, fought]);

  useEffect(() => {
    if (typingDone && state.phase !== 'end') arena?.hush();
  }, [arena, typingDone, state.phase, at]);

  return {
    struck: landedAt === at,
    floored: landing.at === at,
    jolt: landing.jolt,
  };
};
