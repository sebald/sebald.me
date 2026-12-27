import { Line, Text } from '@sebald/blip-ui';

import { JUST_LEARNED } from '../lib/lines';

interface MissedProps {
  /** What the colleague said */
  phrase: string;
  /** The comeback that beats it */
  counter: string;
  /** The player didn't have it before: a small gain in a lost exchange */
  learned: boolean;
}

/**
 * After a wrong reply, the pair to learn: their line, quiet, and the comeback,
 * white. It is in line with the words above it but has no speaker's mark: with
 * the player's, it read as something they had said
 */
export const Missed = ({ phrase, counter, learned }: MissedProps) => (
  <div className="grid gap-section">
    <Line variant="secondary" past>
      {phrase}
    </Line>
    <div className="flex gap-related">
      <span className="w-[0.55em] shrink-0" aria-hidden />
      <div className="grid gap-joined">
        <Text size="small">Should have said</Text>
        <p className="m-0 text-(--bui-text-selected)">{counter}</p>
        {/* A moment after the comeback, which is what there is to read */}
        {learned && (
          <Text
            size="small"
            className="mt-related text-(--bui-primary) transition-opacity delay-400 duration-200 ease-bui-out motion-reduce:transition-none starting:opacity-0"
          >
            {JUST_LEARNED}
          </Text>
        )}
      </div>
    </div>
  </div>
);
