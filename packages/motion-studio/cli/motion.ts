import { type ArtSet, type Drawing, guardOf } from './art-set';
import type { Finding } from './drawings';
import { breaksIn } from './flow';
import { measure } from './measure';
import { isGesture } from './player';
import type { Move } from './trace';

/** Sitting after a loss and after a fall: the drawings with a body on the floor */
export const SEATS = ['k6', 'h5'];
/** Thrown up by a hit. It leaves the floor from standing, so it may be low for longer */
const THROWN = 'h4';
/** Rising from the floor: drawn high, but shown from the ground up on purpose */
const GETTING_UP = 'h6';

/** Rows between a seat and the floor: from its mark in `cast.json`, or guessed from the outline */
const seatGap = (drawing: Drawing, { seats }: ArtSet['manifest']) => {
  const mark = seats?.[`${drawing.who} ${drawing.key}`];
  return mark === undefined
    ? measure(drawing).gap
    : drawing.height - 1 - drawing.hang - mark;
};

/** Sitting drawings without a mark, where a hovering body can go unnoticed */
export const unmarkedSeats = ({ cast, manifest }: ArtSet) =>
  manifest.people.flatMap(who =>
    SEATS.filter(
      key => cast[who][key] && manifest.seats?.[`${who} ${key}`] === undefined,
    ).map(key => `${who} ${key}`),
  );

const FLOW: string[] = ['jerky', 'sliding', 'flash', 'stiff'];

/** One script moves everybody who is hit by the same attack, so its mistake is reported once */
export function onePerCause(findings: Finding[]): Finding[] {
  const first = new Map<string, Finding>();
  return findings.flatMap(finding => {
    const [left, name, against] = finding.where?.split(' ') ?? [];
    // Only who is hit shares a script: everybody attacks and gestures on their own
    if (!FLOW.includes(finding.rule) || against !== 'against') return [finding];
    if (finding.who === left) return [finding];
    const cause = [left, name, finding.key, finding.rule].join(' ');
    const known = first.get(cause);
    if (known) {
      (known.also ??= []).push(finding.who);
      return [];
    }
    const kept = { ...finding };
    first.set(cause, kept);
    return [kept];
  });
}

/** Judges what the pictures show one after the other */
export function checkMotion(
  { cast, manifest }: ArtSet,
  moves: Move[],
): Finding[] {
  const worst = new Map<string, Finding>();
  const add = (finding: Finding) => {
    const id = `${finding.who} ${finding.key} ${finding.rule}`;
    if ((worst.get(id)?.score ?? -1) < finding.score) worst.set(id, finding);
  };

  for (const { left, right, name, pictures } of moves) {
    const move = `${left} ${name}${isGesture(name) ? '' : ` against ${right}`}`;
    for (const side of [0, 1] as const) {
      const who = side === 0 ? left : right;
      const flow = {
        guard: guardOf(manifest),
        wheels: manifest.seated.includes(who),
      };
      for (const { at, ...found } of breaksIn(pictures, side, flow))
        add({ who, ...found, where: `${move} t${at}` });
      let still = 0;
      let low = 0;
      pictures.forEach(({ sides, frozen }, i) => {
        const now = sides[side];
        const before = pictures[i - 1]?.sides[side];
        if (now.off || before?.off) {
          still = low = 0;
          return;
        }
        const drawing = cast[who][now.f];
        const m = measure(drawing);
        const where = `${move} t${i}`;
        const same = before?.f === now.f;

        still = same && before.y === now.y && now.y === 0 ? still + 1 : 1;
        const gap = SEATS.includes(now.f) ? seatGap(drawing, manifest) : 0;
        if (now.y === 0 && still === 12 && gap >= 3)
          add({
            who,
            key: now.f,
            rule: 'floating',
            score: gap,
            text: `body hangs ${gap} px above the floor`,
            where,
          });
        if (
          now.y === 0 &&
          still === 30 &&
          m.offBalance > 12 &&
          m.gap > 16 &&
          !manifest.seated.includes(who)
        )
          add({
            who,
            key: now.f,
            rule: 'unbalanced',
            score: m.offBalance,
            text: `body centre ${m.offBalance.toFixed(0)} px beside the only foot`,
            where,
          });

        const lift = now.f === GETTING_UP ? 0 : drawing.lift;
        // Below the floor is a hole, not a body kneeling on it
        const tooLow = lift >= 6 && now.y >= 0 && now.y < lift * 0.4 && !frozen;
        low = tooLow ? (low > 0 && same ? low + 1 : 1) : 0;
        if (low === (now.f === THROWN ? 6 : 3))
          add({
            who,
            key: now.f,
            rule: 'air-pose',
            score: lift - now.y,
            text: `drawn ${lift} px above the floor, shown at ${now.y}`,
            where,
          });

        if (
          before &&
          !same &&
          before.f !== 'blink' &&
          now.f !== 'blink' &&
          Math.min(now.y, before.y) >= 0 &&
          (lift >= 6 || now.y > 4 || before.y > 4)
        ) {
          const height = ({ f, y, sink }: typeof now) => {
            const shown = cast[who][f];
            return (
              shown.height - measure(shown).centre.y - shown.hang + y - sink / 2
            );
          };
          const leap = height(now) - height(before);
          if (Math.abs(leap) >= 21)
            add({
              who,
              key: `${before.f}>${now.f}`,
              rule: 'height-jump',
              score: Math.abs(leap),
              text: `body centre ${leap > 0 ? 'up' : 'down'} ${Math.abs(leap).toFixed(0)} px in one picture`,
              where,
            });
        }
      });
    }
  }
  return [...worst.values()].sort(
    (a, b) => a.rule.localeCompare(b.rule) || b.score - a.score,
  );
}
