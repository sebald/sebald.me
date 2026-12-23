// A configuration against the baseline on one measure, a yes or no per run
// or a percentage (`percent`): the difference of their shares or means, with an interval from a bootstrap that
// resamples the tasks and then the runs within each, so a single task that
// goes one way can't carry the result. Seeded: the same runs give the same
// interval

/** A small seeded generator (mulberry32): numbers in [0, 1) */
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const pick = (rand, list) => list[Math.floor(rand() * list.length)];

/**
 * The mean over every cell together (no cell is empty): the share of yes for
 * a yes or no, each run counted 1 or 0
 */
const share = cells => {
  let sum = 0;
  let of = 0;
  for (const cell of cells) {
    for (const value of cell) sum += value;
    of += cell.length;
  }
  return sum / of;
};

/** The configuration every other one is read against: the kit without its CLI */
export const BASELINE = 'no-cli';

/**
 * The interval level that keeps `comparisons` intervals at a 5% error
 * together (Bonferroni): 0.95 for one, 0.975 for two
 */
export const familyLevel = comparisons => 1 - 0.05 / Math.max(1, comparisons);

/**
 * `runs` are complete runs; `measure` one of MEASURES with `share: true`, or
 * with `percent: true` (a run's value 0 to 100, read as 0 to 1).
 * Only tasks both configurations have answers for count. Null when there is
 * no such task. `level` is the interval's coverage (0.975: two comparisons
 * against the baseline at 5% together)
 */
export const against = (
  runs,
  measure,
  { config, baseline = BASELINE, level = 0.975, samples = 10000, seed = 1 },
) => {
  const values = (who, task) =>
    runs
      .filter(
        run =>
          run.config === who &&
          run.task === task &&
          (measure.of ? measure.of(run) : true),
      )
      .map(run =>
        measure.percent ? measure.value(run) / 100 : measure.value(run) ? 1 : 0,
      );
  const tasks = [...new Set(runs.map(run => run.task))]
    .sort()
    .map(task => ({
      task,
      mine: values(config, task),
      base: values(baseline, task),
    }))
    .filter(({ mine, base }) => mine.length > 0 && base.length > 0);
  if (tasks.length === 0) return null;

  const diff = (mine, base) => share(mine) - share(base);
  const byTask = tasks.map(({ task, mine, base }) => ({
    task,
    diff: diff([mine], [base]),
  }));

  const rand = random(seed);
  const resample = cell => cell.map(() => pick(rand, cell));
  const diffs = [];
  for (let i = 0; i < samples; i++) {
    const drawn = tasks.map(() => pick(rand, tasks));
    diffs.push(
      diff(
        drawn.map(t => resample(t.mine)),
        drawn.map(t => resample(t.base)),
      ),
    );
  }
  diffs.sort((a, b) => a - b);
  const tail = (1 - level) / 2;
  const at = q =>
    diffs[Math.min(diffs.length - 1, Math.floor(q * diffs.length))];

  // Rounded: means of percentages are floats, and the same values summed in
  // another order can differ by 1e-16
  const tally = sign =>
    byTask.filter(t => Math.sign(Math.round(t.diff * 1e9)) === sign).length;
  return {
    measure: measure.id,
    config,
    baseline,
    diff: diff(
      tasks.map(t => t.mine),
      tasks.map(t => t.base),
    ),
    low: at(tail),
    high: at(1 - tail),
    level,
    // The share of draws with no lead: what orders a Holm family
    p: diffs.filter(d => d <= 0).length / diffs.length,
    better: tally(1),
    same: tally(0),
    worse: tally(-1),
    byTask,
  };
};

/**
 * A contrast of several configurations' means on `measure`, `weights` by
 * configuration (`{ a: 0.5, b: 0.5, c: -0.5, d: -0.5 }`: a main effect;
 * `{ a: 1, b: -1, c: -1, d: 1 }`: an interaction), with the same bootstrap
 * as `against`: the tasks, then the runs within each. Only tasks every
 * configuration has answers for count. Null when there is no such task
 */
export const contrast = (
  runs,
  measure,
  weights,
  { level = 0.95, samples = 10000, seed = 1 } = {},
) => {
  const configs = Object.keys(weights);
  const values = (who, task) =>
    runs
      .filter(
        run =>
          run.config === who &&
          run.task === task &&
          (measure.of ? measure.of(run) : true),
      )
      .map(run =>
        measure.percent ? measure.value(run) / 100 : measure.value(run) ? 1 : 0,
      );
  const tasks = [...new Set(runs.map(run => run.task))]
    .sort()
    .map(task => configs.map(c => values(c, task)))
    .filter(cells => cells.every(cell => cell.length > 0));
  if (tasks.length === 0) return null;
  const of = drawn =>
    configs.reduce(
      (sum, c, k) => sum + weights[c] * share(drawn.map(cells => cells[k])),
      0,
    );
  const rand = random(seed);
  const draws = [];
  for (let i = 0; i < samples; i++)
    draws.push(
      of(
        tasks
          .map(() => pick(rand, tasks))
          .map(cells => cells.map(cell => cell.map(() => pick(rand, cell)))),
      ),
    );
  draws.sort((a, b) => a - b);
  const tail = (1 - level) / 2;
  const at = q =>
    draws[Math.min(draws.length - 1, Math.floor(q * draws.length))];
  return {
    measure: measure.id,
    weights,
    diff: of(tasks),
    low: at(tail),
    high: at(1 - tail),
    level,
    tasks: tasks.length,
  };
};
