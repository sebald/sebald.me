import type { Arena } from '../lib/arena/arena';
import type { ArenaCast, ArenaId } from '../lib/arena/cast';
import { loadActor } from '../lib/arena/load';
import type { ArenaPainter } from './arena-draw';
import type { MakeProps } from './arena-props/kit';
import { ARENA_ROOMS, ARENA_SHEETS } from './arena-sheets';
import { loadImage } from './sheets';

export const PROPS: Record<ArenaId, () => Promise<{ props: MakeProps }>> = {
  'pm-jo': () => import('./arena-props/pm-jo'),
  'pm-piet': () => import('./arena-props/pm-piet'),
  'pm-nadia': () => import('./arena-props/pm-nadia'),
  'dev-sam': () => import('./arena-props/dev-sam'),
  'dev-lena': () => import('./arena-props/dev-lena'),
  'dev-bo': () => import('./arena-props/dev-bo'),
  'designer-ines': () => import('./arena-props/designer-ines'),
  'designer-theo': () => import('./arena-props/designer-theo'),
  'designer-kim': () => import('./arena-props/designer-kim'),
  boss: () => import('./arena-props/boss'),
};

/** One duel's arena: what happens in it, and what paints it */
export interface Fight {
  arena: Arena;
  painter: ArenaPainter;
}

/** Fetches what this duel needs and nothing else: two people and a room */
export const loadFight = async (cast: ArenaCast): Promise<Fight> => {
  const { left, right, scene } = cast;
  const person = async (id: ArenaId) => {
    const [actor, sheet, { props }] = await Promise.all([
      loadActor(id),
      loadImage(ARENA_SHEETS[id].src),
      PROPS[id](),
    ]);
    return { actor, sheet, props };
  };
  const [{ Arena }, { createArenaPainter }, room, l, r] = await Promise.all([
    import('../lib/arena/arena'),
    import('./arena-draw'),
    loadImage(ARENA_ROOMS[scene].src),
    person(left),
    person(right),
  ]);
  return {
    arena: new Arena({ left: l.actor, right: r.actor }),
    painter: createArenaPainter({
      scene,
      room,
      people: new Map([
        [left, l],
        [right, r],
      ]),
    }),
  };
};
