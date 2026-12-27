import { BitmapText, Text, usePixels } from '@sebald/blip-ui';

import { cn } from './styles.utils';

/**
 * A call to act in the bitmap letters Pushback's title has, readable on any
 * picture by their dark line. Hidden from a screen reader: say it in text too
 */
export const CallLetters = ({
  children,
  className,
}: {
  children: string;
  className?: string;
}) => {
  const { tall } = usePixels();
  return (
    <Text variant="call" className={cn('block', className)}>
      <BitmapText size={tall ? 'default' : 'small'}>{children}</BitmapText>
    </Text>
  );
};
