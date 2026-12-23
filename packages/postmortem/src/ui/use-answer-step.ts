import { ANSWER_AT, WAVE_STEPS } from './late-wave';
import { useStep } from './use-step';

const every = (step: number) => step;

/**
 * How far the target's answer is, -1 before it. It changes with every step,
 * so what draws it counts for itself instead of the board, which would be
 * drawn again for each. `still` is the one picture where nothing moves
 */
export const useAnswerStep = (begun: boolean, still: number | null) => {
  const played = useStep(
    begun && still === null,
    WAVE_STEPS - ANSWER_AT,
    every,
  );
  return begun ? (still ?? played) : -1;
};
