import { createContext } from 'react';

/** What a `Face` tells the `Portrait` in it, which draws it */
export interface FaceLook {
  chosen: boolean | 'maybe';
  blink: boolean;
  dimmed: boolean;
  disabled: boolean;
}

export const FaceLookContext = createContext<FaceLook | null>(null);
