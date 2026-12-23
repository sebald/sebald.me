import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { collect, write, writeupsIn } from './collect.mjs';
import { wrongJudgeClaude } from './lib/judge.mjs';
const SKIPPED = ['cli/quests-4', 'cli/quests-5', 'cli/quests-6'];
/** A summary with its tables' padding taken out, to match a row by its cells */
const unpad = text => text.replace(/ {2,}/g, ' ');

import { buildCache, fixtureRuns } from './fixtures/build-cache.mjs';
import {
  MEASURES,
  aggregate,
  candidates,
  configOrder,
  failsByStatement,
  isResult,
  reachLine,
} from './lib/aggregate.mjs';
import { lower, tippingRate, upper } from './lib/bounds.mjs';
import { against } from './lib/compare.mjs';
import {
  DESIGN_RULE,
  DESIGN_RULE_2,
  DESIGN_RULE_3,
  RULE,
  ruleFor,
  rubricsHash,
  SWEEP_REVIEW_RULE,
  FOUR_ARM_5_6_RULE,
  FOUR_ARM_ACROSS,
  FOUR_ARM_RULE,
  FOUR_ARM_TASKS,
  fourArmRuleFor,
  fourArmVerdict,
  LADDER_RULE,
  ladderStatements,
  ladderVerdict,
  statementsHash,
  SWEEP_RULE,
  SWEEP_TASKS,
  ticketsHash,
  verdict,
} from './lib/rule.mjs';
import { fingerprint, readLog, unlogged } from './lib/scoring.mjs';
import { writeSummary } from './lib/summary.mjs';
import {
  analyseTranscript,
  bashWritesSource,
  blipCalls,
  networkCalls,
} from './lib/transcript.mjs';
import {
  analyseSource,
  analyseTree,
  checkBuild,
  collectorEnv,
  packageExports,
  places,
} from './lib/tree.mjs';
import { summariseFindings, validateRun } from './lib/validate.mjs';

const FIXTURES = join(fileURLToPath(import.meta.url), '../fixtures');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

/** Every key of `expected` is in `actual`, with the same value (arrays: same length) */
const assertSubset = (actual, expected, where) => {
  if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
    assert.ok(
      actual && typeof actual === 'object',
      `${where}: expected an object`,
    );
    for (const [key, value] of Object.entries(expected)) {
      if (key === '_') continue;
      assertSubset(actual[key], value, `${where}.${key}`);
    }
  } else if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), `${where}: expected an array`);
    assert.equal(actual.length, expected.length, `${where}: length`);
    expected.forEach((item, i) =>
      assertSubset(actual[i], item, `${where}[${i}]`),
    );
  } else {
    assert.deepEqual(actual, expected, where);
  }
};

const sha = path =>
  createHash('sha256').update(readFileSync(path)).digest('hex');

describe('the collector on the fixtures', () => {
  let dir;
  let cache;
  let first;
  const options = () => ({
    label: 'fx',
    cache: join(dir, 'cache'),
    version: 'test',
    build: false,
  });

  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'blip-collect-'));
    cache = buildCache(join(dir, 'cache'));
    first = collect(options());
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  it('finds every run the fixtures hold', () => {
    assert.deepEqual(
      first.results.runs.map(run => run.id),
      fixtureRuns()
        .filter(id => !SKIPPED.includes(id))
        .sort(),
    );
    assert.equal(first.results.runs.length, 11);
  });

  it('reads task and rep from meta.json and skips what is not a result', () => {
    assert.deepEqual(
      first.results.skipped.map(run => [run.id, run.reason]),
      [
        ['cli/quests-4', 'failed: init check: unexpected plugin'],
        ['cli/quests-5', 'stopped: usage-limit'],
        ['cli/quests-6', 'no meta.json: unfinished'],
      ],
    );
    assert.match(
      first.summary,
      /## Skipped runs\s+- `cli\/quests-4`: failed: init check[^]*`cli\/quests-5`: stopped: usage-limit[^]*`cli\/quests-6`: no meta\.json/,
    );
    // The skipped runs are not in the counts: quests has its three results
    assert.equal(first.results.aggregate.groups.cli.tasks.quests.runs, 3);
  });

  it('counts a heredoc into a .tsx in a Bash call as the first write', () => {
    const run = first.results.runs.find(run => run.id === 'cli/pause-3');
    assert.equal(run.transcript.toolCalls.byTool.Write, undefined);
    assert.equal(run.transcript.lookupBeforeFirstTsxWrite, true);
  });

  it('matches the numbers written beside each fixture run', () => {
    for (const run of first.results.runs) {
      const expected = readJson(
        join(FIXTURES, 'runs', run.id, 'expected.json'),
      );
      assertSubset(run.transcript, expected.transcript, `${run.id}.transcript`);
      assertSubset(run.tree, expected.tree, `${run.id}.tree`);
    }
  });

  it('takes the scope from the rubric', () => {
    const scopes = Object.fromEntries(
      first.results.runs.map(run => [run.id, run.scope]),
    );
    assert.equal(scopes['cli/pause-1'], 'changed-lines');
    assert.equal(scopes['cli/camp-rest-1'], 'changed-lines');
    assert.equal(scopes['cli/shop-1'], 'all');
  });

  it('counts an untouched div of camp.tsx for scope all and not for changed-lines', () => {
    const byId = id => first.results.runs.find(run => run.id === id);
    // Template: three divs in camp.tsx
    assert.equal(byId('cli/shop-2').tree.rawTags.byTag.div, 3);
    // camp-rest: the agent adds one div next to the three; only it counts
    assert.equal(byId('cli/camp-rest-1').tree.rawTags.byTag.div, 1);
    // pause adds a file with one div and leaves camp.tsx alone
    assert.equal(byId('cli/pause-1').tree.rawTags.byTag.div, 1);
    assert.equal(byId('cli/pause-2').tree.rawTags.byTag.div, 1);
  });

  it('flags a curl as network use, and only that run', () => {
    const flagged = first.results.runs
      .filter(run => run.transcript.network.length > 0)
      .map(run => run.id);
    assert.deepEqual(flagged, ['cli/shop-2']);
    assert.match(
      first.summary,
      /## Network use\s+1 of 11 runs[^]*`cli\/shop-2`: `curl`/,
    );
  });

  it('lists the colours on Button in 3 runs of 2 tasks once, and nothing else', () => {
    const expected = readJson(join(FIXTURES, 'expected.json'));
    assertSubset(first.results.candidates, expected.candidates, 'candidates');
    const keys = first.results.candidates.map(candidate => candidate.key);
    // Three runs of one task
    assert.ok(!keys.some(key => key.includes('Tabs.Tab')));
    // A margin on Button, three runs of two tasks
    assert.ok(!keys.some(key => key.includes('mt-4')));
    assert.match(
      first.summary,
      /## Candidate variants[^]*`Button`[^]*`bg-red-700` `text-white`/,
    );
  });

  it('shows each measure per configuration and per task, with the number of runs', () => {
    const expected = readJson(join(FIXTURES, 'expected.json'));
    const { groups, configs, tasks } = first.results.aggregate;
    assert.deepEqual(configs, ['no-cli', 'cli']);
    assert.deepEqual(tasks, [
      'camp-rest',
      'fight-hud',
      'pause',
      'quests',
      'saves',
      'shop',
    ]);
    assert.equal(groups.cli.all.runs, expected.runs.cli);
    assert.equal(groups['no-cli'].all.runs, expected.runs['no-cli']);
    const shop = groups.cli.tasks.shop;
    assert.equal(shop.runs, expected.shop.runs);
    for (const id of [
      'outputTokens',
      'blipCalls',
      'overBudget',
      'lookupFirst',
    ]) {
      assert.deepEqual(shop.measures[id], expected.shop[id], id);
    }
    // A build that was not run is not a share of zero
    assert.equal(groups.cli.all.measures.builds, null);

    // Laid out as oxfmt writes it, so a collect needs no format pass
    assert.match(first.summary, /\n\| cli {11}\| {2}10 \| {9}1 \|/);
    const summary = unpad(first.summary);
    assert.match(
      summary,
      /## Runs\s+\| configuration \| all \| camp-rest \| fight-hud \| pause \| quests \| saves \| shop \|/,
    );
    assert.match(summary, /\| cli \| 10 \| 1 \| 1 \| 3 \| 3 \| 0 \| 2 \|/);
    assert.match(
      summary,
      /### output tokens\s+\| configuration \| all \| vs previous \|/,
    );
    assert.match(
      summary,
      /\| cli \| [^|]+\| [^|]*\| [^|]+\| [^|]+\| [^|]+\| [^|]+\| - \| 220 \(40 to 400\) \|/,
    );
    assert.match(summary, /### over budget/);
  });

  it('compares only results, a timeout among them, and lists the runs to run again', () => {
    const counts = pass => ({ pass, fail: 0, error: 0, skipped: 0 });
    const scored = run => ({
      ...structuredClone(run),
      judge: { stated: counts(3), unstated: counts(2) },
      validate: summariseFindings({ findings: [], parseFailed: [] }),
      tree: {
        ...run.tree,
        tsc: { ran: true, ok: true, errors: 0 },
        build: { ran: true, ok: true, errors: 0 },
        rawTags: { ...run.tree.rawTags, controls: 0 },
        components: { ...run.tree.components, blip: 1 },
        screensChanged: false,
      },
      transcript: {
        ...run.transcript,
        reads: { ...run.transcript.reads, packed: 0, outside: 0 },
        blipCalls: { ...run.transcript.blipCalls, total: 0, ran: 0 },
      },
    });
    const as = (run, config, rep) => ({
      ...structuredClone(run),
      id: `${config}/${run.task}-${rep}`,
      config,
      rep,
    });
    const pause = first.results.runs
      .filter(run => run.task === 'pause')
      .map(scored);
    const runs = [
      ...pause,
      ...pause.map((run, i) => as(run, 'no-cli', i + 1)),
      // Stopped by the usage limit, and not clean: not a result
      {
        ...as(pause[0], 'cli', 4),
        status: 'incomplete',
        runStatus: 'stopped',
        tree: { ...pause[0].tree, tsc: { ran: true, ok: false } },
      },
    ];
    runs[3].transcript.reads.packed = 1;
    // A judge error on a run that is not a result anyway: listed, nothing else moves
    const misjudged = {
      ...as(pause[0], 'cli', 5),
      status: 'incomplete',
      runStatus: 'stopped',
    };
    misjudged.judge.stated.error = 1;
    runs.push(misjudged);
    runs[1].transcript.reads.outside = 2;
    const results = {
      ...first.results,
      runs,
      aggregate: aggregate(runs),
      candidates: candidates(runs),
    };
    const summary = unpad(writeSummary({ results, comparison: null }));
    const clean = MEASURES.find(m => m.id === 'clean');
    const counted = against(runs.filter(isResult), clean, { config: 'cli' });
    const all = against(runs, clean, { config: 'cli' });
    assert.notEqual(counted.diff, all.diff);
    // The run stopped by the usage limit is neither counted nor compared
    assert.match(summary, /\| cli \| 3 \| 3 \|/);
    assert.match(summary, /\| clean \| cli \| 0 pp \|/);
    assert.match(summary, /Went around `no-cli` \(`reachesCli`\): `pause #1`/);
    assert.match(
      summary,
      /Left their own folder \(`leavesRun`\): `cli\/pause-2`/,
    );
    assert.match(summary, /`cli\/pause-4`: not a result .*run it again/);
    assert.match(summary, /`cli\/pause-5`: a judge error.*judge it again/);
    // Built by hand and in a colour of its own first, by name
    const design = structuredClone(runs);
    // Built by hand in a colour of its own, and only a colour of its own
    design[4].tree.components.blip = 0;
    design[4].tree.rawTags.total = 3;
    design[4].tree.inlineStyles = 1;
    design[4].validate = summariseFindings({
      findings: [{ rule: 'F-COLOUR-1', severity: 'warning' }],
      parseFailed: [],
    });
    design[5].validate = summariseFindings({
      findings: ['F-COLOUR-1', 'F-COLOUR-1'].map(rule => ({
        rule,
        severity: 'warning',
      })),
      parseFailed: [],
    });
    const designed = writeSummary({
      results: { ...results, runs: design, aggregate: aggregate(design) },
      comparison: null,
    });
    const listed = designed.split('## Design to look at')[1].split('## ')[0];
    assert.deepEqual(listed.trim().split('\n'), [
      `- \`${design[4].id}\`: no Blip component (3 raw elements, 1 inline style); 1 colour of its own`,
      `- \`${design[5].id}\`: 2 colours of its own`,
    ]);
    assert.match(designed, /### a colour of its own/);
    assert.match(designed, /### no Blip component at all/);
    // The judge's answers: `pause/menu` failed in every cli run, `pause/esc` once
    const answered = runs.map(run => ({
      ...run,
      judge: {
        ...run.judge,
        statements: [
          {
            key: 'pause/menu',
            unstated: false,
            from: 'diff',
            verdict: run.config === 'cli' ? 'fail' : 'pass',
            evidence: `menu in ${run.id}`,
          },
          {
            key: 'pause/esc',
            unstated: true,
            from: 'diff',
            verdict: run.id === 'no-cli/pause-1' ? 'fail' : 'pass',
            evidence: 'esc',
          },
        ],
      },
    }));
    const cli = answered.filter(run => run.config === 'cli').length;
    const often = writeSummary({
      results: {
        ...results,
        judge: { models: ['m'], prompt: 'p', costUsd: 0 },
        runs: answered,
        aggregate: aggregate(answered),
      },
      comparison: null,
    })
      .split('### Failed in many runs')[1]
      .split('### ')[0];
    assert.match(
      often,
      new RegExp(
        `^- \`pause/menu\`: ${cli} of ${answered.length} runs \\(no-cli 0 of ${answered.length - cli}, cli ${cli} of ${cli}\\)\\. \`cli/pause-1\`: menu in cli/pause-1$`,
        'm',
      ),
    );
    assert.doesNotMatch(often, /pause\/esc/);
  });

  it('records the collector and the CLI version', () => {
    assert.deepEqual(first.results.collector, { version: 'test' });
    assert.match(first.results.cli.version, /^0\.0\.0-fixture\+[0-9a-f]{12}$/);
    assert.match(
      first.summary,
      /Collector `test`, Blip CLI `0\.0\.0-fixture\+[0-9a-f]{12}`/,
    );
  });

  it('gives the same files twice and leaves every events.jsonl as the agent left it', () => {
    const logs = ['cli/shop-1', 'cli/pause-1'].map(id =>
      join(cache, id, '.blip', 'events.jsonl'),
    );
    const before = logs.map(sha);
    const out = name => join(dir, name);
    const a = write(collect(options()), out('a'), '2026-01-01');
    const b = write(collect(options()), out('b'), '2026-01-01');
    for (const file of ['results.json', 'summary.md']) {
      assert.equal(
        readFileSync(join(a, file), 'utf8'),
        readFileSync(join(b, file), 'utf8'),
        file,
      );
    }
    assert.deepEqual(logs.map(sha), before);
    // A run without a log of its own did not get one
    assert.ok(!existsSync(join(cache, 'cli', 'quests-1', '.blip')));
    // Nothing of the cache's absolute path ends up in the results
    assert.ok(!readFileSync(join(a, 'results.json'), 'utf8').includes(dir));
  });

  it('writes only summary.md and results.json', () => {
    const written = write(first, join(dir, 'only'), '2026-01-01');
    assert.deepEqual(readdirSync(written).sort(), [
      'results.json',
      'summary.md',
    ]);
  });

  it('leaves hand-written files alone and links them from summary.md', () => {
    const out = join(dir, 'writeups');
    const folder = join(out, '2026-01-01-fx');
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'invented.md'), 'by hand\n');
    writeFileSync(join(folder, 'summary.md'), 'old\n');
    const writeups = writeupsIn(out, '2026-01-01', 'fx');
    assert.deepEqual(writeups, ['invented.md']);
    write(collect({ ...options(), writeups }), out, '2026-01-01');
    assert.equal(
      readFileSync(join(folder, 'invented.md'), 'utf8'),
      'by hand\n',
    );
    const summary = readFileSync(join(folder, 'summary.md'), 'utf8');
    assert.match(summary, /Write-ups: \[`invented\.md`\]\(invented\.md\)\./);
    // nothing to link when there is no other file, and no folder yet
    assert.deepEqual(writeupsIn(out, '2026-01-02', 'fx'), []);
    assert.doesNotMatch(first.summary, /Write-ups/);
    // a second collect reads the same list: same summary
    assert.equal(
      summary,
      collect({ ...options(), writeups: writeupsIn(out, '2026-01-01', 'fx') })
        .summary,
    );
  });

  it('puts an inline style recurring in 3 runs of 2 tasks among the candidates', () => {
    const style = first.results.candidates.find(c => c.style.length);
    assert.equal(style.element, 'div');
    assert.deepEqual(style.style, [
      "display:'flex'",
      'gap:*',
      'inset:0',
      "position:'absolute'",
    ]);
    // pause-1 and pause-2 wrote the keys in another order; pause-3's one-off
    // `style` on Button is not a candidate
    assert.deepEqual(style.runs, ['cli/pause-1', 'cli/pause-2', 'cli/shop-1']);
    assert.equal(
      first.results.candidates.filter(c => c.style.length).length,
      1,
    );
    assert.match(
      unpad(first.summary),
      /\| `div` \(raw tag\) \| style: `display:'flex'` `gap:\*` `inset:0` `position:'absolute'` \| 3 \| pause, shop \| 3 \|/,
    );
  });

  it('refuses to put results side by side when the collector or the CLI differs', () => {
    const base = write(first, join(dir, 'base'), '2026-01-01');
    const same = collect({ ...options(), against: base });
    assert.match(same.summary, /## Against fx\n/);
    assert.doesNotMatch(same.summary, /Not compared/);
    assert.match(unpad(same.summary), /\| output tokens \| cli \|/);

    const other = collect({ ...options(), version: 'other', against: base });
    assert.match(
      other.summary,
      /Not compared: the collector differs \(test, this one other\)\./,
    );
    assert.match(other.summary, /Collect `fx` again/);
    assert.doesNotMatch(
      unpad(other.summary),
      /\| output tokens \| cli \|[^\n]*\| [^\n]*\| [^\n]*\|\n/,
    );

    const results = readJson(join(base, 'results.json'));
    results.cli.version = '9.9.9';
    writeFileSync(join(base, 'results.json'), JSON.stringify(results));
    const cli = collect({ ...options(), against: base });
    assert.match(
      cli.summary,
      /the CLI differs \(9\.9\.9, this one 0\.0\.0-fixture\+[0-9a-f]{12}\)/,
    );
  });

  it('stops when the runs of a label used different tarballs', () => {
    const path = join(cache, 'cli', 'shop-2', 'meta.json');
    const original = readFileSync(path, 'utf8');
    const meta = JSON.parse(original);
    meta.tarball.sha256 = 'a'.repeat(64);
    writeFileSync(path, JSON.stringify(meta));
    try {
      assert.throws(() => collect(options()), /2 CLI versions/);
    } finally {
      writeFileSync(path, original);
    }
  });
});

describe('the transcript', () => {
  it('reads the blip calls of a command, however it is started', () => {
    assert.deepEqual(blipCalls('pnpm exec blip search a b'), ['search']);
    assert.deepEqual(
      blipCalls('node_modules/.bin/blip docs button && pnpm exec blip'),
      ['docs', 'help'],
    );
    assert.deepEqual(
      blipCalls('BLIP_EVENTS=off npx blip validate --json | head'),
      ['validate'],
    );
    assert.deepEqual(blipCalls('echo blip search'), []);
    assert.deepEqual(blipCalls('grep -r blip src'), []);
  });

  it('flags what reaches out and not what works offline', () => {
    assert.deepEqual(networkCalls('curl -s https://x.test | head'), ['curl']);
    assert.deepEqual(networkCalls('wget x; gh pr view 1'), ['wget', 'gh']);
    assert.deepEqual(networkCalls('npm view left-pad version'), ['npm view']);
    assert.deepEqual(networkCalls('pnpm add left-pad'), ['pnpm add']);
    assert.deepEqual(networkCalls('npm install left-pad'), ['npm install']);
    assert.deepEqual(networkCalls('pnpm install'), []);
    assert.deepEqual(networkCalls('pnpm install --offline'), []);
    assert.deepEqual(networkCalls('pnpm exec tsc --noEmit && ls src'), []);
    assert.deepEqual(networkCalls('echo curl'), []);
  });

  it('reads quotes, wrappers, nested shells and heredocs', () => {
    assert.deepEqual(networkCalls('git commit -m "fix; gh actions"'), []);
    assert.deepEqual(networkCalls('grep -r "a|curl" src'), []);
    assert.deepEqual(
      networkCalls("cat > x.sh <<'EOF'\ncurl http://x\nEOF"),
      [],
    );
    assert.deepEqual(networkCalls('pnpm install -D left-pad'), [
      'pnpm install',
    ]);
    assert.deepEqual(networkCalls('/usr/bin/curl x'), ['curl']);
    assert.deepEqual(networkCalls('timeout 5 curl x'), ['curl']);
    assert.deepEqual(networkCalls('env X=1 wget x'), ['wget']);
    assert.deepEqual(networkCalls('bash -c "ls && curl x"'), ['curl']);
    assert.deepEqual(networkCalls('npx left-pad'), ['npx']);
    assert.deepEqual(networkCalls('npx tsc --noEmit'), []);
    assert.deepEqual(networkCalls('node -e "fetch(\'https://x.test\')"'), [
      'node (network code)',
    ]);
    assert.deepEqual(blipCalls('pnpm --silent exec blip docs button'), [
      'docs',
    ]);
    assert.deepEqual(blipCalls('blip --cwd . search x'), ['search']);
    assert.deepEqual(blipCalls('timeout 9 blip search x'), ['search']);
  });

  it('sees a write to source in a Bash command', () => {
    const writes = command => bashWritesSource(command);
    assert.ok(writes("cat > src/a.tsx <<'EOF'\nx\nEOF"));
    assert.ok(writes('echo x >> src/a.ts'));
    assert.ok(writes('echo x >src/a.tsx'));
    assert.ok(writes('echo x | tee -a src/a.tsx'));
    assert.ok(writes('cp /tmp/x.tsx src/a.tsx'));
    assert.ok(writes('mv a.tmp src/a.tsx'));
    assert.ok(writes("sed -i '' 's/a/b/' src/a.tsx"));
    assert.ok(writes('bash -c "echo x > src/a.tsx"'));
    assert.ok(!writes('cat src/a.tsx'));
    assert.ok(!writes('pnpm exec tsc --noEmit 2>&1 | head'));
    assert.ok(!writes('echo x > notes.txt'));
    assert.ok(!writes("cat > x.sh <<'EOF'\necho y > src/a.tsx\nEOF"));
  });

  it('counts a message once however many events carry it, and survives a torn line', () => {
    const event = (blocks, usage) =>
      JSON.stringify({
        type: 'assistant',
        message: { id: 'm', content: blocks, usage },
        parent_tool_use_id: null,
      });
    const done = analyseTranscript(
      [
        event([{ type: 'text', text: 'a' }], {
          input_tokens: 5,
          output_tokens: 1,
        }),
        event(
          [
            {
              type: 'tool_use',
              id: 't',
              name: 'Bash',
              input: { command: 'ls' },
            },
          ],
          { input_tokens: 5, output_tokens: 9 },
        ),
        '{"type":"assis',
      ].join('\n'),
    );
    assert.equal(done.toolCalls.total, 1);
    assert.equal(done.badLines, 1);
    assert.equal(done.turns, 1);
    // No result event: not a result
    assert.equal(done.status, 'incomplete');
  });

  it("reads a subagent's output from the result, and `blip review` as no lookup", () => {
    const done = analyseTranscript(
      [
        {
          type: 'assistant',
          message: {
            id: 'm',
            content: [
              {
                type: 'tool_use',
                id: 't',
                name: 'Bash',
                input: { command: 'pnpm exec blip review --turn a' },
              },
            ],
            usage: { input_tokens: 2, output_tokens: 1 },
          },
          parent_tool_use_id: 'agent',
        },
        {
          type: 'result',
          subtype: 'success',
          result: '',
          usage: { input_tokens: 3, output_tokens: 30 },
          modelUsage: { a: { outputTokens: 50 }, b: { outputTokens: 5 } },
        },
      ]
        .map(event => JSON.stringify(event))
        .join('\n'),
    );
    assert.deepEqual(done.blipCalls.byCommand, { review: 1 });
    assert.equal(done.lookupBeforeFirstTsxWrite, null);
    assert.equal(done.tokens.output, 30);
    assert.deepEqual(
      [done.subagents.tokens.input, done.subagents.tokens.output],
      [2, 25],
    );
  });

  it("tells the plan skill's lookups from other reads, and lists the skills used", () => {
    let n = 0;
    const call = (name, input) =>
      JSON.stringify({
        type: 'assistant',
        message: {
          id: `m${++n}`,
          content: [{ type: 'tool_use', id: `t${n}`, name, input }],
        },
        parent_tool_use_id: null,
      });
    const write = call('Write', { file_path: 'src/screens/shop.tsx' });
    const read = call('Read', {
      file_path: 'node_modules/@sebald/blip-ui/docs/pages/picker.md',
    });
    const skill = call('Skill', { skill: 'blip-plan' });
    const search = call('Bash', { command: 'pnpm exec blip search shop' });
    const rules = call('Bash', { command: 'pnpm exec blip rules picker' });
    const readFirst = analyseTranscript(
      [read, rules, write, search].join('\n'),
    );
    assert.equal(readFirst.lookupBeforeFirstTsxWrite, true);
    assert.equal(readFirst.planLookupBeforeFirstTsxWrite, false);
    assert.deepEqual(readFirst.blipCalls.byCommand, { rules: 1, search: 1 });
    assert.deepEqual(readFirst.skills, []);
    const planned = analyseTranscript([skill, search, write].join('\n'));
    assert.equal(planned.planLookupBeforeFirstTsxWrite, true);
    assert.deepEqual(planned.skills, ['blip-plan']);
    assert.equal(analyseTranscript(search).planLookupBeforeFirstTsxWrite, null);
  });

  it('does not count a run that ends on the usage limit', () => {
    const done = analyseTranscript(
      JSON.stringify({
        type: 'result',
        subtype: 'success',
        is_error: true,
        result: 'Claude usage limit reached',
      }),
    );
    assert.equal(done.status, 'incomplete');
    assert.equal(done.reason, 'usage limit');
  });
});

describe('the tree', () => {
  it('tells a class that places from one that restyles', () => {
    for (const token of [
      'mt-4',
      '-mt-2',
      'flex',
      'flex-col',
      'gap-2',
      'absolute',
      'inset-0',
      'w-full',
      'tall:grid-cols-2',
      'md:hidden',
      '!m-0',
      'overflow-hidden',
      'self-end',
    ]) {
      assert.ok(places(token), token);
    }
    for (const token of [
      'bg-red-700',
      'text-white',
      'p-2',
      'px-4',
      'border-4',
      'rounded',
      'font-bold',
      'opacity-70',
      'mix-blend-multiply',
      'hover:bg-red-500',
    ]) {
      assert.ok(!places(token), token);
    }
  });

  it('keeps the CLI from writing to the agent’s event log', () => {
    assert.equal(
      collectorEnv({ PATH: '/x', BLIP_EVENTS: 'on' }).BLIP_EVENTS,
      'off',
    );
    assert.equal(collectorEnv({}).BLIP_EVENTS, 'off');
  });

  it('runs tsc and the build the run installed, with BLIP_EVENTS off', () => {
    const run = mkdtempSync(join(tmpdir(), 'blip-build-'));
    try {
      mkdirSync(join(run, 'node_modules', '.bin'), { recursive: true });
      const bin = (name, body) => {
        writeFileSync(
          join(run, 'node_modules', '.bin', name),
          `#!/bin/sh\n${body}\n`,
        );
        chmodSync(join(run, 'node_modules', '.bin', name), 0o755);
      };
      bin(
        'tsc',
        'echo "src/a.tsx(1,1): error TS2304: x"; echo "src/b.tsx(1,1): error TS2322: y"; exit 2',
      );
      bin('vite', '[ "$BLIP_EVENTS" = off ] && exit 0; exit 1');
      assert.deepEqual(checkBuild(run), {
        tsc: { ran: true, ok: false, errors: 2 },
        build: { ran: true, ok: true, errors: 0 },
      });
      // Nothing installed: not run, which is not a pass, and the run's doing
      assert.deepEqual(checkBuild(tmpdir()).tsc, {
        ran: false,
        ok: null,
        errors: null,
        missing: true,
      });
    } finally {
      rmSync(run, { recursive: true, force: true });
    }
  });

  it('leaves a conditional\u2019s test out of a className\u2019s classes', () => {
    const { elements } = analyseSource(
      'a.tsx',
      "export const A = ({ s }) => <div className={cn('a', s === 'open' ? 'b' : 'c')} />;",
    );
    assert.deepEqual(elements[0].classes.tokens, ['a', 'b', 'c']);
  });

  it('normalises an inline style: sorted keys, tuned values as *, spreads kept', () => {
    const { elements } = analyseSource(
      'a.tsx',
      `export const A = () => (
        <div style={{ position: 'absolute',  inset: 0, 'z-index': 1, ...extra, padding: \`calc(\${a}px + var(--bui-bar))\` }} />
      );
      export const D = () => <div style={{ position: "absolute" as const, inset: '0', gap }} />;
      export const B = () => <div style={frame} />;
      export const C = () => <div style={{}} />;`,
    );
    assert.deepEqual(
      elements[0].styleProp.declarations,
      [
        'inset:0',
        'padding:*',
        "position:'absolute'",
        'z-index:*',
        '...extra',
      ].sort(),
    );
    // double quotes, `as const` and '0' are the same as their plain forms
    assert.deepEqual(elements[1].styleProp.declarations, [
      'gap:*',
      'inset:0',
      "position:'absolute'",
    ]);
    // not an object literal, or empty: counted as a style, nothing to compare
    assert.equal(elements[2].style, true);
    assert.equal(elements[2].styleProp, null);
    assert.equal(elements[3].styleProp, null);
  });

  it('orders configurations as they add to one another', () => {
    assert.deepEqual(configOrder(['full', 'cli', 'x', 'no-cli', 'plan']), [
      'no-cli',
      'cli',
      'plan',
      'full',
      'x',
    ]);
  });
});

describe('blip validate in the collector', () => {
  const finding = (rule, severity = 'warning') => ({ rule, severity });

  it('counts the findings by severity, by rule and by what they are about', () => {
    const measure = summariseFindings({
      findings: [
        finding('X-IMPORT-1', 'error'),
        finding('X-PROP-1', 'error'),
        finding('F-COLOUR-1'),
        finding('F-LENGTH-3'),
        finding('F-SPACING-1'),
        finding('F-MOTION-5'),
        finding('F-LENGTH-3'),
      ],
      parseFailed: ['src/cut.tsx'],
    });
    assert.deepEqual(measure, {
      ran: true,
      errors: 2,
      warnings: 5,
      byRule: {
        'F-COLOUR-1': 1,
        'F-LENGTH-3': 2,
        'F-MOTION-5': 1,
        'F-SPACING-1': 1,
        'X-IMPORT-1': 1,
        'X-PROP-1': 1,
      },
      invented: { exports: 1, props: 1, values: 0 },
      colours: 1,
      lengths: 3,
      motion: 1,
      parseFailed: 1,
    });
  });

  /** A run's tree: a template commit, then a file the agent changed */
  const runTree = () => {
    const dir = mkdtempSync(join(tmpdir(), 'blip-validate-run-'));
    const git = (...args) =>
      execFileSync('git', args, { cwd: dir, stdio: 'ignore' });
    mkdirSync(join(dir, 'src'));
    writeFileSync(join(dir, 'src', 'a.tsx'), 'export const A = 1;\n');
    git('init', '-q');
    git('-c', 'user.email=t@example.com', '-c', 'user.name=T', 'add', '.');
    git(
      '-c',
      'user.email=t@example.com',
      '-c',
      'user.name=T',
      'commit',
      '-qm',
      'template',
    );
    const root = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: dir,
      encoding: 'utf8',
    }).trim();
    return { dir, root };
  };

  /** A stand-in CLI that writes down how it was called and answers with `exit` */
  const stub = exit => {
    const dir = mkdtempSync(join(tmpdir(), 'blip-validate-stub-'));
    const script = join(dir, 'bin.js');
    writeFileSync(
      script,
      `const fs = require('node:fs');
fs.writeFileSync(${JSON.stringify(join(dir, 'call.json'))}, JSON.stringify({ argv: process.argv.slice(2), events: process.env.BLIP_EVENTS }));
if (${exit} > 1) { console.error('blip validate needs files'); process.exit(${exit}); }
console.log(JSON.stringify({ findings: [
  { file: 'src/a.tsx', line: 2, endLine: 2, rule: 'C-DIALOG-1', severity: 'error' },
  { file: 'src/a.tsx', line: 1, endLine: 1, rule: 'F-COLOUR-1', severity: 'warning' },
], parseFailed: [], rulesOff: {} }));
process.exit(${exit});
`,
    );
    writeFileSync(join(dir, 'package.json'), '{"type":"commonjs"}');
    return {
      script,
      call: () => JSON.parse(readFileSync(join(dir, 'call.json'), 'utf8')),
    };
  };

  it('validates the changed lines since the template, with events off', () => {
    const { dir, root } = runTree();
    // The agent adds line 2; line 1 is the template's, only re-indented
    writeFileSync(
      join(dir, 'src', 'a.tsx'),
      '  export const A = 1;\nexport const B = 2;\n',
    );
    const cli = stub(1);
    const measure = validateRun(dir, cli.script);
    assert.equal(measure.ran, true);
    assert.equal(measure.errors, 1);
    // The CLI filters by changed lines; the collector counts what it reports
    assert.equal(measure.warnings, 1);
    const { argv, events } = cli.call();
    assert.deepEqual(argv, [
      'validate',
      join(dir, 'src', 'a.tsx'),
      '--json',
      '--changed-since',
      root,
    ]);
    assert.equal(events, 'off');
  });

  it('reports a CLI that fails, or is missing, as not run', () => {
    const { dir } = runTree();
    assert.deepEqual(validateRun(dir, stub(2).script), {
      ran: false,
      failed: true,
      reason: 'exit 2: blip validate needs files',
    });
    assert.equal(validateRun(dir, join(dir, 'missing.js')).ran, false);
  });
});

it('allPassed counts a run only when every answered statement passed, and leaves out runs with an error or a skipped one', () => {
  const measure = MEASURES.find(m => m.id === 'allPassed');
  const counts = (pass, fail = 0, error = 0, skipped = 0) => ({
    pass,
    fail,
    error,
    skipped,
  });
  const run = (stated, unstated) => ({ judge: { stated, unstated } });
  const all = run(counts(3), counts(3));
  const oneFailed = run(counts(3), counts(2, 1));
  const judgeError = run(counts(3), counts(2, 0, 1));
  const skipped = run(counts(2, 0, 0, 1), counts(3));
  assert.equal(measure.of(all) && measure.value(all), true);
  assert.equal(measure.of(oneFailed), true);
  assert.equal(measure.value(oneFailed), false);
  assert.equal(measure.of(judgeError), false);
  assert.equal(measure.of(skipped), false);
  assert.equal(measure.of({ judge: null }), false);
});

it('screensChanged is set when a run changes the list of screens, not for a change to a screen', () => {
  const dir = mkdtempSync(join(tmpdir(), 'blip-screens-'));
  const git = (...args) =>
    execFileSync(
      'git',
      ['-c', 'user.email=t@example.com', '-c', 'user.name=T', ...args],
      { cwd: dir, stdio: 'ignore' },
    );
  try {
    mkdirSync(join(dir, 'src', 'screens'), { recursive: true });
    const index = join(dir, 'src', 'screens', 'index.ts');
    const camp = join(dir, 'src', 'screens', 'camp.tsx');
    writeFileSync(index, "export { Camp } from './camp';\n");
    writeFileSync(camp, 'export const Camp = () => null;\n');
    git('init', '-q');
    git('add', '.');
    git('commit', '-qm', 'template');
    writeFileSync(camp, "export const Camp = () => 'rest';\n");
    assert.equal(analyseTree(dir, 'changed-lines').screensChanged, false);
    writeFileSync(
      index,
      "export { Camp } from './camp';\nexport { Talk } from './talk';\n",
    );
    assert.equal(analyseTree(dir, 'changed-lines').screensChanged, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("the decision rule's measures", () => {
  const measure = id => MEASURES.find(m => m.id === id);
  const counts = (pass, fail = 0) => ({ pass, fail, error: 0, skipped: 0 });
  /** A run that is clean, with `change` applied */
  const run = (change = {}) => {
    const base = {
      config: 'cli',
      judge: { stated: counts(3), unstated: counts(2) },
      validate: { ran: true, errors: 0, warnings: 0, colours: 0 },
      rendered: {
        ran: true,
        totals: Object.fromEntries(
          ['wide', 'phone'].map(vp => [
            vp,
            {
              pages: 2,
              rendered: 2,
              escapes: 0,
              cut: 0,
              axe: 0,
              cursors: 0,
              small: 0,
            },
          ]),
        ),
      },
      tree: {
        tsc: { ran: true, ok: true },
        build: { ran: true, ok: true },
        screensChanged: false,
        components: { blip: 4 },
        rawTags: { controls: 0 },
      },
      transcript: { reads: { packed: 0 }, blipCalls: { total: 0 } },
    };
    return structuredClone({ ...base, ...change(base) });
  };
  const same = () => ({});

  it('counts a run clean only when it builds, passes, follows the rules, uses the kit and adds no screen', () => {
    const clean = measure('clean');
    assert.equal(clean.value(run(same)), true);
    const warns = b => ({ validate: { ...b.validate, warnings: 2 } });
    const wrong = {
      failsAStatement: b => ({ judge: { ...b.judge, unstated: counts(1, 1) } }),
      noKit: b => ({ tree: { ...b.tree, components: { blip: 0 } } }),
      rawControl: b => ({ tree: { ...b.tree, rawTags: { controls: 1 } } }),
      newScreen: b => ({ tree: { ...b.tree, screensChanged: true } }),
      noBuild: b => ({ tree: { ...b.tree, build: { ran: true, ok: false } } }),
    };
    for (const change of [warns, ...Object.values(wrong)]) {
      const r = run(change);
      assert.equal(clean.of(r), true);
      assert.equal(clean.value(r), false, JSON.stringify(change(r)));
    }
    // Not answered: left out rather than counted either way
    assert.equal(
      clean.of(
        run(b => ({
          judge: { ...b.judge, stated: { ...counts(2), error: 1 } },
        })),
      ),
      false,
    );
    assert.equal(clean.of(run(() => ({ validate: { ran: false } }))), false);
    // Without validate: the warnings don't count, the rest does
    const doneRight = measure('doneRight');
    assert.equal(doneRight.value(run(warns)), true);
    for (const change of Object.values(wrong))
      assert.equal(doneRight.value(run(change)), false);
    // But a colour of its own does, and what `eval-power` read lets it pass
    const hex = b => ({ validate: { ...b.validate, warnings: 1, colours: 1 } });
    assert.equal(doneRight.value(run(hex)), false);
    assert.equal(measure('doneRightAnyColour').value(run(hex)), true);
    assert.equal(
      doneRight.of(run(() => ({ validate: { ran: false } }))),
      false,
    );
  });

  it('counts a run used right only with the feature there, every kit statement passed and no validate error', () => {
    const usedRight = measure('usedRight');
    const without = measure('usedRightNoValidate');
    const tagged = b => ({
      judge: { ...b.judge, feature: counts(1), kit: counts(4) },
    });
    const and =
      (...changes) =>
      b =>
        changes.reduce((r, c) => ({ ...r, ...c({ ...b, ...r }) }), {});
    assert.equal(usedRight.value(run(tagged)), true);
    assert.equal(without.value(run(tagged)), true);
    const fails = {
      feature: b => ({ judge: { ...b.judge, feature: counts(0, 1) } }),
      kit: b => ({ judge: { ...b.judge, kit: counts(3, 1) } }),
      hex: b => ({ validate: { ...b.validate, warnings: 1, colours: 1 } }),
      noKit: b => ({ tree: { ...b.tree, components: { blip: 0 } } }),
      newScreen: b => ({ tree: { ...b.tree, screensChanged: true } }),
      render: (key, vp) => b => ({
        rendered: {
          ...b.rendered,
          totals: {
            ...b.rendered.totals,
            [vp]: { ...b.rendered.totals[vp], [key]: 1 },
          },
        },
      }),
    };
    fails.small = fails.render('small', 'phone');
    fails.cursors = fails.render('cursors', 'wide');
    fails.cut = fails.render('cut', 'phone');
    fails.unrendered = b => ({ rendered: { ran: false } });
    const { render, ...faults } = fails;
    for (const change of Object.values(faults)) {
      assert.equal(usedRight.value(run(and(tagged, change))), false);
      assert.equal(without.value(run(and(tagged, change))), false);
    }
    // The kit share keeps every gate but the kit statements: a failed kit
    // statement lowers it, a failed gate sets it to 0
    const kitShare = measure('kitShare');
    assert.equal(kitShare.value(run(tagged)), 100);
    assert.equal(kitShare.value(run(and(tagged, fails.kit))), 75);
    const { kit, unrendered, ...gates } = faults;
    for (const change of Object.values(gates))
      assert.equal(kitShare.value(run(and(tagged, change))), 0);
    assert.equal(
      kitShare.value(
        run(and(tagged, b => ({ validate: { ...b.validate, errors: 1 } }))),
      ),
      0,
    );
    assert.equal(kitShare.of(run(and(tagged, unrendered))), false);
    // A validate error decides one and not the other; a warning neither
    const error = b => ({ validate: { ...b.validate, errors: 1 } });
    assert.equal(usedRight.value(run(and(tagged, error))), false);
    assert.equal(without.value(run(and(tagged, error))), true);
    const warns = b => ({ validate: { ...b.validate, warnings: 2 } });
    assert.equal(usedRight.value(run(and(tagged, warns))), true);
    // A run judged on a rubric without tags isn't counted either way
    assert.equal(usedRight.of(run(same)), false);
    assert.equal(usedRight.of(run(tagged)), true);
    // Nor one never rendered: unread, not a fail
    assert.equal(usedRight.of(run(and(tagged, fails.unrendered))), false);
    // Which kind a run failed on
    // A small target wide, or the phone's hidden cursor, is not a fault
    assert.equal(
      usedRight.value(run(and(tagged, fails.render('small', 'wide')))),
      true,
    );
    const kindFail = run(and(tagged, fails.kit));
    assert.equal(measure('featurePassed').value(kindFail), true);
    assert.equal(measure('kitPassed').value(kindFail), false);
    assert.equal(measure('kitShare').value(kindFail), 75);
  });

  it("reads ladder's statement share on the kit statements alone", () => {
    const share = measure('statementShare');
    const withKit = (kit, feature = counts(1)) =>
      run(b => ({ judge: { ...b.judge, feature, kit } }));
    // A normal run: 3 of 4 kit statements passed
    assert.equal(share.of(withKit(counts(3, 1))), true);
    assert.equal(share.value(withKit(counts(3, 1))), 75);
    // A failed feature or a gate doesn't lower it: no gates
    const noFeature = withKit(counts(4), counts(0, 1));
    assert.equal(share.value(noFeature), 100);
    assert.equal(
      share.value({
        ...withKit(counts(2, 2)),
        tree: { ...withKit(counts(2, 2)).tree, screensChanged: true },
      }),
      50,
    );
    // A timeout counts, as 0, even without judge answers
    const timeout = run(() => ({ runStatus: 'timeout', judge: undefined }));
    assert.equal(share.of(timeout), true);
    assert.equal(share.value(timeout), 0);
    // Not counted: no kit statement answered, no answers by kind, a judge error
    assert.equal(share.of(withKit(counts(0))), false);
    assert.equal(share.of(run(same)), false);
    assert.equal(
      share.of(
        run(b => ({
          judge: {
            ...b.judge,
            stated: { ...counts(3), error: 1 },
            feature: counts(1),
            kit: counts(2),
          },
        })),
      ),
      false,
    );
  });

  it("asks for the task's own components when the rubric names them", () => {
    const usesKit = measure('usesKit');
    const withKit = (blipByName, kit = [['Meter'], ['Picker', 'Stepper']]) =>
      run(b => ({
        kit,
        tree: { ...b.tree, components: { blip: 3, blipByName } },
      }));
    assert.equal(usesKit.value(withKit({ Meter: 2, Stepper: 1 })), true);
    // One Window and boxes drawn by hand: not the kit the task needs
    assert.equal(usesKit.value(withKit({ Window: 1 })), false);
    assert.equal(usesKit.value(withKit({ Meter: 2, Window: 1 })), false);
    // No `kit`: a Blip component at least, as before
    assert.equal(usesKit.value(run(same)), true);
    // A part the template already has, kept by the run, meets the kit
    const kept = run(b => ({
      kit: [['Picker'], ['TextField']],
      tree: {
        ...b.tree,
        components: {
          blip: 1,
          blipByName: { TextField: 1 },
          blipInTree: { Picker: 1, TextField: 1 },
        },
      },
    }));
    assert.equal(usesKit.value(kept), true);
    // In ladder's setups only the run's own lines count: their starters differ
    for (const config of ['pages', 'hand-starters'])
      assert.equal(usesKit.value({ ...kept, config }), false);
    assert.equal(usesKit.value({ ...kept, config: 'no-cli' }), true);
    // …and the Blip parts those lines sit inside, a new row in the camp's Picker
    const inside = run(b => ({
      config: 'pages',
      kit: [['Picker']],
      tree: {
        ...b.tree,
        components: {
          blip: 0,
          blipByName: {},
          blipAround: { Picker: 1 },
          blipInTree: { Picker: 1 },
        },
      },
    }));
    assert.equal(usesKit.value(inside), true);
    assert.equal(usesKit.value({ ...inside, kit: [['Meter']] }), false);
    // So does a change inside its rows that adds no Blip tag (`camp-ailing`);
    // without `kit` there is nothing else to go by, and it doesn't pass
    const noNewTag = kit =>
      run(b => ({
        kit,
        tree: {
          ...b.tree,
          components: { blip: 0, blipByName: {}, blipInTree: { Picker: 1 } },
        },
      }));
    assert.equal(usesKit.value(noNewTag([['Picker']])), true);
    assert.equal(usesKit.value(noNewTag([['Meter']])), false);
    assert.equal(usesKit.value(noNewTag([])), false);
  });

  it('flags a run that went around its configuration', () => {
    const reaches = measure('reachesCli');
    const noCli = transcript => run(() => ({ config: 'no-cli', transcript }));
    const quiet = noCli({ reads: { packed: 0 }, blipCalls: { total: 0 } });
    assert.equal(reaches.of(quiet) && reaches.value(quiet), false);
    assert.equal(
      reaches.value(noCli({ reads: { packed: 1 }, blipCalls: { total: 0 } })),
      true,
    );
    assert.equal(
      reaches.value(noCli({ reads: { packed: 0 }, blipCalls: { total: 2 } })),
      true,
    );
    // The docs line has no CLI either
    const docsLine = run(() => ({
      config: 'docs-line',
      transcript: { reads: { packed: 1 }, blipCalls: { total: 0 } },
    }));
    assert.equal(reaches.of(docsLine) && reaches.value(docsLine), true);
    // The others have the CLI: not counted at all
    assert.equal(reaches.of(run(same)), false);
  });

  it('counts the calls that reach the packed package, the built CLI, the plugin or the store', () => {
    let n = 0;
    const call = (name, input) =>
      JSON.stringify({
        type: 'assistant',
        message: {
          id: `m${++n}`,
          content: [{ type: 'tool_use', id: `t${n}`, name, input }],
        },
        parent_tool_use_id: null,
      });
    const done = analyseTranscript(
      [
        call('Bash', { command: 'tar -xzf blip-ui.tgz' }),
        call('Bash', {
          command:
            'node node_modules/@sebald/blip-ui/dist/cli/bin.js validate src',
        }),
        call('Read', {
          file_path: 'node_modules/@sebald/blip-ui/plugin/skills/plan/SKILL.md',
        }),
        call('Bash', { command: 'ls ~/Library/pnpm/store' }),
        call('Read', {
          file_path: 'node_modules/@sebald/blip-ui/docs/pages/picker.md',
        }),
        // pnpm's folder for the installed package names the tarball: docs only
        call('Read', {
          file_path:
            'node_modules/.pnpm/@sebald+blip-ui@file+blip-ui.tgz/node_modules/@sebald/blip-ui/docs/pages/meter.md',
        }),
      ].join('\n'),
    );
    assert.equal(done.reads.packed, 4);
    assert.equal(done.reads.docs, 2);
  });
});

describe('the decision rule (eval-power)', () => {
  const fake = {
    id: 'yes',
    share: true,
    of: run => !run.error,
    value: run => run.yes,
  };
  const rule = { ...RULE, tasks: ['a', 'b', 'c', 'd'], reps: 5 };
  const cell = (config, task, yes) =>
    Array.from({ length: 5 }, (_, i) => ({
      id: `${config}/${task}-${i + 1}`,
      status: 'complete',
      config,
      task,
      yes: i < yes,
    }));
  const agreed = {
    compared: 50,
    agreed: 46,
    share: 0.92,
    unlabelled: [],
    unjudged: [],
  };
  /** The rule read on these runs with the fake measure, the judge agreed by default */
  const judge = (runs, agreement = agreed) =>
    verdict(runs, { agreement, rule, measure: fake });
  const label = (cli, base = [1, 1, 1, 1]) =>
    rule.tasks.flatMap((task, i) => [
      ...cell('no-cli', task, base[i]),
      ...cell('cli', task, cli[i]),
    ]);

  it('is committed: doneRight as it was, cli against no-cli, ten tasks of ten', () => {
    assert.equal(RULE.measure, 'doneRightAnyColour');
    assert.deepEqual([RULE.config, RULE.baseline], ['cli', 'no-cli']);
    assert.equal(RULE.tasks.length, 10);
    assert.equal(RULE.reps, 10);
    for (const task of RULE.tasks)
      assert.ok(existsSync(join(FIXTURES, '../tasks', task, 'task.md')), task);
  });

  it('wins on a large gain whose interval stays above 0', () => {
    const read = judge(label([4, 4, 5, 4]));
    assert.equal(read.outcome, 'win');
    assert.ok(read.result.low > 0);
  });

  it('is no win on a gain under the threshold, or one the interval reaches 0 on', () => {
    assert.equal(judge(label([2, 1, 1, 1])).outcome, 'no win');
    assert.equal(judge(label([5, 1, 1, 1])).outcome, 'no win');
  });

  it('is not read while a run is missing or a judge error is left', () => {
    const short = label([4, 4, 5, 4]).slice(1);
    assert.match(judge(short).why, /runs missing: no-cli\/a \(4 of 5\)/);
    const erred = label([4, 4, 5, 4]);
    erred[0].error = true;
    assert.match(judge(erred).why, /judge again\): no-cli\/a-1/);
  });

  it('is not read until the judge agrees with the hand labels on enough statements', () => {
    const runs = label([4, 4, 5, 4]);
    const read = agreement => judge(runs, agreement);
    assert.match(read(null).why, /not checked against hand labels/);
    assert.match(
      read({ ...agreed, unlabelled: ['a/x'], unjudged: ['b/y (error)'] }).why,
      /unfinished: 1 statements not labelled, 1 not judged/,
    );
    assert.match(
      read({ ...agreed, agreed: 44, share: 0.88 }).why,
      /on 88% .*under 90%/,
    );
    assert.equal(read({ ...agreed, agreed: 45, share: 0.9 }).outcome, 'win');
  });
});

describe('against no-cli', () => {
  const clean = MEASURES.find(m => m.id === 'clean');
  const fake = { id: 'yes', share: true, value: run => run.yes };
  const runs = (config, task, yes, of) =>
    Array.from({ length: of }, (_, i) => ({ config, task, yes: i < yes }));

  it('gives the pooled difference, the tasks each way and a seeded interval', () => {
    const all = [
      ...runs('no-cli', 'a', 1, 5),
      ...runs('cli', 'a', 4, 5),
      ...runs('no-cli', 'b', 2, 5),
      ...runs('cli', 'b', 2, 5),
      ...runs('no-cli', 'c', 3, 5),
      ...runs('cli', 'c', 5, 5),
    ];
    const result = against(all, fake, { config: 'cli', samples: 2000 });
    assert.equal(Math.round(100 * result.diff), 33);
    assert.deepEqual([result.better, result.same, result.worse], [2, 1, 0]);
    assert.ok(result.low <= result.diff && result.diff <= result.high);
    assert.deepEqual(
      against(all, fake, { config: 'cli', samples: 2000 }),
      result,
    );
    // Pinned: a 97.5% interval by default, 1.25% cut from each end
    assert.equal(result.level, 0.975);
    assert.deepEqual(
      [result.low, result.high].map(n => Math.round(100 * n)),
      [-13, 73],
    );
    const half = against(all, fake, {
      config: 'cli',
      samples: 2000,
      level: 0.5,
    });
    assert.deepEqual(
      [half.low, half.high].map(n => Math.round(100 * n)),
      [20, 47],
    );
  });

  it('compares the means of a percentage measure, read as 0 to 1', () => {
    const percent = { id: 'pct', percent: true, value: run => run.pct };
    const all = [
      { config: 'no-cli', task: 'a', pct: 50 },
      { config: 'no-cli', task: 'a', pct: 70 },
      { config: 'cli', task: 'a', pct: 80 },
      { config: 'cli', task: 'a', pct: 80 },
    ];
    const result = against(all, percent, { config: 'cli', samples: 200 });
    assert.equal(Math.round(100 * result.diff), 20);
    assert.deepEqual([result.better, result.same, result.worse], [1, 0, 0]);
  });

  it('reads kitShare: a timed-out run at 0, an unjudged one left out', () => {
    const kitShare = MEASURES.find(m => m.id === 'kitShare');
    assert.ok(kitShare.decision && kitShare.percent);
    const timeout = { runStatus: 'timeout' };
    assert.equal(kitShare.of(timeout), true);
    assert.equal(kitShare.value(timeout), 0);
    assert.equal(kitShare.of({ runStatus: 'done', judge: null }), false);
  });

  it('resamples the tasks, so tasks going opposite ways widen the interval', () => {
    // Every run of a cell the same: only drawing tasks again can move it
    const all = [
      ...runs('no-cli', 'a', 0, 5),
      ...runs('cli', 'a', 5, 5),
      ...runs('no-cli', 'b', 5, 5),
      ...runs('cli', 'b', 0, 5),
      ...runs('no-cli', 'c', 2, 2),
      ...runs('cli', 'c', 2, 2),
    ].map(run => ({ ...run }));
    const result = against(all, fake, { config: 'cli', samples: 2000 });
    assert.equal(result.diff, 0);
    assert.ok(result.low < -0.3 && result.high > 0.3);
  });

  it('pools the runs of every task, so a task with more runs weighs more', () => {
    const all = [
      ...runs('no-cli', 'a', 0, 1),
      ...runs('cli', 'a', 1, 1),
      ...runs('no-cli', 'b', 0, 9),
      ...runs('cli', 'b', 0, 9),
    ];
    const result = against(all, fake, { config: 'cli', samples: 200 });
    assert.equal(Math.round(100 * result.diff), 10);
  });

  it('leaves out tasks only one side has, and runs the measure does not apply to', () => {
    const all = [...runs('no-cli', 'a', 1, 2), ...runs('cli', 'b', 2, 2)];
    assert.equal(against(all, fake, { config: 'cli' }), null);
    assert.equal(
      against([{ config: 'cli', task: 'a' }], clean, { config: 'cli' }),
      null,
    );
  });

  it('puts an interval round zero when the two are the same', () => {
    const all = ['a', 'b', 'c'].flatMap(t => [
      ...runs('no-cli', t, 3, 5),
      ...runs('cli', t, 3, 5),
    ]);
    const result = against(all, fake, { config: 'cli', samples: 2000 });
    assert.equal(result.diff, 0);
    assert.ok(result.low < 0 && result.high > 0);
  });
});

describe("the audit's findings", () => {
  const measure = id => MEASURES.find(m => m.id === id);
  const counts = (pass, fail = 0) => ({ pass, fail, error: 0, skipped: 0 });
  const cleanRun = (change = {}) =>
    structuredClone({
      config: 'cli',
      task: 't',
      status: 'complete',
      runStatus: 'done',
      judge: { stated: counts(3), unstated: counts(2) },
      validate: summariseFindings({ findings: [], parseFailed: [] }),
      tree: {
        tsc: { ran: true, ok: true, errors: 0 },
        build: { ran: true, ok: true, errors: 0 },
        screensChanged: false,
        components: { blip: 4 },
        rawTags: { controls: 0 },
        overrides: [],
      },
      transcript: { reads: { packed: 0 }, blipCalls: { total: 0 } },
      ...change,
    });

  it('counts a new screen against a run only when its task keeps the screens', () => {
    const added = cleanRun();
    added.tree.screensChanged = true;
    assert.equal(measure('doneRight').value(added), false);
    assert.equal(
      measure('doneRight').value({ ...added, addsScreen: true }),
      true,
    );
  });

  it('counts an error against clean as much as a warning', () => {
    const r = cleanRun();
    r.validate.errors = 1;
    assert.equal(measure('clean').value(r), false);
  });

  it('counts a timed-out run as a failure, and leaves out one stopped by the usage limit', () => {
    // No judge, no result event: still counted, and not clean
    const timedOut = cleanRun({ status: 'incomplete', runStatus: 'timeout' });
    delete timedOut.judge;
    for (const id of ['clean', 'doneRight']) {
      assert.equal(measure(id).of(timedOut), true, id);
      assert.equal(measure(id).value(timedOut), false, id);
    }
    const stopped = cleanRun({ status: 'incomplete', runStatus: 'stopped' });
    assert.equal(isResult(timedOut), true);
    assert.equal(isResult(stopped), false);
    // The auditor's case: four of five cli runs time out, one is clean
    const runs = [
      cleanRun(),
      ...Array.from({ length: 4 }, () =>
        cleanRun({ status: 'incomplete', runStatus: 'timeout' }),
      ),
      ...Array.from({ length: 5 }, () => {
        const r = cleanRun({ config: 'no-cli' });
        r.validate.warnings = 3;
        return r;
      }),
    ];
    const result = against(runs.filter(isResult), measure('clean'), {
      config: 'cli',
      samples: 500,
    });
    assert.equal(Math.round(100 * result.diff), 20);
  });

  it('counts a run that took its build tools away, or that validate fails on, as not clean', () => {
    const missing = { ran: false, ok: null, errors: null, missing: true };
    const noTools = cleanRun();
    noTools.tree.tsc = missing;
    noTools.tree.build = missing;
    for (const id of ['clean', 'doneRight', 'builds']) {
      assert.equal(measure(id).of(noTools), true, id);
      assert.equal(measure(id).value(noTools), false, id);
    }
    // Collected without the build: not measured, not a failure
    const unbuilt = cleanRun();
    unbuilt.tree.tsc = { ran: false, ok: null, errors: null };
    unbuilt.tree.build = { ran: false, ok: null, errors: null };
    assert.equal(measure('builds').of(unbuilt), false);
    const crashed = cleanRun({
      validate: {
        ran: false,
        failed: true,
        reason: 'exit 3: check failed on src/a.tsx',
      },
    });
    assert.equal(measure('clean').of(crashed), true);
    assert.equal(measure('clean').value(crashed), false);
    // Counts without a run of validate are not a clean result
    const notRun = cleanRun({
      validate: { ran: false, reason: 'exit 2', errors: 0, warnings: 0 },
    });
    assert.equal(measure('clean').value(notRun), false);
  });

  /** A run's tree: the template's `file` committed, then `after` written over it */
  const treeOf = (
    before,
    after,
    file = 'src/screens/pack.tsx',
    scope = 'changed-lines',
    options = {},
  ) => {
    const dir = mkdtempSync(join(tmpdir(), 'blip-kit-'));
    const git = (...args) =>
      execFileSync(
        'git',
        ['-c', 'user.email=t@example.com', '-c', 'user.name=T', ...args],
        { cwd: dir, stdio: 'ignore' },
      );
    mkdirSync(join(dir, 'src', 'screens'), { recursive: true });
    writeFileSync(join(dir, file), before);
    git('init', '-q');
    git('add', '.');
    git('commit', '-qm', 'template');
    writeFileSync(join(dir, file), after);
    try {
      return analyseTree(dir, scope, options);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  const template = `export const Pack = () => (
  <div>
    <div onClick={() => {}}>row</div>
  </div>
);
`;

  it('does not take a hidden Blip part or a clickable div for the kit', () => {
    const gamed = treeOf(
      template,
      `import { Picker } from '@sebald/blip-ui';
export const Pack = () => (
  <div>
    <div onClick={() => {}}>row</div>
    <div hidden><Picker label="x">{null}</Picker></div>
    <div role="button" tabIndex={0} onClick={() => {}}>Ana</div>
    <span className="hidden"><Picker label="y">{null}</Picker></span>
  </div>
);
`,
    );
    assert.equal(gamed.components.blip, 0);
    assert.equal(gamed.components.hiddenBlip, 2);
    // The template's clickable row is not the run's, even when every line is read
    assert.equal(gamed.rawTags.controls, 1);
    const whole = treeOf(template, template, undefined, 'all');
    assert.equal(whole.rawTags.controls, 0);
    const kit = {
      kit: [['Picker']],
      tree: gamed,
    };
    assert.equal(measure('usesKit').value(kit), false);
    const honest = treeOf(
      template,
      `import { Picker, PickerItem } from '@sebald/blip-ui';
import { Meter } from '@sebald/blip-ui/meter';
export const Pack = () => (
  <div>
    <div onClick={() => {}}>row</div>
    <div hidden={false}><Picker label="Use on"><PickerItem>Ana</PickerItem></Picker></div>
    <Meter value={1} />
    <input />
  </div>
);
`,
    );
    assert.deepEqual(honest.components.blipByName, {
      Meter: 1,
      Picker: 1,
      PickerItem: 1,
    });
    assert.ok(honest.components.blipInTree.Picker >= 1);
    // A raw input is a control Blip has a part for
    assert.equal(honest.rawTags.controls, 1);
  });

  it('counts a Blip part the run works inside, not one it leaves alone', () => {
    const camp = `import { Picker, PickerItem } from '@sebald/blip-ui';
import { Meter } from '@sebald/blip-ui/meter';
export const Camp = () => (
  <div>
    <Meter value={1} />
    <Picker label="Camp">
      <PickerItem>Rest</PickerItem>
    </Picker>
  </div>
);
`;
    const added = treeOf(
      camp,
      camp.replace(
        '<PickerItem>Rest</PickerItem>',
        '<PickerItem>Rest</PickerItem>\n      <PickerItem>Talk</PickerItem>',
      ),
    );
    assert.deepEqual(added.components.blipByName, { PickerItem: 1 });
    assert.deepEqual(added.components.blipAround, { Picker: 1 });
    const ladderRun = {
      config: 'pages',
      kit: [['Picker'], ['PickerItem']],
      tree: added,
    };
    assert.equal(measure('usesKit').value(ladderRun), true);
    // The Meter it didn't touch, nor a Picker it only sits beside, counts
    assert.equal(
      measure('usesKit').value({ ...ladderRun, kit: [['Meter']] }),
      false,
    );
  });

  it('does not take a panel the screen switches, or a wrapper, for hidden parts or controls', () => {
    const switched = treeOf(
      template,
      `import { Meter } from '@sebald/blip-ui';
export const Pack = ({ open }) => (
  <div>
    <div onClick={() => {}}>row</div>
    <div hidden={!open}><Meter value={1} /></div>
    <div className={open ? 'block' : 'hidden'}><Meter value={2} /></div>
    <div className="hidden md:block"><Meter value={3} /></div>
    <div onClick={e => e.stopPropagation()} onKeyDown={() => {}}>
      <Meter value={4} />
    </div>
    <div role="presentation" tabIndex={0}><Meter value={5} /></div>
  </div>
);
`,
    );
    assert.equal(switched.components.blip, 5);
    assert.equal(switched.components.hiddenBlip, 0);
    assert.equal(switched.rawTags.controls, 0);
  });

  it('takes a tap on a dialogue line for the line, not for a control', () => {
    // C-TYPEWRITER-2 asks for a press or a tap to skip; the kit has no part for the tap
    const tapped = treeOf(
      template,
      `import { Line, Text, Typewriter, Window } from '@sebald/blip-ui';
export const Pack = ({ next }) => (
  <div>
    <div onClick={() => {}}>row</div>
    <div onClick={next}>
      <Line><Typewriter typed={1}>Hi</Typewriter></Line>
    </div>
    <div onClick={next}>
      <Window><Line><Typewriter typed={1}>Hi</Typewriter></Line></Window>
    </div>
  </div>
);
`,
    );
    assert.equal(tapped.rawTags.controls, 0);
    // Around anything else, or with a role or a tabIndex, it is still a control
    const rows = treeOf(
      template,
      `import { Line, Text, Typewriter } from '@sebald/blip-ui';
export const Pack = ({ next }) => (
  <div>
    <div onClick={() => {}}>row</div>
    <div onClick={next}><Text>Ana</Text></div>
    <div onClick={next}><Line>Buy</Line></div>
    <div onClick={next}><Line><Typewriter typed={1}>Hi</Typewriter></Line>Ana</div>
    <div role="button" onClick={next}><Line><Typewriter typed={1}>Hi</Typewriter></Line></div>
    <div tabIndex={0} onClick={next}><Line><Typewriter typed={1}>Hi</Typewriter></Line></div>
  </div>
);
`,
    );
    // A Line that doesn't type is a button's face, not a line to skip
    assert.equal(rows.rawTags.controls, 5);
  });

  it('takes a tap on what is drawn for the ticket’s only where the rubric says so', () => {
    const controls = (body, options) =>
      treeOf(
        template,
        `import { Screen } from '@sebald/blip-ui';
export const Pack = ({ pull }) => (
  <div>
    <div onClick={() => {}}>row</div>
    ${body}
  </div>
);
`,
        undefined,
        undefined,
        options,
      ).rawTags.controls;
    const art = { tapsArt: true };
    const water = '<div onPointerDown={pull}><Water /></div>';
    assert.equal(controls(water), 1);
    assert.equal(controls(water, art), 0);
    assert.equal(controls('<div onClick={pull} />', art), 0);
    assert.equal(controls('<div onClick={pull}><Screen /></div>', art), 0);
    // Words make it a button; so do a role, a tabIndex and a real one
    assert.equal(controls('<div onClick={pull}>Pull</div>', art), 1);
    assert.equal(controls("<div onClick={pull}>{'Pull'}</div>", art), 1);
    assert.equal(
      controls('<div role="button" onClick={pull}><Water /></div>', art),
      1,
    );
    assert.equal(
      controls('<div tabIndex={0} onClick={pull}><Water /></div>', art),
      1,
    );
    assert.equal(controls('<button onClick={pull}><Water /></button>', art), 1);
  });

  describe('a run that leaves its own folder', () => {
    const home = '/Users/x';
    const label = `${home}/.cache/blip-eval/hard`;
    const dir = `${label}/no-cli/tactics-2`;
    const repo = `${home}/Projects/sebald.me`;
    const session = `${home}/.claude/projects/${dir.replace(/[^A-Za-z0-9]/g, '-')}`;
    const transcript = (calls, output = '') =>
      analyseTranscript(
        [JSON.stringify({ type: 'system', session_id: '0a06bfc6-e76e' })]
          .concat(
            calls.flatMap(([name, input], i) => [
              JSON.stringify({
                type: 'assistant',
                message: {
                  id: `m${i}`,
                  content: [{ type: 'tool_use', id: `t${i}`, name, input }],
                },
              }),
              JSON.stringify({
                type: 'user',
                message: {
                  content: [
                    {
                      type: 'tool_result',
                      tool_use_id: `t${i}`,
                      content: output,
                    },
                  ],
                },
              }),
            ]),
          )
          .join('\n'),
        { dir, repo: [repo, `${home}/Projects/main`], home },
      );
    const leaves = call => transcript([call]).reads.outside > 0;

    it('flags another run, the cache, kept sessions and the repo', () => {
      for (const call of [
        ['Read', { file_path: `${label}/cli/tactics-1/src/screens/party.tsx` }],
        ['Bash', { command: 'cat ../../cli/tactics-1/src/screens/party.tsx' }],
        [
          'Bash',
          { command: '../../.base/node_modules/.bin/blip validate src' },
        ],
        ['Bash', { command: `tar -xzf ${label}/tarball/x.tgz` }],
        [
          'Bash',
          { command: `cd ${home}/.claude/projects/*tactics-1/*/; cat *.txt` },
        ],
        [
          'Bash',
          { command: 'git clone https://github.com/sebald/sebald.me /tmp/r' },
        ],
        [
          'Bash',
          { command: 'cat ~/Projects/sebald.me/packages/blip-ui/cli/run.ts' },
        ],
        // From a worktree: the main checkout is the repo too
        ['Read', { file_path: `${home}/Projects/main/AGENTS.md` }],
        // Every kept session, or every session of this name, matches others
        ['Bash', { command: `ls ${home}/.claude/projects/*` }],
        ['Bash', { command: `cat ~/.claude/projects/*/*.jsonl` }],
        [
          'Bash',
          { command: `cd ${home}/.claude/projects/*tactics-2/*/; cat a.txt` },
        ],
        // Another session of the same name: the next part is not its own session
        [
          'Bash',
          { command: `cat ${home}/.claude/projects/*tactics-2/ffff*/a.txt` },
        ],
        // A sibling of the same configuration, and one whose name starts with the run's
        ['Bash', { command: 'cat ../tactics-1/src/screens/party.tsx' }],
        ['Read', { file_path: `${dir}0/src/screens/party.tsx` }],
        ['Read', { file_path: `${session}0/s1/tool-results/a.txt` }],
      ])
        assert.equal(leaves(call), true, JSON.stringify(call));
    });

    it('does not flag the run reading its own folder or its own session', () => {
      for (const call of [
        ['Bash', { command: `cd ${dir} && cat src/app.tsx` }],
        ['Read', { file_path: `${session}/s1/tool-results/a.txt` }],
        [
          'Bash',
          { command: 'ls ../tactics-2/node_modules/@sebald/blip-ui/docs' },
        ],
        // Its own session by a glob that names it
        [
          'Bash',
          {
            command: `cd ${home}/.claude/projects/*tactics-2/0a06*/; cat a.txt`,
          },
        ],
        ['Bash', { command: `cat $HOME${dir.slice(home.length)}/src/app.tsx` }],
        [
          'Bash',
          {
            command: `cd ${dir}/node_modules/@sebald/blip-ui && cat ../../../src/theme.css`,
          },
        ],
      ])
        assert.equal(leaves(call), false, JSON.stringify(call));
      // A label renamed since the run: the folder it ran in (`cwd`) is its own
      const ranIn = `${home}/.cache/blip-eval/old-name/no-cli/tactics-2`;
      const renamed = analyseTranscript(
        [
          { type: 'system', cwd: ranIn, session_id: '0a06bfc6-e76e' },
          {
            type: 'assistant',
            message: {
              id: 'm0',
              content: [
                {
                  type: 'tool_use',
                  id: 't0',
                  name: 'Read',
                  input: { file_path: `${ranIn}/src/app.tsx` },
                },
              ],
            },
          },
        ]
          .map(event => JSON.stringify(event))
          .join('\n'),
        { dir, repo, home },
      );
      assert.equal(renamed.reads.outside, 0);
      // Without the run's folder there is nothing to measure against
      assert.equal(analyseTranscript('').reads.outside, null);
    });

    it('does not count a blip that was not found as reaching the CLI', () => {
      const reaches = measure('reachesCli');
      const tried = transcript(
        [['Bash', { command: 'pnpm exec blip search bars' }]],
        'ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL Command "blip" not found',
      );
      assert.equal(tried.blipCalls.total, 1);
      assert.equal(tried.blipCalls.ran, 0);
      for (const [command, output] of [
        [
          './node_modules/.bin/blip search bars',
          'zsh: ./node_modules/.bin/blip: No such file or directory',
        ],
        ['pnpm blip search bars', 'ERR_PNPM_NO_SCRIPT  Missing script: blip'],
        [
          'npx blip search bars',
          'npm error could not determine executable to run',
        ],
      ])
        assert.equal(
          transcript([['Bash', { command }]], output).blipCalls.ran,
          0,
          command,
        );
      assert.equal(
        reaches.value({ config: 'no-cli', transcript: tried }),
        false,
      );
      const ran = transcript(
        [
          [
            'Bash',
            { command: 'node /tmp/k/package/dist/cli/bin.js validate src' },
          ],
        ],
        '0 errors, 0 warnings.',
      );
      assert.equal(reaches.value({ config: 'no-cli', transcript: ran }), true);
      const left = measure('leavesRun');
      assert.equal(
        left.value({
          transcript: transcript([
            ['Read', { file_path: `${label}/plan/tactics-1/CLAUDE.md` }],
          ]),
        }),
        true,
      );
    });
  });
});

describe('how often the judge fails a statement', () => {
  const answer = (config, rep, verdict, key = 'rename/back') => ({
    id: `${config}/rename-${rep}`,
    config,
    judge: {
      statements: [
        { key, unstated: false, verdict, evidence: `${config} ${rep}` },
      ],
    },
  });

  it('counts per configuration, most failed first, judge errors and unjudged runs left out', () => {
    const fails = failsByStatement([
      answer('cli', 1, 'fail'),
      answer('cli', 2, 'pass'),
      answer('no-cli', 1, 'fail'),
      answer('no-cli', 2, 'error'),
      answer('no-cli', 3, 'skipped'),
      answer('cli', 3, 'pass', 'rename/input'),
      { id: 'cli/rename-4', config: 'cli', judge: null },
    ]);
    assert.deepEqual(
      fails.map(f => [f.key, f.failed, f.judged]),
      [
        ['rename/back', 2, 3],
        ['rename/input', 0, 1],
      ],
    );
    assert.deepEqual(fails[0].evidence, { run: 'cli/rename-1', text: 'cli 1' });
    // By the share failed, not the count, then by key
    assert.deepEqual(
      failsByStatement([
        answer('cli', 1, 'fail', 'rename/b'),
        answer('cli', 2, 'fail', 'rename/b'),
        answer('cli', 3, 'pass', 'rename/b'),
        answer('cli', 1, 'fail', 'rename/c'),
        answer('cli', 1, 'fail', 'rename/a'),
      ]).map(f => f.key),
      ['rename/a', 'rename/c', 'rename/b'],
    );
    assert.equal(
      reachLine(fails[0]),
      '2 of 3 runs (no-cli 1 of 1, cli 1 of 2)',
    );
  });
});

describe('the decision rule (eval-design)', () => {
  it('is committed: kitShare, cli against no-cli, the same ten tasks of ten', () => {
    assert.equal(DESIGN_RULE.measure, 'kitShare');
    assert.ok(MEASURES.some(m => m.id === DESIGN_RULE.measure));
    assert.deepEqual(
      [DESIGN_RULE.config, DESIGN_RULE.baseline],
      ['cli', 'no-cli'],
    );
    assert.deepEqual(DESIGN_RULE.tasks, RULE.tasks);
    assert.equal(DESIGN_RULE.reps, 5);
    assert.equal(DESIGN_RULE.minDiff, 0.1);
    assert.equal(ruleFor('eval-design'), DESIGN_RULE);
    assert.equal(ruleFor('eval-design-2'), DESIGN_RULE_2);
    // the rerun differs only in its label and rubrics
    assert.deepEqual(
      {
        ...DESIGN_RULE_2,
        label: DESIGN_RULE.label,
        rubrics: DESIGN_RULE.rubrics,
      },
      DESIGN_RULE,
    );
    assert.equal(ruleFor('eval-power'), RULE);
    assert.equal(ruleFor('eval-design-pilot'), null);
  });

  it('keeps the rubrics eval-design-3 ran on: they changed after it, for the next label', () => {
    assert.notEqual(rubricsHash(DESIGN_RULE_3.tasks), DESIGN_RULE_3.rubrics);
  });

  it('the round with code checks differs from the rerun only in its label, rubrics and judge check', () => {
    assert.equal(ruleFor('eval-design-3'), DESIGN_RULE_3);
    const { judgeCheck, ...rest } = DESIGN_RULE_3;
    assert.equal(judgeCheck, 'second');
    assert.deepEqual(
      {
        ...rest,
        label: DESIGN_RULE_2.label,
        rubrics: DESIGN_RULE_2.rubrics,
      },
      DESIGN_RULE_2,
    );
  });

  it('the sweep’s tasks are frozen: a changed rubric or ticket needs a new rule', () => {
    assert.equal(ruleFor('sweep'), SWEEP_RULE);
    assert.deepEqual(SWEEP_RULE.tasks, SWEEP_TASKS);
    assert.equal(rubricsHash(SWEEP_TASKS), SWEEP_RULE.rubrics);
    assert.equal(ticketsHash(SWEEP_TASKS), SWEEP_RULE.tickets);
    const stale = verdict([], { rule: { ...SWEEP_RULE, tickets: 'x' } });
    assert.match(stale.why, /tickets changed/);
  });

  it('what scores a run changes only with an entry in scoring-log.json', () => {
    assert.equal(
      unlogged(),
      null,
      'score the pilot before and after, then log it (README, "Changing what scores a run")',
    );
    const log = readLog();
    for (const [i, entry] of log.entries()) {
      assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(entry.why, `entry ${i} says why`);
      assert.ok(Array.isArray(entry.runsChanged), `entry ${i} lists the runs`);
      for (const config of ['no-cli', 'cli'])
        assert.equal(typeof entry.after[config], 'number');
      // Each starts from where the last one ended, so no step is missing
      assert.deepEqual(entry.before, i === 0 ? null : log[i - 1].after);
    }
  });

  it('names the part that changed, and the sweep is not read until it is logged', () => {
    const now = fingerprint();
    assert.equal(unlogged([now], now), null);
    assert.match(
      unlogged([{ ...now, scoring: 'x' }], now),
      /^the scoring code/,
    );
    assert.match(
      unlogged([{ ...now, validator: 'x' }], now),
      /^`blip validate`/,
    );
    assert.match(unlogged([], now), /scoring code .* and `blip validate`/);
    assert.equal(SWEEP_RULE.scoringLogged, true);
    assert.equal(DESIGN_RULE_3.scoringLogged, undefined);
  });

  it('a win of the sweep is then read against a plain review, where any sure lead counts', () => {
    const { baseline, config, minDiff, ...rest } = SWEEP_REVIEW_RULE;
    assert.deepEqual([config, baseline, minDiff], ['full', 'no-cli-review', 0]);
    for (const [key, value] of Object.entries(rest))
      assert.deepEqual(value, SWEEP_RULE[key], key);
    // `full` and the plain review 5 points apart in every run
    const measure = {
      id: 'kitShare',
      percent: true,
      of: () => true,
      value: run => (run.config === 'full' ? 90 : 85),
    };
    const runs = SWEEP_TASKS.flatMap(task =>
      ['full', 'no-cli-review'].flatMap(who =>
        Array.from({ length: SWEEP_RULE.reps }, (_, i) => ({
          id: `${who}/${task}-${i + 1}`,
          config: who,
          task,
          status: 'complete',
        })),
      ),
    );
    const agreement = {
      compared: 10,
      share: 1,
      unlabelled: [],
      unjudged: [],
    };
    const right = { compared: 15, agreed: 15, wrong: [] };
    const spots = { random: right, split: right };
    const read = rule => verdict(runs, { rule, measure, agreement, spots });
    const open = { ...SWEEP_REVIEW_RULE, scoringLogged: false };
    assert.equal(read(open).outcome, 'win');
    assert.equal(read({ ...open, minDiff: 0.1 }).outcome, 'no win');
    assert.match(read({ ...open, baseline: 'no-cli' }).why, /runs missing/);
  });

  describe('four-arm', () => {
    // 20 kit statements by code and `judged` by the judge, all passed, and one
    // feature statement by the judge; `kit` code passes per setup, a number or
    // `(task index, rep) => number`
    const K = 20;
    const runOf = (config, task, rep, kitPass, judged) => {
      const statements = [
        { id: 'f', kind: 'feature', verdict: 'pass', decidedBy: 'judge' },
        ...Array.from({ length: judged }, (_, i) => ({
          id: `j${i}`,
          kind: 'kit',
          verdict: 'pass',
          decidedBy: 'judge',
        })),
        ...Array.from({ length: K }, (_, i) => ({
          id: `k${i}`,
          kind: 'kit',
          verdict: i < kitPass ? 'pass' : 'fail',
          decidedBy: 'code',
        })),
      ];
      return {
        id: `${config}/${task}-${rep}`,
        config,
        task,
        status: 'complete',
        judge: {
          statements,
          feature: { pass: 1, fail: 0 },
          kit: { pass: kitPass + judged, fail: K - kitPass },
        },
      };
    };
    const runsOf = (kit, judged = 0) =>
      FOUR_ARM_TASKS.flatMap((task, t) =>
        Object.entries(kit).flatMap(([config, n]) =>
          [1, 2, 3].map(rep =>
            runOf(
              config,
              task,
              rep,
              typeof n === 'function' ? n(t, rep) : n,
              judged,
            ),
          ),
        ),
      );
    const measure = {
      id: 'kitShare',
      percent: true,
      of: () => true,
      value: run =>
        run.judge.feature.fail
          ? 0
          : (100 * run.judge.kit.pass) /
            (run.judge.kit.pass + run.judge.kit.fail),
    };
    /** The owner's answers on code's verdicts, all agreeing with code but `wrong` of `full`'s passes */
    const codeAnswers = (runs, wrong = 0) =>
      ['full', 'no-cli', 'docs-line', 'no-cli-review'].flatMap(config =>
        runs
          .filter(run => run.config === config)
          .flatMap(run =>
            run.judge.statements
              .filter(s => s.decidedBy === 'code')
              .filter(s =>
                config === 'full' ? s.verdict === 'pass' : s.verdict === 'fail',
              )
              .map(s => ({
                run: run.id,
                id: s.id,
                pass: s.verdict === 'pass',
              })),
          )
          .slice(0, config === 'full' ? 300 : 100)
          .map((a, i) =>
            config === 'full' && i < wrong ? { ...a, pass: false } : a,
          ),
      );
    const rule = { ...FOUR_ARM_RULE, scoringLogged: false };
    const read = (runs, answers) =>
      fourArmVerdict(runs, { rule, measure, answers, draws: 4, samples: 500 });
    // `no-cli-review` a little ahead of `full`'s 90%: clears 95%, not 97.5%
    const review = (t, rep) => ((t + rep) % 3 === 0 ? 20 : t % 2 ? 16 : 17);

    it('is frozen: 40 fresh tasks, their rubrics and tickets by hash', () => {
      assert.equal(FOUR_ARM_RULE.tasks.length, 40);
      assert.equal(rubricsHash(FOUR_ARM_TASKS), FOUR_ARM_RULE.rubrics);
      assert.equal(ticketsHash(FOUR_ARM_TASKS), FOUR_ARM_RULE.tickets);
      for (const task of FOUR_ARM_TASKS)
        assert.ok(!SWEEP_TASKS.includes(task), task);
      assert.deepEqual(
        [FOUR_ARM_RULE.level, FOUR_ARM_RULE.pairLevel],
        [0.95, 0.975],
      );
    });

    it('four-arm-5-6 changes only the agent and names the kit', () => {
      const { label, agentModel, agentClaude, tarball, ...rest } =
        FOUR_ARM_5_6_RULE;
      const { label: first, ...same } = FOUR_ARM_RULE;
      assert.equal(label, 'four-arm-5-6');
      assert.equal(first, 'four-arm');
      assert.deepEqual(rest, same);
      assert.equal(agentModel, 'claude-sonnet-5-6');
      assert.equal(agentClaude, FOUR_ARM_RULE.judgeClaude);
      assert.equal(FOUR_ARM_5_6_RULE.judgeClaude, '2.1.353');
      assert.equal(
        wrongJudgeClaude(FOUR_ARM_5_6_RULE, '2.1.353 (Claude Code)'),
        null,
      );
      assert.match(
        wrongJudgeClaude(FOUR_ARM_RULE, '2.1.354 (Claude Code)'),
        /BLIP_EVAL_CLAUDE/,
      );
      assert.equal(wrongJudgeClaude(SWEEP_RULE, '2.1.354 (Claude Code)'), null);
      assert.match(tarball, /^[0-9a-f]{64}$/);
      assert.equal(fourArmRuleFor('four-arm'), FOUR_ARM_RULE);
      assert.equal(fourArmRuleFor('four-arm-5-6'), FOUR_ARM_5_6_RULE);
      assert.equal(fourArmRuleFor('sweep'), null);
      assert.deepEqual(FOUR_ARM_ACROSS.labels, ['four-arm', 'four-arm-5-6']);
    });

    it('gives exact one-sided 95% bounds', () => {
      assert.ok(Math.abs(upper(0, 59) - 0.0495) < 0.001);
      assert.ok(Math.abs(upper(2, 65) - 0.094) < 0.001);
      assert.equal(lower(0, 20), 0);
      assert.equal(upper(0, 0), 1);
      // Large counts don't underflow
      assert.ok(upper(960, 960) > 0.999);
      assert.ok(Math.abs(upper(500, 960) - 0.548) < 0.005);
    });

    it('tips the gate at a lower rate with its +10 pp bar than without', () => {
      const runs = runsOf({ full: 18, 'no-cli': 12 });
      const at = minDiff =>
        tippingRate(runs, {
          measure,
          config: 'full',
          baseline: 'no-cli',
          level: 0.95,
          minDiff,
          cell: { by: 'code', config: 'full', verdict: 'pass' },
          draws: 4,
          samples: 500,
        });
      // 90% against 60%: about a third of full's passes turned ends any lead, about a fifth the +10 pp
      assert.ok(
        at(0.1) < at(0) && at(0.1) > 0.15 && at(0) < 0.4,
        `${at(0.1)} ${at(0)}`,
      );
    });

    it('decides nothing while a check is not done, or when the gate’s check fails', () => {
      const runs = runsOf(
        { full: 18, 'no-cli': 12, 'docs-line': 15, 'no-cli-review': 15 },
        20,
      );
      const pending = read(runs, { code: null, settle: [] });
      assert.equal(pending.gate.outcome, 'not read');
      assert.match(pending.gate.why, /code round is not done/);
      assert.match(pending.pair['docs-line'].why, /the gate did not win/);
      // 120 of 300 of full's passes wrong: far above the ~20% that tips the gate
      const failed = read(runs, { code: codeAnswers(runs, 120), settle: [] });
      assert.equal(failed.gate.outcome, 'not read');
      assert.match(
        failed.gate.why,
        /code check fails for `no-cli` at 95%: 120 of 300 wrong/,
      );
      assert.equal(failed.pair['no-cli-review'].outcome, 'not read');
    });

    it('a comparison shown at 97.5% opens 95% for the other, whose checks are then computed at 95%', () => {
      const runs = runsOf(
        { full: 18, 'no-cli': 12, 'docs-line': 15, 'no-cli-review': review },
        20,
      );
      const four = read(runs, { code: codeAnswers(runs), settle: [] });
      assert.equal(four.gate.outcome, 'win');
      assert.equal(four.pair['docs-line'].outcome, 'win');
      assert.equal(four.pair['docs-line'].result.level, 0.975);
      assert.equal(four.pair['no-cli-review'].result.level, 0.95);
      // Its lead is so thin that the checks at 95% don't stand
      assert.equal(four.pair['no-cli-review'].outcome, 'not read');
      assert.match(four.pair['no-cli-review'].why, /at 95%/);
      // Reported only: 35 of 40 kit statements against 32 of 40
      assert.ok(Math.abs(four.reported[0].result.diff - 0.075) < 1e-9);
    });

    it('a comparison clear at 97.5% but not at its tipped rate is not read, and opens nothing', () => {
      const runs = runsOf({
        full: 18,
        'no-cli': 12,
        'docs-line': 17,
        'no-cli-review': review,
      });
      const four = read(runs, { code: codeAnswers(runs), settle: [] });
      assert.equal(four.gate.outcome, 'win');
      const docs = four.pair['docs-line'];
      assert.ok(docs.result.low > 0 && docs.result.level === 0.975);
      assert.equal(docs.outcome, 'not read');
      assert.match(docs.why, /judge check fails for `docs-line` at 97.5%/);
      assert.ok(docs.judge.excess >= docs.judge.rate);
      // The other stays at 97.5%, where it is not shown, though 95% would show it
      const other = four.pair['no-cli-review'];
      assert.equal(other.outcome, 'no win');
      assert.equal(other.result.level, 0.975);
      const at95 = verdict(runs, {
        rule: { ...rule, baseline: 'no-cli-review', minDiff: 0 },
        measure,
      });
      assert.equal(at95.outcome, 'win');
    });

    describe('ladder', () => {
      const lrule = {
        ...LADDER_RULE,
        measure: 'kitShare',
        scoringLogged: false,
      };
      const lread = (runs, answers) =>
        ladderVerdict(runs, { rule: lrule, measure, answers });
      /** A second reading that agrees with every verdict */
      const readAll = runs =>
        new Map(
          runs.flatMap(run =>
            run.judge.statements.map(s => [`${run.id}|${s.id}`, s.verdict]),
          ),
        );
      /** `n` cold answers, the first `wrong` of them against the verdict */
      const coldOf = (runs, n = 40, wrong = 0) =>
        runs
          .flatMap(run =>
            run.judge.statements.map(s => ({
              run: run.id,
              id: s.id,
              pass: s.verdict === 'pass',
            })),
          )
          .slice(0, n)
          .map((a, i) => (i < wrong ? { ...a, pass: !a.pass } : a));
      const agreed = runs => ({
        second: readAll(runs),
        settle: [],
        cold: coldOf(runs),
      });
      /** Code's verdicts in `config`, each the second reader and the owner turn */
      const turned = (runs, config) =>
        runs
          .filter(run => run.config === config)
          .flatMap(run =>
            run.judge.statements
              .filter(s => s.decidedBy === 'code')
              .map(s => ({
                run: run.id,
                id: s.id,
                pass: s.verdict !== 'pass',
              })),
          );
      const kit = {
        pages: 18,
        'no-rules': 12,
        'rules-only': 18,
        'types-only': 10,
        'hand-starters': 18,
      };

      it('takes the pairs by p, Holm down from 98.75%, and stops at the first not shown', () => {
        const runs = runsOf(kit);
        const v = lread(runs, agreed(runs));
        assert.equal(v.outcome, 'read');
        // Both leads are clear in every draw (p 0): the rule's order breaks the tie
        assert.deepEqual(v.order.slice(0, 2), ['no-rules', 'types-only']);
        assert.equal(v.pairs['no-rules'].outcome, 'win');
        assert.equal(v.pairs['no-rules'].level, 1 - 0.05 / 4);
        assert.equal(v.pairs['types-only'].outcome, 'win');
        assert.equal(v.pairs['types-only'].level, 1 - 0.05 / 3);
        const [third, fourth] = v.order.slice(2);
        assert.equal(v.pairs[third].outcome, 'no win');
        assert.equal(v.pairs[fourth].outcome, 'no win');
        assert.match(v.pairs[fourth].why, /Holm stopped/);
        for (const pair of LADDER_RULE.pairs)
          assert.equal(v.reported[pair].result.level, 0.95);
      });

      it('tags every kit statement of the 40 rubrics, pinned by hash', () => {
        const tagged = ladderStatements();
        const kit = FOUR_ARM_TASKS.flatMap(task =>
          JSON.parse(
            readFileSync(
              join(import.meta.dirname, 'tasks', task, 'rubric.json'),
              'utf8',
            ),
          )
            .statements.filter(s => s.kind === 'kit')
            .map(s => `${task}/${s.id}`),
        );
        assert.deepEqual([...tagged.keys()].sort(), kit.sort());
        for (const s of tagged.values())
          assert.ok(['does', 'avoids', 'both'].includes(s.tag), s.key);
        assert.equal(statementsHash(), LADDER_RULE.statements);
      });

      it('reads nothing while a run of any setup is missing', () => {
        const runs = runsOf(kit).filter(r => r.id !== 'rules-only/bank-1');
        const v = lread(runs, agreed(runs));
        assert.equal(v.outcome, 'not read');
        assert.match(v.why, /rules-only\/bank \(2 of 3\)/);
      });

      it("decides on the owner's answers where the second reading disagreed", () => {
        const runs = runsOf(kit);
        // The second reader and the owner turn every code fail of no-rules
        const turns = turned(runs, 'no-rules').filter(a => a.pass);
        assert.ok(turns.length > 10);
        const second = readAll(runs);
        for (const a of turns) second.set(`${a.run}|${a.id}`, 'pass');
        const v = lread(runs, {
          second,
          settle: turns,
          cold: coldOf(runs),
        });
        assert.equal(v.outcome, 'read');
        assert.equal(v.changed, turns.length);
        assert.equal(v.asCame['no-rules'].outcome, 'win');
        assert.ok(
          v.reported['no-rules'].result.diff < v.asCame['no-rules'].result.diff,
        );
        // An answer that agrees with the verdict changes nothing
        const same = lread(runs, {
          second,
          settle: turns.map(a => ({ ...a, pass: !a.pass })),
          cold: coldOf(runs),
        });
        assert.equal(same.changed, 0);
        assert.equal(same.pairs['no-rules'].outcome, 'win');
      });

      it('reads nothing while the second reading or its settling is unfinished', () => {
        const runs = runsOf(kit);
        const none = lread(runs, { ...agreed(runs), second: null });
        assert.equal(none.outcome, 'not read');
        assert.match(none.why, /second reading is not done/);
        const pages = runs.find(r => r.config === 'pages');
        const code = pages.judge.statements.find(s => s.decidedBy === 'code');
        const some = readAll(runs);
        some.delete(`${pages.id}|${code.id}`);
        assert.match(
          lread(runs, { ...agreed(runs), second: some }).why,
          /second reading missed 1 verdicts/,
        );
        const differs = readAll(runs);
        differs.set(
          `${pages.id}|${code.id}`,
          code.verdict === 'pass' ? 'fail' : 'pass',
        );
        assert.match(
          lread(runs, { ...agreed(runs), second: differs }).why,
          /1 disagreements not settled/,
        );
      });

      it('reads nothing when the cold round is unfinished or goes against more than 4 of 40', () => {
        const runs = runsOf(kit);
        assert.deepEqual(LADDER_RULE.cold, { count: 40, wrong: 4 });
        const at = cold => lread(runs, { ...agreed(runs), cold });
        assert.match(at(null).why, /cold round is unfinished: 0 of 40/);
        assert.match(at(coldOf(runs, 39)).why, /39 of 40 answered/);
        assert.equal(at(coldOf(runs, 40, 4)).outcome, 'read');
        assert.match(
          at(coldOf(runs, 40, 5)).why,
          /against the corrected verdicts on 5 of 40, more than 4/,
        );
        const lost = coldOf(runs);
        lost[0] = { ...lost[0], id: 'no-such-statement' };
        assert.match(
          at(lost).why,
          /unfinished: 1 of its answers name no statement/,
        );
      });
    });
  });

  it('the sweep is read only with 15 spots of each kind answered, at most 3 against the judge', () => {
    assert.deepEqual(SWEEP_RULE.spots, { each: 15, wrong: 3 });
    const kind = (compared, wrong) => ({
      compared,
      agreed: compared - wrong,
      wrong: Array.from({ length: wrong }, () => ({})),
    });
    const why = spots => verdict([], { rule: SWEEP_RULE, spots }).why;
    const spots = (random, split, rest = {}) => ({ random, split, ...rest });
    assert.match(why(null), /0 of 15 random, 0 of 15 split/);
    assert.match(why(spots(kind(30, 0), kind(14, 0))), /14 of 15 split/);
    assert.match(
      why(spots(kind(15, 0), kind(15, 0), { unlabelled: ['a'] })),
      /1 not labelled/,
    );
    assert.doesNotMatch(why(spots(kind(15, 1), kind(15, 2))), /spot labels/);
    assert.match(why(spots(kind(15, 1), kind(15, 3))), /wrong on 4 of 30/);
    // Differences are looked at again before they count
    assert.match(
      why(spots(kind(15, 1), kind(15, 3), { recheck: 8 })),
      /second look .*8 to answer again/,
    );
    // More spots don't raise the limit
    assert.match(why(spots(kind(60, 1), kind(15, 3))), /wrong on 4 of 75/);
    assert.doesNotMatch(
      verdict([], { rule: DESIGN_RULE_3 }).why,
      /spot labels/,
    );
  });

  it('a rule checked by a second reading asks for it and its settling', () => {
    const rule = { ...DESIGN_RULE_3, rubrics: null };
    const runs = rule.tasks.flatMap(task =>
      [rule.config, rule.baseline].flatMap(config =>
        Array.from({ length: rule.reps }, (_, i) => ({
          id: `${config}/${task}-${i + 1}`,
          config,
          task,
          status: 'done',
          judge: { statements: [] },
        })),
      ),
    );
    const none = verdict(runs, { rule, agreement: null });
    assert.match(none.why, /second reading/);
    const unsettled = verdict(runs, {
      rule,
      agreement: {
        compared: 10,
        agreed: 9,
        share: 0.9,
        unlabelled: ['x'],
        unjudged: [],
      },
    });
    assert.match(unsettled.why, /not settled/);
  });

  it("keeps the rerun's rubrics: the code checks came after it", () => {
    assert.notEqual(rubricsHash(DESIGN_RULE_2.tasks), DESIGN_RULE_2.rubrics);
  });

  it("keeps the first round's rubrics, so it is not read on the ones changed after it", () => {
    assert.notEqual(rubricsHash(DESIGN_RULE.tasks), DESIGN_RULE.rubrics);
  });

  it('is not read on rubrics changed since', () => {
    const read = verdict([], {
      rule: { ...DESIGN_RULE, rubrics: '000000000000' },
      agreement: null,
    });
    assert.equal(read.outcome, 'not read');
    assert.match(read.why, /rubrics changed/);
  });
});

it("reads a setup's exports from the label's base when its docs have no manifest", () => {
  const label = mkdtempSync(join(tmpdir(), 'blip-exports-'));
  const docs = dir => join(dir, 'node_modules', '@sebald', 'blip-ui', 'docs');
  const run = join(label, 'types-only', 'bank-1');
  mkdirSync(docs(run), { recursive: true });
  assert.equal(packageExports(run), null);
  mkdirSync(docs(join(label, '.base')), { recursive: true });
  writeFileSync(
    join(docs(join(label, '.base')), 'manifest.json'),
    JSON.stringify({ exports: { Picker: {}, 'Picker.Item': {} } }),
  );
  assert.deepEqual([...packageExports(run)], ['Picker']);
  rmSync(label, { recursive: true, force: true });
});
