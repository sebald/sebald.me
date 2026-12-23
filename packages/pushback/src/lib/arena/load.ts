import type { Actor, ArenaId } from './cast';

/**
 * A person's drawings and moves are fetched when they fight, not with the
 * page: ten of them would be most of it.
 */
const PEOPLE: Record<ArenaId, () => Promise<{ actor: Actor }>> = {
  'pm-jo': () => import('./people/pm-jo'),
  'pm-piet': () => import('./people/pm-piet'),
  'pm-nadia': () => import('./people/pm-nadia'),
  'dev-bo': () => import('./people/dev-bo'),
};

export const loadActor = async (id: ArenaId): Promise<Actor> =>
  (await PEOPLE[id]()).actor;
