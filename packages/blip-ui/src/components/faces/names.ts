import { createContext } from 'react';

/** How much room a name of the row needs: letters without a plate, or a `Nameplate`'s width in `em` */
export type NameRoom = { letters: number } | { plate: number };

/** Tells the row about a name; what it returns takes that back */
export const NameContext = createContext<
  ((room: NameRoom) => () => void) | null
>(null);
