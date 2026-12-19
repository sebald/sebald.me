import type { Decorator } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { TALL_BAR } from '../src/components/stage/stage';
import { Pixels, usePixels } from '../src/providers/pixels';

export const Stage = ({ children }: { children: ReactNode }) => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="relative shrink-0 overflow-hidden bg-(--bui-ground) text-(--bui-text)"
      style={{
        width: 'calc(var(--px) * 320)',
        height: `calc(var(--px) * ${pixels.tall ? 500 : 214})`,
        ['--bui-bar' as string]: `${pixels.tall ? TALL_BAR : 0}px`,
      }}
    >
      {children}
    </Pixels>
  );
};

export const onAStage: Decorator[] = [
  Story => (
    <Stage>
      <Story />
    </Stage>
  ),
];
