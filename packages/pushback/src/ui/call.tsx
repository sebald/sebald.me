'use client';

import { BitmapText, Text, useInputKind, usePixels } from '@sebald/blip-ui';

export type CallWords = readonly [press: string, to: string];

/** What to press, by the player's last input, and what for */
export const useCallWords = (to: string): CallWords => [
  useInputKind() === 'touch' ? 'Tap' : 'Press Enter',
  to,
];

interface CallProps {
  words: CallWords;
  /** In two lines on the wide stage, for a narrow place */
  stacked?: boolean;
}

/**
 * A call to act: the kit's call drawn in the bitmap letters, the
 * words for a screen reader beside them. A letter pixel is one stage
 * pixel on the wide stage; two pixels held upright, where the stage pixel
 * is small and one would not read.
 */
export const Call = ({ words, stacked = false }: CallProps) => {
  const { tall } = usePixels();
  const lines = stacked && !tall ? words : [words.join(' ')];
  return (
    <Text variant="call">
      <span className="flex flex-col items-center gap-[calc(var(--px)*3)]">
        {lines.map(line => (
          <BitmapText key={line} size={tall ? 'default' : 'small'}>
            {line.toUpperCase()}
          </BitmapText>
        ))}
      </span>
      <span className="sr-only">{words.join(' ')}</span>
    </Text>
  );
};
