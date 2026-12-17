import type { ComponentType } from 'react';

import { Camp } from './camp';
import { Pack } from './pack';
import { Party } from './party';

/** The screens by name: `?screen=<name>` opens one */
export const screens: Record<string, ComponentType> = {
  camp: Camp,
  pack: Pack,
  party: Party,
};
