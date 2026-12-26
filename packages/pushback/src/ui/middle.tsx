'use client';

import type { PropsWithChildren } from 'react';

import { px } from './stage';
import { useShape } from './window-shape';

/** What is laid out for 320 by 214, in the middle of a larger stage */
export const Middle = ({ children }: PropsWithChildren) => {
  const box = useShape()?.middle;
  return (
    <div
      className="absolute"
      style={
        box
          ? {
              left: px(box.left),
              top: px(box.top),
              width: px(box.width),
              height: px(box.height),
            }
          : { inset: 0 }
      }
    >
      {children}
    </div>
  );
};
