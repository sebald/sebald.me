import { Line, Text } from '@sebald/blip-ui';

interface MissedProps {
  /** What the colleague said */
  phrase: string;
  /** The comeback that beats it */
  counter: string;
}

/**
 * After a wrong reply, the pair to learn: their line, quiet, and the comeback
 * as the largest thing in the window. It is in line with the words above it but
 * has no speaker's mark: with the player's, it read as something they had said
 */
export const Missed = ({ phrase, counter }: MissedProps) => (
  <div className="grid gap-section">
    <Line variant="secondary" past>
      {phrase}
    </Line>
    <div className="flex gap-related">
      <span className="w-[0.55em] shrink-0" aria-hidden />
      <div className="grid gap-joined">
        <Text size="small">Should have said</Text>
        <Text size="large" className="text-(--bui-text-selected)">
          {counter}
        </Text>
      </div>
    </div>
  </div>
);
