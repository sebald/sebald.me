import { availableParallelism } from 'node:os';
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from 'node:worker_threads';

import { type ArtSet, isProp, loadSet } from './art-set';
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

interface Score {
  planted: number;
  missed: string[];
  /** New findings on somebody else: the fault moved the cast's yardstick */
  falseAlarms: number;
}

const newOnOthers = (findings: Finding[], who: string, clean: Set<string>) =>
  findings.filter(f => f.who !== who && !clean.has(idOf(f))).length;

export async function scoreDrawingFault(
  set: ArtSet,
  { name, rule, plant }: DrawingFault,
): Promise<Score> {
  const clean = new Set(checkDrawings(set).map(idOf));
  const targets = Object.values(set.cast)
    .flatMap(person => Object.values(person))
    .filter(
      ({ who, key }) => !isProp(key) && !clean.has(`${who} ${key} ${rule}`),
    );
  const random = seeded(7 + name.length);
  const score: Score = { planted: SAMPLES, missed: [], falseAlarms: 0 };
  for (let n = 0; n < SAMPLES; n++) {
    const drawing = targets[Math.floor(random() * targets.length)];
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
    score.falseAlarms += newOnOthers(findings, who, clean);
  }
  return score;
}

export function scoreMotionFault(
  set: ArtSet,
  moves: Move[],
  { rule, targets, plant }: MotionFault,
): Score {
  const clean = new Set(checkMotion(set, moves).map(idOf));
  const planted = targets(set);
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
    score.falseAlarms += newOnOthers(findings, who, clean);
  }
  return score;
}

const print = (name: string, { planted, missed, falseAlarms }: Score) =>
  console.log(
    `${`${planted - missed.length}/${planted}`.padEnd(7)}${name}` +
      (missed.length > 0 ? `, missed ${missed.join(', ')}` : '') +
      (falseAlarms > 0 ? `, ${falseAlarms} false alarms on others` : ''),
  );

/** Every planted fault means judging the cast again, so each kind gets its own thread */
const inThread = (dir: string, fault: number) =>
  new Promise<Score>((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), {
      workerData: { dir, fault },
    });
    worker.once('message', resolve);
    worker.once('error', reject);
  });

/** Plants known faults in a set and counts what the studio notices */
export async function validate(dir: string) {
  const set = await loadSet(dir);
  const moves = await trace(set);
  for (const fault of MOTION_FAULTS)
    print(fault.name, scoreMotionFault(set, moves, fault));

  const waiting = DRAWING_FAULTS.map((fault, i) => ({ fault, i }));
  const next = async (): Promise<void> => {
    const job = waiting.shift();
    if (!job) return;
    print(job.fault.name, await inThread(dir, job.i));
    return next();
  };
  // Half the cores, the computer has other work too
  const threads = Math.max(1, availableParallelism() >> 1);
  await Promise.all(Array.from({ length: threads }, next));
}

if (!isMainThread) {
  const { dir, fault } = workerData as { dir: string; fault: number };
  parentPort?.postMessage(
    await scoreDrawingFault(await loadSet(dir), DRAWING_FAULTS[fault]),
  );
}
