import { type ArtSet, hasPlayer, loadSet } from './art-set';
import { type Finding, checkDrawings } from './drawings';
import { checkMotion, onePerCause, unmarkedSeats } from './motion';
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

/** An exception left behind would hide the next real fault in that place */
export const unusedExceptions = (findings: Finding[], { manifest }: ArtSet) => {
  const found = new Set(
    findings.map(({ who, key, rule }) => `${who} ${key} ${rule}`),
  );
  return Object.keys(manifest.exceptions).filter(id => !found.has(id));
};

export async function checkSet(dir: string) {
  const set = await loadSet(dir);
  const moves = hasPlayer(set) ? await trace(set) : [];
  const verdicts = withReasons(
    [...checkDrawings(set), ...onePerCause(checkMotion(set, moves))],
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
  console.log(
    hasPlayer(set)
      ? `${drawings} drawings, ${moves.length} moves, ${shown} pictures`
      : `${drawings} drawings, no player and so no moves`,
  );
  for (const { rule, who, key, text, where, also } of faults)
    console.log(
      [
        rule.padEnd(12),
        who.padEnd(6),
        key.padEnd(6),
        text,
        where && `| ${where}`,
        also && `(also ${also.join(', ')})`,
      ]
        .filter(Boolean)
        .join(' '),
    );
  console.log(
    `${faults.length} faults, ${verdicts.length - faults.length} exceptions with a reason`,
  );
  const unused = unusedExceptions(verdicts, set);
  if (unused.length > 0)
    console.log(
      `Exceptions that match nothing any more, take them out of cast.json: ${unused.join(', ')}`,
    );
  const unmarked = unmarkedSeats(set);
  if (unmarked.length > 0)
    console.log(
      `Seats without a mark in cast.json, look at them: ${unmarked.join(', ')}`,
    );
  return faults.length === 0;
}
