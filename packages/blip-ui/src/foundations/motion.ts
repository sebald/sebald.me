import { utilityOf } from './classes.ts';

/** The longest a UI element's transition may take */
export const MOTION_MS = 300;

/** The kit's curves, as Tailwind classes */
export const MOTION_EASE = ['ease-bui-out', 'ease-bui-in-out'] as const;

export interface Transition {
  transitions: string[];
  eased: boolean;
  ms: number[];
}

export const transitionOf = (tokens: readonly string[]): Transition | null => {
  const utilities = tokens.map(utilityOf);
  const transitions = tokens.filter((_, i) => {
    const u = utilities[i]!;
    return /^transition(?:-|$)/.test(u) && u !== 'transition-none';
  });
  if (transitions.length === 0) return null;
  return {
    transitions,
    eased: utilities.some(u => (MOTION_EASE as readonly string[]).includes(u)),
    ms: utilities.flatMap(u => {
      const plain = /^duration-(\d+)$/.exec(u);
      if (plain) return [Number(plain[1])];
      // One, or one per property: `duration-[100ms,200ms]`
      const list = /^duration-\[([\d.]+m?s(?:,[\d.]+m?s)*)\]$/.exec(u);
      return (list?.[1]!.split(',') ?? []).map(time =>
        time.endsWith('ms') ? parseFloat(time) : parseFloat(time) * 1000,
      );
    }),
  };
};

/**
 * What breaks the rule in a source's class strings: a string with a
 * transition must name its properties, take one of the kit's curves and
 * a duration within `MOTION_MS`
 */
export const transitionFaults = (source: string): string[] =>
  [...source.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)].flatMap(match => {
    const t = transitionOf(
      (match[1] ?? match[2] ?? match[3]!).split(/\s+/).filter(Boolean),
    );
    if (!t) return [];
    const named = t.transitions.map(utilityOf);
    const faults: string[] = [];
    for (const u of named)
      if (u === 'transition' || u === 'transition-all')
        faults.push(`${u}: name the properties`);
    if (!t.eased)
      faults.push(`${named.join(' ')}: on ${MOTION_EASE.join(' or ')}`);
    if (t.ms.length === 0 || t.ms.some(n => n > MOTION_MS))
      faults.push(`${named.join(' ')}: a duration of ${MOTION_MS} ms or under`);
    return faults;
  });

/**
 * The keyframe animations in a stylesheet (`--animate-*`) that don't
 * step, by name
 */
export const glidingArt = (css: string): string[] =>
  [...css.matchAll(/--animate-([\w-]+):\s*([^;]+);/g)]
    .filter(match => !/steps\(/.test(match[2]!))
    .map(match => match[1]!);
