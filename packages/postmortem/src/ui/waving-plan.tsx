import { useEffect, useEffectEvent } from 'react';

import { FloorPlan, type FloorPlanProps } from './floor-plan';
import { ANSWER_AT, cueAt, WAVE_STEPS } from './late-wave';
import { useStep } from './use-step';

interface WavingPlanProps extends Omit<FloorPlanProps, 'wave'> {
  /** The late wave, once the culprit is named; `still` is the step to show where nothing moves */
  wave: Pick<NonNullable<FloorPlanProps['wave']>, 'idle' | 'onlyAnswer'> | null;
  still: number | null;
  /** Each step that changes the board, as it comes */
  onStep: (step: number) => void;
}

/**
 * The floor plan with the late wave's clock. Here and not in the board: a
 * step changes nothing but the plan, and drew the statements, the cast and
 * the buttons again as well, on a slow phone for longer than a frame
 */
export const WavingPlan = ({
  wave,
  still,
  onStep,
  ...plan
}: WavingPlanProps) => {
  const moves = still === null;
  const played = useStep(
    wave !== null && moves,
    WAVE_STEPS,
    cueAt,
    wave?.onlyAnswer ? ANSWER_AT : 0,
  );
  const step =
    still ?? (wave?.onlyAnswer ? Math.max(ANSWER_AT, played) : played);
  const tell = useEffectEvent(onStep);
  const waving = wave !== null;
  useEffect(() => {
    if (waving) tell(step);
  }, [waving, step]);
  return <FloorPlan {...plan} wave={wave && { ...wave, step, moves }} />;
};
