import type { Actor, ArenaId } from './cast';

/**
 * A person's drawings and moves are fetched when they fight, not with the
 * page: ten of them would be most of it.
 */
const PEOPLE: Record<ArenaId, () => Promise<{ actor: Actor }>> = {
  'pm-jo': () => import('./people/pm-jo'),
  'pm-piet': () => import('./people/pm-piet'),
  'pm-nadia': () => import('./people/pm-nadia'),
  'dev-sam': () => import('./people/dev-sam'),
  'dev-lena': () => import('./people/dev-lena'),
  'dev-bo': () => import('./people/dev-bo'),
  'designer-ines': () => import('./people/designer-ines'),
  'designer-theo': () => import('./people/designer-theo'),
  'designer-kim': () => import('./people/designer-kim'),
  boss: () => import('./people/boss'),
};

export const loadActor = async (id: ArenaId): Promise<Actor> =>
  (await PEOPLE[id]()).actor;
