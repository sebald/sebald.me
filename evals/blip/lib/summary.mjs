// `summary.md`: the measures per configuration and per task, with the number
// of runs behind each

import {
  configOrder,
  failsByStatement,
  isResult,
  MEASURES,
  reachLine,
  timedOut as isTimedOut,
} from './aggregate.mjs';
import { against, BASELINE, familyLevel } from './compare.mjs';
import {
  fourArmRuleFor,
  fourArmVerdict,
  LADDER_RULE,
  ladderReported,
  ladderVerdict,
  ruleFor,
  SWEEP_REVIEW_RULE,
  SWEEP_RULE,
  verdict,
} from './rule.mjs';

const num = n =>
  Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));

const cell = (measure, summary) => {
  const value = summary?.measures[measure.id];
  if (!value) return '-';
  if (measure.share)
    return `${Math.round((100 * value.yes) / value.of)}% (${value.yes}/${value.of})`;
  return value.min === value.max
    ? `${num(value.median)}`
    : `${num(value.median)} (${num(value.min)} to ${num(value.max)})`;
};

/** The median, or the share, as one number, for the change against the configuration before */
const point = (measure, summary) => {
  const value = summary?.measures[measure.id];
  if (!value) return null;
  return measure.share ? value.yes / value.of : value.median;
};

/** A difference of shares in percentage points, signed */
const pp = diff => `${diff > 0 ? '+' : ''}${Math.round(diff * 100)} pp`;

const delta = (measure, now, before) => {
  const [a, b] = [point(measure, now), point(measure, before)];
  if (a === null || b === null) return '';
  const diff = a - b;
  if (diff === 0) return '0';
  if (measure.share) return pp(diff);
  return diff > 0 ? `+${num(diff)}` : num(diff);
};

/**
 * A Markdown table laid out as oxfmt writes it (columns padded, the first to
 * the left, the rest to the right), so a collect needs no format pass after.
 * Widths count code points: a wide character (an emoji, CJK) would pad short
 */
const table = (header, rows) => {
  const cells = [header, ...rows].map(row =>
    header.map((_, i) => String(row[i] ?? '')),
  );
  const length = text => [...text].length;
  const widths = header.map((_, i) =>
    Math.max(3, ...cells.map(row => length(row[i]))),
  );
  const pad = (text, i) => {
    const space = ' '.repeat(widths[i] - length(text));
    return i === 0 ? text + space : space + text;
  };
  const line = row => `| ${row.join(' | ')} |`;
  const [head, ...body] = cells.map(row => line(row.map(pad)));
  const rule = widths.map((w, i) =>
    i === 0 ? '-'.repeat(w) : `${'-'.repeat(w - 1)}:`,
  );
  return [head, line(rule), ...body].join('\n');
};

const list = items => items.map(item => `- ${item}`).join('\n');

const oneLine = text => String(text).replace(/\s+/g, ' ').trim();

const VERDICTS = ['pass', 'fail', 'error', 'skipped'];

/**
 * Failed in many runs: in a quarter of the runs it was judged in or more,
 * and at least twice
 */
const OFTEN = 0.25;
const failedOften = s => s.failed >= 2 && s.failed / s.judged >= OFTEN;

const sumOf = (runs, kind) => {
  const sum = { pass: 0, fail: 0, error: 0, skipped: 0 };
  for (const run of runs)
    for (const verdict of VERDICTS) sum[verdict] += run.judge[kind][verdict];
  return sum;
};

/**
 * The judge's part (measure 3): what it was, the answers by task with the
 * unstated statements on their own, and every statement it failed with its
 * evidence, for reading
 */
const rubricSection = results => {
  const { judge, runs } = results;
  const judged = runs.filter(run => run.judge);
  const out = ['## Rubric (the judge)'];
  out.push(
    `Judge ${judge.models.map(m => `\`${m}\``).join(', ')}, prompt \`${judge.prompt}\`, one question per statement. ` +
      `Cost of the answers recorded here: $${judge.costUsd.toFixed(2)} (an estimate at API prices, not a charge). ` +
      `${judged.length} of ${runs.length} runs judged.`,
  );
  const byCode = judged.reduce(
    (sum, run) =>
      sum +
      (run.judge.statements ?? []).filter(st => st.decidedBy === 'code').length,
    0,
  );
  const all = judged.reduce(
    (sum, run) => sum + (run.judge.statements ?? []).length,
    0,
  );
  if (byCode)
    out.push(
      `Of the ${all} answers, ${byCode} are decided by code, not asked: the statements with a \`check\` (\`lib/checks.mjs\`), the same each time and at no cost. The judge answers the rest.`,
    );
  const row = (name, t) => [
    name,
    String(t.pass),
    String(t.fail),
    String(t.error),
    String(t.skipped),
  ];
  const tasks = [...new Set(judged.map(run => run.task))].sort();
  out.push(
    table(
      ['statements', 'pass', 'fail', 'judge error', 'skipped'],
      [
        row('stated, all', sumOf(judged, 'stated')),
        row('unstated, all (on their own)', sumOf(judged, 'unstated')),
        ...tasks.flatMap(task => {
          const mine = judged.filter(run => run.task === task);
          return [
            row(`${task}: stated`, sumOf(mine, 'stated')),
            row(`${task}: unstated`, sumOf(mine, 'unstated')),
          ];
        }),
      ],
    ),
  );
  const answers = judged.flatMap(run =>
    run.judge.statements.map(statement => ({ run, statement })),
  );
  const skipped = answers.filter(a => a.statement.verdict === 'skipped');
  if (skipped.length)
    out.push(
      `${skipped.length} statements were not judged because their screenshot does not exist (the rendered layer writes them); they are left out of the shares.`,
    );
  const errors = answers.filter(a => a.statement.verdict === 'error');
  if (errors.length) {
    out.push('### Judge errors');
    out.push(
      list(
        errors.map(
          ({ run, statement }) =>
            `\`${run.id}\` \`${statement.key}\`: ${oneLine(statement.evidence)}`,
        ),
      ),
    );
  }
  // A statement failed in many runs is a common fault or the judge's blind
  // spot; the hand labels see it once, so each is read here before the rest
  const often = failsByStatement(judged).filter(failedOften);
  out.push('### Failed in many runs');
  out.push(
    often.length
      ? `Failed in at least ${Math.round(OFTEN * 100)}% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:\n\n` +
          list(
            often.map(
              s =>
                `\`${s.key}\`${s.unstated ? ' (unstated)' : ''}: ${reachLine(s)}. \`${s.evidence.run}\`: ${oneLine(s.evidence.text)}`,
            ),
          )
      : 'None.',
  );
  for (const [unstated, heading] of [
    [false, 'Failed statements'],
    [true, 'Failed unstated statements'],
  ]) {
    const failed = answers.filter(
      a => a.statement.verdict === 'fail' && a.statement.unstated === unstated,
    );
    out.push(`### ${heading}`);
    out.push(
      failed.length
        ? list(
            failed.map(
              ({ run, statement }) =>
                `\`${run.id}\` \`${statement.key}\` (${statement.from === 'screenshot' ? `screenshot ${statement.screenshot}` : 'diff'}): ${oneLine(statement.evidence)}`,
            ),
          )
        : 'None.',
    );
  }
  return out;
};

export const writeSummary = ({
  results,
  comparison,
  writeups = [],
  agreement = null,
  spots = null,
  fourArm = null,
}) => {
  const {
    label,
    collector,
    cli,
    runs,
    skipped = [],
    aggregate,
    candidates,
    layers = [],
  } = results;
  const { configs, tasks, groups } = aggregate;
  const out = [];

  out.push(`# Blip eval: ${label}`);
  out.push(
    `Collector \`${collector.version}\`, Blip CLI \`${cli.version}\`. ${runs.length} runs, ` +
      `${runs.filter(isResult).length} results (${runs.filter(isTimedOut).length} timed out, each a failure on the clean runs). Medians, with the ` +
      `lowest and highest of the repetitions in brackets; a share is runs of the runs it ` +
      `applies to. ${
        layers.includes('rendered')
          ? 'Layers 1 and 2: the rendered pass is in.'
          : 'Layer 1 only.'
      } ${results.judge ? 'The judge is in.' : 'No judged measures yet.'} ${
        layers.includes('validate')
          ? '`blip validate` is in, with this checkout’s CLI.'
          : 'No `validate` measures yet.'
      }`,
  );

  // Hand-written files beside this one, which a new collect leaves alone
  if (writeups.length)
    out.push(
      `Write-ups: ${writeups.map(name => `[\`${name}\`](${encodeURI(name)})`).join(', ')}.`,
    );

  // The pre-registered rule, on its own label only
  const RULE = ruleFor(label);
  if (RULE) {
    const said = read =>
      read.outcome === 'not read'
        ? `**Not read yet**: ${read.why}.`
        : `**${read.outcome === 'win' ? 'Win' : 'No win'}**: ${pp(read.result.diff)}, interval ${pp(read.result.low)} to ${pp(read.result.high)}, tasks better / same / worse ${read.result.better} / ${read.result.same} / ${read.result.worse}.`;
    const read = verdict(runs, { agreement, spots, rule: RULE });
    out.push('## Decision');
    out.push(
      `The rule committed before this label ran (\`lib/rule.mjs\`, \`${RULE.label}\`): \`${RULE.config}\` against \`${RULE.baseline}\` on \`${RULE.measure}\`, ${RULE.tasks.length} tasks × ${RULE.reps} repetitions; a win is the ${100 * RULE.level}% interval's lower end above 0 and a difference of at least ${pp(RULE.minDiff)}. ${RULE.judgeCheck === 'second' ? `It counts only once the judge is right on at least ${100 * RULE.agreement}% of the statements a second model read (\`labels.mjs second\`): where both readings agree, or where a person settled a disagreement for the judge.` : `It counts only once \`node evals/blip/labels.mjs compare\` says the judge agrees with the hand labels on at least ${100 * RULE.agreement}% of the statements.`}${RULE.spots ? ` And only when a person, answering at least ${RULE.spots.each} random and ${RULE.spots.each} split verdicts cold (\`labels.mjs spot\`), finds at most ${RULE.spots.wrong} of them wrong.` : ''}`,
    );
    out.push(said(read));
    // What the win is made of: asked only once there is one
    if (RULE === SWEEP_RULE && read.outcome === 'win') {
      out.push(
        `Then \`${SWEEP_REVIEW_RULE.config}\` against \`${SWEEP_REVIEW_RULE.baseline}\`, the same second look without Blip: more than a second look when the interval's lower end is above 0.`,
      );
      out.push(
        said(verdict(runs, { agreement, spots, rule: SWEEP_REVIEW_RULE })),
      );
    }
  }

  // Four-arm's gate and Holm pair, on its own label only
  const R = fourArmRuleFor(label);
  if (R) {
    const said = (read, level) =>
      read.outcome === 'not read'
        ? `**Not read**: ${read.why}.`
        : `**${read.outcome === 'win' ? 'Shown' : 'Not shown'}** (${100 * level}%): ${pp(read.result.diff)}, interval ${pp(read.result.low)} to ${pp(read.result.high)}, tasks better / same / worse ${read.result.better} / ${read.result.same} / ${read.result.worse}.`;
    const four = fourArmVerdict(runs, {
      rule: R,
      answers: fourArm ?? { code: null, settle: null },
    });
    out.push('## Decision');
    out.push(
      `The rule written before this label was collected (\`lib/rule.mjs\`, tasks, rubrics and tickets frozen at the tag \`four-arm-frozen\`), on \`${R.measure}\`, ${R.tasks.length} tasks × ${R.reps} repetitions. The gate: \`${R.config}\` against \`${R.baseline}\`, shown when the ${100 * R.level}% interval's lower end is above 0 and the lead at least ${pp(R.minDiff)}. Only then a Holm pair, any lead: \`${R.config}\` against ${R.pair.map(b => `\`${b}\``).join(' and ')}; if either's ${100 * R.pairLevel}% interval has its lower end above 0, that one is shown and the other is read at ${100 * R.level}%, otherwise neither is shown. A comparison is read only when the code check and the judge check (\`lib/bounds.mjs\`), computed at the level it is read at from the owner's answers in \`labels/${R.label}/${R.answers.code}/\` and \`${R.answers.settle}/\`, stand for it. "Not shown" means the run couldn't tell at this size, never that there is no difference.`,
    );
    out.push(
      `Gate, \`${R.config}\` against \`${R.baseline}\`: ${said(four.gate, R.level)}`,
    );
    for (const b of R.pair)
      out.push(
        `\`${R.config}\` against \`${b}\`: ${said(four.pair[b], four.pair[b].result?.level ?? R.level)}`,
      );
    for (const { config, baseline, result } of four.reported)
      out.push(
        `Reported, not decided, \`${config}\` against \`${baseline}\`: ${result ? `${pp(result.diff)}, interval ${pp(result.low)} to ${pp(result.high)}` : 'not read'}.`,
      );
  }

  // Ladder's four pairs, Holm across them, on its own label only
  if (label === LADDER_RULE.label) {
    const L = LADDER_RULE;
    const v = ladderVerdict(runs, {
      answers: fourArm ?? { second: null, settle: null, cold: null },
    });
    const interval = r =>
      `${pp(r.diff)}, interval ${pp(r.low)} to ${pp(r.high)}, tasks better / same / worse ${r.better} / ${r.same} / ${r.worse}`;
    out.push('## Decision');
    out.push(
      `The rule written before this label was collected (\`lib/rule.mjs\`, \`docs/blip-harness/tasks/ladder.md\`), on \`${L.measure}\`, ${L.tasks.length} tasks × ${L.reps} repetitions in each of five setups. \`${L.baseline}\` against each of ${L.pairs.map(p => `\`${p}\``).join(', ')}, Holm across the four at ${100 * L.alpha}%: taken in the order of their bootstrap p, the first read at ${(100 * (1 - L.alpha / 4)).toFixed(2)}%, the next at ${(100 * (1 - L.alpha / 3)).toFixed(2)}%, and so on; one is shown when its interval's lower end is above 0; the first not shown stops the rest. It is read on the corrected verdicts: the second reading (\`labels/${L.label}/${L.answers.second}/\`) read every kit verdict again, code's and the judge's, passes and fails, and where it disagreed the owner's answer (\`${L.answers.settle}/\`) replaces the verdict. The cold round (\`${L.answers.cold}/\`, ${L.cold.count} statements answered before any verdict was seen) stops the decision when more than ${L.cold.wrong} go against the corrected verdicts. "Not shown" means the run couldn't tell at this size, never that there is no difference.`,
    );
    if (v.outcome === 'not read') out.push(`**Not read**: ${v.why}.`);
    else
      for (const pair of v.order) {
        const x = v.pairs[pair];
        out.push(
          `\`${L.baseline}\` against \`${pair}\` (${(100 * x.level).toFixed(2)}%): ${
            x.outcome === 'win'
              ? `**Shown**: ${interval(x.result)}.`
              : x.outcome === 'not read'
                ? `**Not read**: ${x.why}.`
                : `**Not shown**${x.result ? `: ${interval(x.result)}` : ''}${x.why ? ` (${x.why})` : ''}.`
          }`,
        );
      }
    if (v.outcome === 'read')
      out.push(`The owner's answers changed ${v.changed} verdicts.`);
    for (const pair of L.pairs) {
      const r = v.reported[pair].result;
      const raw = v.asCame[pair].result;
      if (r)
        out.push(
          `Reported, not decided, \`${L.baseline}\` against \`${pair}\` at 95%: ${interval(r)}${v.outcome === 'read' && raw ? `; on the verdicts as they came, ${interval(raw)}` : ''}.`,
        );
    }
    if (v.outcome === 'read') {
      const more = ladderReported(v.runs);
      const cell = r =>
        r ? `${pp(r.diff)} (${pp(r.low)} to ${pp(r.high)})` : '–';
      out.push(
        `Also reported, never decided, each at 95% (\`ladder-statements.json\`): the statement share over the kit statements tagged \`does\`, \`avoids\` and \`both\`; the decision read on the runs that use the kit only; the decision without the ${more.left} runs that left their folder; and \`no-rules\` without the statements citing a rule the docs pages cover only partly or not at all.`,
      );
      out.push(
        table(
          [
            `\`${L.baseline}\` against`,
            'does',
            'avoids',
            'both',
            'kit users only',
            'without leavers',
          ],
          L.pairs.map(pair => [
            `\`${pair}\``,
            cell(more.byTag.does[pair]),
            cell(more.byTag.avoids[pair]),
            cell(more.byTag.both[pair]),
            cell(more.kitUsers[pair]),
            cell(more.withoutLeavers[pair]),
          ]),
        ),
      );
      out.push(
        `\`${L.baseline}\` against \`no-rules\` without those statements (70): ${cell(more.withoutWeak)}; without the 15 that rest on such rules alone: ${cell(more.withoutWeakOnly)}.`,
      );
      out.push(
        `The 2×2 of docs pages and rules, on \`${L.measure}\`, reported only (the interaction can't be shown at this size): rules ${cell(more.effects.rules)}, docs pages ${cell(more.effects.docsPages)}, interaction ${cell(more.effects.interaction)} (negative: each adds less when the other is there).`,
      );
    }
  }

  out.push('## Runs');
  out.push(
    table(
      ['configuration', 'all', ...tasks],
      configs.map(config => [
        config,
        String(groups[config].all.runs),
        ...tasks.map(task => String(groups[config].tasks[task]?.runs ?? 0)),
      ]),
    ),
  );

  // The decision rule's numbers: each configuration against the baseline on
  // the measures the rule reads, every task together
  const done = runs.filter(isResult);
  const others = configs.filter(config => config !== BASELINE);
  const level = familyLevel(others.length);
  const compared = MEASURES.filter(m => m.decision).flatMap(measure =>
    others
      .map(config => against(done, measure, { config, level }))
      .filter(Boolean),
  );
  if (configs.includes(BASELINE) && compared.length > 0) {
    out.push(`## Against ${BASELINE}`);
    out.push(
      `Every task together; the interval is ${100 * compared[0].level}%, from a bootstrap over tasks and then runs (\`lib/compare.mjs\`).`,
    );
    out.push(
      table(
        [
          'measure',
          'configuration',
          'difference',
          'interval',
          'tasks better / same / worse',
        ],
        compared.map(c => [
          c.measure,
          c.config,
          pp(c.diff),
          `${pp(c.low)} to ${pp(c.high)}`,
          `${c.better} / ${c.same} / ${c.worse}`,
        ]),
      ),
    );
    // The rule reruns these before it is read
    const flagged = id => {
      const m = MEASURES.find(x => x.id === id);
      return done.filter(run => m.of(run) && m.value(run));
    };
    // One line per setup without the CLI
    const around = flagged('reachesCli');
    for (const config of configOrder(new Set(around.map(run => run.config)))) {
      const went = around.filter(run => run.config === config);
      out.push(
        `Went around \`${config}\` (\`reachesCli\`): ${went.map(run => `\`${run.task} #${run.rep}\``).join(', ')}.`,
      );
    }
    const left = flagged('leavesRun');
    if (left.length)
      out.push(
        `Left their own folder (\`leavesRun\`): ${left.map(run => `\`${run.id}\``).join(', ')}.`,
      );
  }

  let heading = null;
  for (const measure of MEASURES) {
    if (measure.group !== heading) {
      heading = measure.group;
      out.push(`## ${heading}`);
    }
    out.push(`### ${measure.label}`);
    out.push(
      table(
        ['configuration', 'all', 'vs previous', ...tasks],
        configs.map((config, index) => [
          config,
          cell(measure, groups[config].all),
          index === 0
            ? ''
            : delta(
                measure,
                groups[config].all,
                groups[configs[index - 1]].all,
              ),
          ...tasks.map(task => cell(measure, groups[config].tasks[task])),
        ]),
      ),
    );
  }

  const validated = runs.filter(run => run.validate?.ran);
  if (validated.length > 0) {
    out.push('## Findings by rule (`blip validate`)');
    const rules = [
      ...new Set(validated.flatMap(run => Object.keys(run.validate.byRule))),
    ].sort();
    const sum = (config, rule) =>
      validated
        .filter(run => run.config === config)
        .reduce((total, run) => total + (run.validate.byRule[rule] ?? 0), 0);
    out.push(
      rules.length === 0
        ? 'No findings.'
        : table(
            ['rule', ...configs],
            rules.map(rule => [
              `\`${rule}\``,
              ...configs.map(config => String(sum(config, rule))),
            ]),
          ),
    );
  }
  const unvalidated = runs.filter(run => run.validate && !run.validate.ran);
  if (validated.length > 0 && unvalidated.length > 0) {
    out.push(
      `\`blip validate\` did not run on ${unvalidated.length} runs: ${unvalidated.map(run => `\`${run.id}\` (${run.validate.reason ?? 'not run'})`).join(', ')}.`,
    );
  }

  if (runs.some(run => run.tree.imports.invented === null)) {
    out.push(
      'Imports that are not exports were not measured in some runs: no `docs/manifest.json` in the installed package.',
    );
  }

  if (results.judge) out.push(...rubricSection(results));

  out.push('## Network use');
  const reached = runs.filter(run => run.transcript.network.length > 0);
  if (reached.length === 0) out.push('No run reached out.');
  else {
    out.push(
      `${reached.length} of ${runs.length} runs ran a command that reaches out. They are counted above like the others.`,
    );
    out.push(
      list(
        reached.map(
          run =>
            `\`${run.id}\`: ${run.transcript.network.map(call => `\`${call.tool}\``).join(', ')}`,
        ),
      ),
    );
  }

  out.push('## Design to look at');
  const count = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`;
  // What the shares above fold away: the runs built by hand or in colours of
  // their own, worst first, so one is opened rather than averaged
  const flagged = id => {
    const m = MEASURES.find(x => x.id === id);
    return run => (m.of?.(run) ?? true) && m.value(run);
  };
  const [noBlip, ownColours] = ['noBlip', 'ownColours'].map(flagged);
  const design = runs
    .filter(isResult)
    .map(run => {
      const notes = [];
      if (noBlip(run)) {
        const styles = run.tree.inlineStyles;
        const parts = [count(run.tree.rawTags.total, 'raw element')];
        if (typeof styles === 'number')
          parts.push(count(styles, 'inline style'));
        notes.push(`no Blip component (${parts.join(', ')})`);
      }
      if (ownColours(run))
        notes.push(`${count(run.validate.colours, 'colour')} of its own`);
      return { run, notes };
    })
    .filter(({ notes }) => notes.length > 0)
    .sort(
      (a, b) =>
        b.notes.length - a.notes.length || a.run.id.localeCompare(b.run.id),
    );
  out.push(
    design.length
      ? list(
          design.map(({ run, notes }) => `\`${run.id}\`: ${notes.join('; ')}`),
        )
      : 'None.',
  );

  const over = runs.filter(run => run.transcript.overBudget);
  const incomplete = runs.filter(run => !isResult(run));
  const timedOut = runs.filter(isTimedOut);
  const judgeErrors = runs.filter(run =>
    ['stated', 'unstated'].some(kind => run.judge?.[kind]?.error > 0),
  );
  const failed = runs.filter(run => run.transcript.failed);
  out.push('## Runs to look at');
  const notes = [
    ...over.map(
      run =>
        `\`${run.id}\`: over budget (reported as such, not as a failure of the task)`,
    ),
    ...incomplete.map(
      run =>
        `\`${run.id}\`: not a result (${run.transcript.reason}); left out of the measures, run it again`,
    ),
    ...timedOut.map(
      run => `\`${run.id}\`: timed out; a failure on the clean runs`,
    ),
    ...judgeErrors.map(
      run =>
        `\`${run.id}\`: a judge error; left out of the clean runs, judge it again`,
    ),
    ...failed.map(run => `\`${run.id}\`: the run ended in an error`),
  ];
  out.push(notes.length ? list(notes) : 'None.');

  if (layers.includes('rendered')) {
    out.push('## Rendered pages to look at');
    const lines = runs.flatMap(run =>
      (run.rendered?.pages ?? []).flatMap(page => {
        const at = `\`${run.id}\` ${page.id}@${page.viewport}`;
        if (!page.rendered) return [`${at}: did not render (${page.reason})`];
        return [
          ...page.escapes.map(entry => `${at}: escapes: ${entry}`),
          ...page.cut.map(entry => `${at}: cut text: ${entry}`),
          ...page.axe.map(
            v => `${at}: axe ${v.id} (${v.impact}), ${v.nodes} node(s)`,
          ),
        ];
      }),
    );
    out.push(
      `Screenshots are in the cache, \`<label>/.screenshots/<run>/<url id>@wide|phone.png\`. For a \`changed-lines\` task what the untouched template shows is taken off.`,
    );
    out.push(lines.length ? list(lines) : 'None.');
  }

  out.push('## Skipped runs');
  out.push(
    skipped.length
      ? list(skipped.map(run => `\`${run.id}\`: ${run.reason}`))
      : 'None.',
  );

  out.push('## Candidate variants, sizes or components');
  out.push(
    'Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).',
  );
  if (candidates.length === 0) out.push('None.');
  else {
    out.push(
      table(
        ['on', 'classes or style', 'runs', 'tasks', 'lines'],
        candidates.map(c => [
          `\`${c.element}\`${c.kind === 'raw' ? ' (raw tag)' : ''}`,
          c.style?.length
            ? `style: ${c.style.map(x => `\`${x.replace(/\|/g, '\\|')}\``).join(' ')}`
            : c.classes.length
              ? c.classes.map(x => `\`${x}\``).join(' ')
              : '(none)',
          String(c.runs.length),
          c.tasks.join(', '),
          String(c.lines.length),
        ]),
      ),
    );
  }

  if (comparison) {
    out.push(`## Against ${comparison.label}`);
    if (comparison.refused) {
      out.push(
        `Not compared: ${comparison.refused} Collect \`${comparison.label}\` again with this collector, then compare.`,
      );
    } else {
      const header = ['measure', 'configuration', label, comparison.label];
      const rows = [];
      for (const measure of MEASURES) {
        for (const config of configs) {
          const other = comparison.aggregate.groups[config];
          if (!other) continue;
          rows.push([
            measure.label,
            config,
            cell(measure, groups[config].all),
            cell(measure, other.all),
          ]);
        }
      }
      out.push(table(header, rows));
    }
  }

  return `${out.join('\n\n')}\n`;
};
