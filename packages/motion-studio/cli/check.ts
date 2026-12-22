import { type ArtSet, loadSet } from './art-set';
import { type Finding, checkDrawings } from './drawings';
import { checkMotion } from './motion';
import { trace } from './trace';

export interface Verdict extends Finding {
  /** Why it is meant to be so, from the set's `cast.json` */
  reason?: string;
}

export const withReasons = (
  findings: Finding[],
  { manifest }: ArtSet,
): Verdict[] =>
  findings.map(finding => ({
    ...finding,
    reason:
      manifest.exceptions[`${finding.who} ${finding.key} ${finding.rule}`],
  }));

export async function checkSet(dir: string) {
  const set = await loadSet(dir);
  const moves = await trace(set);
  const verdicts = withReasons(
    [...checkDrawings(set), ...checkMotion(set, moves)],
    set,
  );
  return { set, moves, verdicts };
}

export async function check(dir: string): Promise<boolean> {
  const { set, moves, verdicts } = await checkSet(dir);
  const drawings = Object.values(set.cast).reduce(
    (sum, person) => sum + Object.keys(person).length,
    0,
  );
  const shown = moves.reduce((sum, move) => sum + move.pictures.length, 0);
  const faults = verdicts.filter(({ reason }) => !reason);
  console.log(`${drawings} drawings, ${moves.length} moves, ${shown} pictures`);
  for (const { rule, who, key, text, where } of faults)
    console.log(
      [
        rule.padEnd(12),
        who.padEnd(6),
        key.padEnd(6),
        text,
        where && `| ${where}`,
      ]
        .filter(Boolean)
        .join(' '),
    );
  console.log(
    `${faults.length} faults, ${verdicts.length - faults.length} exceptions with a reason`,
  );
  return faults.length === 0;
}
