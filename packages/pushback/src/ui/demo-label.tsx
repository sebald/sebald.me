'use client';

import { BitmapText, useInputKind } from '@sebald/blip-ui';

import { px } from './stage';

export const DemoLabel = ({ y }: { y: number }) => {
  const kind = useInputKind();
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 grid animate-bui-blink justify-items-center [--blink-low:0] motion-reduce:animate-none"
      style={{ top: px(y), animationDuration: '1.6s' }}
    >
      <BitmapText size="large">DEMO</BitmapText>
      {/* Two lines, as on the title: in one they cover faces */}
      {[kind === 'touch' ? 'TAP' : 'PRESS ENTER', 'TO PLAY'].map(line => (
        <BitmapText key={line} className="mt-[calc(var(--px)*4)]">
          {line}
        </BitmapText>
      ))}
    </div>
  );
};
