import { createContext } from 'react';

/** Where `Controls` draws its buttons, for the buttons in it */
export type Layout = 'bar' | 'corner';

export const ControlsLayout = createContext<Layout>('corner');
