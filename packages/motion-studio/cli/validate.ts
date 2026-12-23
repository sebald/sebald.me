import { once } from 'node:events';
import { availableParallelism } from 'node:os';
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from 'node:worker_threads';

import { type ArtSet, guardOf, hasPlayer, isProp, loadSet } from './art-set';
import { type Finding, checkDrawings } from './drawings';
import {
  DRAWING_FAULTS,
  type DrawingFault,
  MOTION_FAULTS,
  type MotionFault,
  seeded,
} from './faults';
import { checkMotion } from './motion';
import { type Move, trace } from './trace';

const SAMPLES = 16;
const idOf = ({ who, key, rule }: Finding) => `${who} ${key} ${rule}`;

export interface Score {
  planted: number;
  missed: string[];
  /** New findings on any other drawing, the same person's too: the fault moved the yardstick */
  falseAlarms: number;
}

const newOnOthers = (
  findings: Finding[],
  { who, key }: { who: string; key: string },
  clean: Set<string>,
) =>
  findings.filter(
    f =>
      !(f.who === who && f.key.split('>').includes(key)) && !clean.has(idOf(f)),
  ).length;

export async function scoreDrawingFault(
  set: ArtSet,
  { name, rule, onlyGuard, plant }: DrawingFault,
): Promise<Score> {
  const clean = new Set(checkDrawings(set).map(idOf));
  const targets = Object.values(set.cast)
    .flatMap(person => Object.values(person))
    .filter(
      ({ who, key }) =>
        (onlyGuard ? key === guardOf(set.manifest) : !isProp(key)) &&
        !clean.has(`${who} ${key} ${rule}`),
    );
  const random = seeded(7 + name.length);
  const chosen = onlyGuard
    ? targets
    : Array.from(
        { length: SAMPLES },
        () => targets[Math.floor(random() * targets.length)],
      );
  const score: Score = { planted: chosen.length, missed: [], falseAlarms: 0 };
  for (const drawing of chosen) {
    const { who, key } = drawing;
    const pixels = await plant(drawing, set, random);
    const findings = checkDrawings({
      ...set,
      cast: {
        ...set.cast,
        [who]: { ...set.cast[who], [key]: { ...drawing, pixels } },
      },
    });
    if (!findings.some(f => idOf(f) === `${who} ${key} ${rule}`))
      score.missed.push(`${who} ${key}`);
    score.falseAlarms += newOnOthers(findings, drawing, clean);
  }
  return score;
}

export function scoreMotionFault(
  set: ArtSet,
  moves: Move[],
  { rule, targets, plant }: MotionFault,
): Score {
  const clean = new Set(checkMotion(set, moves).map(idOf));
  // One that is faulty already proves nothing
  const planted = targets(set, moves).filter(
    ({ who, key }) =>
      ![...clean].some(id => {
        const [person, drawing, found] = id.split(' ');
        return (
          person === who && found === rule && drawing.split('>').includes(key)
        );
      }),
  );
  const score: Score = { planted: planted.length, missed: [], falseAlarms: 0 };
  for (const target of planted) {
    const { who, key } = target;
    const changed = plant(set, moves, target);
    const findings = checkMotion(changed.set, changed.moves);
    if (
      !findings.some(
        f =>
          f.who === who &&
          f.rule === rule &&
          f.key.split('>').includes(key) &&
          !clean.has(idOf(f)),
      )
    )
      score.missed.push(`${who} ${key}`);
    score.falseAlarms += newOnOthers(findings, target, clean);
  }
  return score;
}

const print = (name: string, { planted, missed, falseAlarms }: Score) =>
  console.log(
    `${`${planted - missed.length}/${planted}`.padEnd(8)}${name}` +
      (missed.length > 0 ? `, missed ${missed.join(', ')}` : '') +
      (falseAlarms > 0 ? `, ${falseAlarms} false alarms on others` : ''),
  );

/** Plants known faults in a set and counts what the studio notices */
export async function validate(
  dir: string,
  report: (name: string, score: Score) => void = print,
) {
  const set = await loadSet(dir);
  if (hasPlayer(set)) {
    const moves = await trace(set);
    for (const fault of MOTION_FAULTS)
      report(fault.name, scoreMotionFault(set, moves, fault));
  }

  // Every planted fault means judging the cast again, so threads share the
  // work. A thread loads and judges the whole set before its first fault, so
  // each takes the next kind when it is done instead of a new one per kind.
  // Half the cores, the computer has other work too
  const threads = Math.min(
    DRAWING_FAULTS.length,
    Math.max(1, availableParallelism() >> 1),
  );
  const waiting = [...DRAWING_FAULTS.keys()];
  await Promise.all(
    Array.from({ length: threads }, async () => {
      const worker = new Worker(new URL(import.meta.url), { workerData: dir });
      try {
        for (let i = waiting.shift(); i !== undefined; i = waiting.shift()) {
          worker.postMessage(i);
          const [score] = (await once(worker, 'message')) as [Score];
          report(DRAWING_FAULTS[i].name, score);
        }
      } finally {
        await worker.terminate();
      }
    }),
  );
}

if (!isMainThread) {
  const set = loadSet(workerData as string);
  parentPort?.on('message', async (fault: number) => {
    parentPort?.postMessage(
      await scoreDrawingFault(await set, DRAWING_FAULTS[fault]),
    );
  });
}
