/**
 * Seeded random numbers for the game (mulberry32). The state is a plain
 * number, so a reducer can keep it in its state and stay pure: the same
 * seed always plays the same duel, which is what the tests and the
 * simulation rely on.
 */
type RngState = number;

/** Turn any number into a usable state; a seed of 0 would stick at 0 */
export const seedRng = (seed: number): RngState => seed >>> 0 || 0x9e3779b9;

export class Rng {
  state: RngState;

  constructor(state: RngState) {
    this.state = state;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  }

  int(n: number) {
    return Math.floor(this.next() * n);
  }

  chance(p: number) {
    return this.next() < p;
  }

  pick<T>(items: readonly T[]): T | undefined {
    return items.length === 0 ? undefined : items[this.int(items.length)];
  }

  shuffle<T>(items: readonly T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      [result[i], result[j]] = [result[j]!, result[i]!];
    }
    return result;
  }

  sample<T>(items: readonly T[], n: number): T[] {
    return this.shuffle(items).slice(0, n);
  }
}
