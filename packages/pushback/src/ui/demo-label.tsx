'use client';

import { BitmapText, useInputKind } from '@sebald/blip-ui';

import { px } from './stage';
import { cn } from './styles.utils';

interface DemoLabelProps {
  y: number;
  className?: string;
}

export const DemoLabel = ({ y, className }: DemoLabelProps) => {
  const kind = useInputKind();
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 grid animate-bui-blink justify-items-center [--blink-low:0] motion-reduce:animate-none',
        className,
      )}
      style={{ top: px(y), animationDuration: '1.6s' }}
    >
      <BitmapText size="large">DEMO</BitmapText>
      {/* Enter takes two lines, as on the title: in one it covers faces */}
      {(kind === 'touch' ? ['TAP TO PLAY'] : ['PRESS ENTER', 'TO PLAY']).map(
        line => (
          <BitmapText key={line} className="mt-[calc(var(--px)*4)]">
            {line}
          </BitmapText>
        ),
      )}
    </div>
  );
};
