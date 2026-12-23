import inc012 from './inc-012.json' with { type: 'json' };
import inc013 from './inc-013.json' with { type: 'json' };
import inc014 from './inc-014.json' with { type: 'json' };

/**
 * New incidents to be played before they ship, in order; read with
 * `parseIncident`. Their numbers go on after the shipped ones, so no case is
 * in both lists; `pnpm postmortem:renumber` ships them
 */
export const DRAFT_FILES: readonly unknown[] = [inc012, inc013, inc014];
