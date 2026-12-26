import type { Pose } from '../sprites';
import type { Actor, DrawingId } from './cast';

const STILL: Record<Exclude<Pose, 'win'>, DrawingId> = {
  idle: 'k1',
  talk: 'k2',
  taunt: 'k3',
  flinch: 'h1',
  lose: 'k6',
};

/** Pleased with themselves, after a duel won */
export const pleasedOf = (actor: Actor): DrawingId => actor.smug ?? 'k3';

/**
 * The drawing that stands for a pose when nothing moves. The win is held
 * until the result: where the dance ends, not a jump that never lands
 */
export const stillFor = (actor: Actor, pose: Pose): DrawingId =>
  pose === 'win' ? pleasedOf(actor) : STILL[pose];
