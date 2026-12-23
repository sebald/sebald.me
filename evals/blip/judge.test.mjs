// The judge's tests: a stand-in answers, no real call is made

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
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

import { collect, latestResults, write } from './collect.mjs';
import { buildCache } from './fixtures/build-cache.mjs';
import { failsByStatement } from './lib/aggregate.mjs';
import {
  blind,
  ask,
  blindPatterns,
  buildQuestion,
  judgeArgs,
  judgeRun,
  judgeRuns,
  JudgeStopped,
  judgeStamp,
  judgeStatement,
  loadPrompt,
  rubricOfTask,
  srcDiff,
  validateAnswer,
} from './lib/judge.mjs';
import { addedLines, evidenceFor, termsOf } from './lib/label-evidence.mjs';
import {
  compareLabels,
  compareSecond,
  pickSecondRuns,
  settleName,
  settleTemplate,
  compareSpots,
  pickRechecks,
  recheckTemplate,
  pickDoubts,
  pickRandomSpots,
  pickCodeRound,
  codeAnswered,
  pickColdRound,
  secondDisagreements,
  secondStatements,
  mixName,
  FOUR_ARM_CODE_QUOTA,
  pickRound,
  pickSplitSpots,
  pickRun,
  spotName,
  spotTemplate,
  wrongRateBound,
  wrongRatePercent,
} from './lib/labels.mjs';
import { SWEEP_TASKS } from './lib/rule.mjs';
import { screenshotFile, screenshotsDir } from './lib/screenshots.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const TASKS = join(HERE, 'tasks');
const prompt = loadPrompt();

const TASK_IDS = readdirSync(TASKS).filter(name =>
  existsSync(join(TASKS, name, 'rubric.json')),
);

const answer = (verdict = 'pass', evidence = 'saw it') => ({
  text: JSON.stringify({ verdict, evidence }),
  costUsd: 0.01,
  model: 'stand-in',
});

describe('the prompt', () => {
  it('has its three sections and a hash', () => {
    assert.ok(prompt.System && prompt['Question from the diff']);
    assert.ok(prompt['Question from a screenshot']);
    assert.match(prompt.hash, /^[0-9a-f]{12}$/);
  });

  it('names no part of how the change was made', () => {
    const all = JSON.stringify(prompt);
    for (const pattern of blindPatterns({ label: 'day-zero' }))
      assert.ok(!pattern.test(all), `judge.md matches ${pattern}`);
  });

  it("the skeptic's has the judge's sections and slots, names nothing it must not, and is another prompt", () => {
    const skeptic = loadPrompt(join(HERE, 'skeptic.md'));
    const slots = text => (text.match(/\{\{\w+\}\}/g) ?? []).sort();
    for (const section of [
      'Question from the diff',
      'Question from a screenshot',
    ])
      assert.deepEqual(slots(skeptic[section]), slots(prompt[section]));
    const all = JSON.stringify(skeptic);
    for (const pattern of blindPatterns({ label: 'day-zero' }))
      assert.ok(!pattern.test(all), `skeptic.md matches ${pattern}`);
    assert.notEqual(skeptic.hash, prompt.hash);
  });

  it("names only the kit's own components in a rubric's `kit`, and none in its ticket", () => {
    const index = readFileSync(
      join(HERE, '../../packages/blip-ui/src/index.ts'),
      'utf8',
    );
    const exported = new Set(index.match(/\b[A-Z][A-Za-z]+\b/g));
    for (const task of TASK_IDS) {
      const { rubric, ticket } = rubricOfTask(TASKS, task);
      for (const group of rubric.kit ?? []) {
        assert.ok(Array.isArray(group) && group.length > 0, task);
        for (const name of group) {
          assert.ok(exported.has(name), `${task}: ${name} is no export`);
          assert.ok(
            !new RegExp(`\\b${name}\\b`).test(ticket),
            `${task}: the ticket names ${name}`,
          );
        }
      }
    }
  });

  it('is clean in every rubric statement, note and ticket', () => {
    assert.equal(TASK_IDS.length, 86);
    for (const task of TASK_IDS) {
      const { rubric, ticket } = rubricOfTask(TASKS, task);
      const texts = [
        ticket,
        ...rubric.statements.flatMap(s => [s.text, s.note ?? '']),
      ];
      for (const text of texts)
        assert.equal(
          blind(text, blindPatterns()).redacted,
          false,
          `${task}: ${text.slice(0, 60)}`,
        );
    }
  });
});

describe('one question per statement', () => {
  const ticket = '# Shop\n\nBuild a shop.';
  it('gives a diff statement the ticket, the claim, the note and the diff, no screenshot', () => {
    const q = buildQuestion({
      prompt,
      statement: { id: 'a', text: 'It buys.', note: 'A note.', from: 'diff' },
      ticket,
      diff: '+const x = 1;',
    });
    assert.equal(q.kind, 'diff');
    assert.match(q.user, /Build a shop\./);
    assert.match(q.user, /Claim: It buys\./);
    assert.match(q.user, /Note: A note\./);
    assert.match(q.user, /\+const x = 1;/);
    assert.doesNotMatch(q.user, /screenshot/i);
    const args = judgeArgs({
      model: 'm',
      system: q.system,
      tools: '',
      budget: 1,
    });
    assert.equal(args[args.indexOf('--tools') + 1], '');
    assert.ok(
      !args.includes('--allowedTools'),
      'a diff question has no tools at all',
    );
    const withRead = judgeArgs({
      model: 'm',
      system: 's',
      tools: 'Read',
      budget: 1,
    });
    assert.equal(withRead[withRead.indexOf('--allowedTools') + 1], 'Read');
  });

  it('gives a screenshot statement the ticket and one picture, never a diff', () => {
    const q = buildQuestion({
      prompt,
      statement: {
        id: 'a',
        text: 'It shows 120.',
        from: 'screenshot',
        screenshot: 'start@wide',
      },
      ticket,
      diff: '+const secret = 1;',
    });
    assert.equal(q.kind, 'screenshot');
    assert.match(q.user, /Build a shop\./);
    assert.match(q.user, /screenshot\.png/);
    assert.doesNotMatch(q.user, /secret|The diff of/);
    assert.doesNotMatch(q.user, /Note:/);
  });

  it('leaves out what is for the human reader: the url and unstated', () => {
    const q = buildQuestion({
      prompt,
      statement: {
        id: 'a',
        text: 'It asks.',
        from: 'diff',
        url: 'empty',
        unstated: true,
      },
      ticket,
      diff: '',
    });
    assert.doesNotMatch(q.user, /empty'|unstated|url/i);
  });
});

describe('guards', () => {
  const ticket = '# T';
  it('refuses a statement whose source is not diff or screenshot', () => {
    assert.throws(
      () =>
        buildQuestion({
          prompt,
          statement: { id: 'a', text: 'x', from: 'screnshot' },
          ticket,
          diff: '',
        }),
      /from must be/,
    );
    assert.throws(
      () =>
        buildQuestion({
          prompt,
          statement: { id: 'a', text: 'x', from: 'screenshot' },
          ticket,
          diff: '',
        }),
      /needs a screenshot/,
    );
  });

  it('refuses a ticket, claim or note that names what the judge must not see', () => {
    const statement = { id: 'a', text: 'x', from: 'diff' };
    assert.throws(
      () =>
        buildQuestion({ prompt, statement, ticket: 'see CLAUDE.md', diff: '' }),
      /must not see/,
    );
    assert.throws(
      () =>
        buildQuestion({
          prompt,
          statement: { ...statement, note: 'in .blip/' },
          ticket,
          diff: '',
        }),
      /must not see/,
    );
  });

  it('aborts, instead of recording errors, when the login is not the subscription', async () => {
    await assert.rejects(
      judgeStatement({
        question: { kind: 'diff', system: 's', user: 'u' },
        askFn: async () => ({
          fatal: true,
          error: 'apiKeySource is "x", not "none"',
        }),
      }),
      /Judge aborted/,
    );
  });
});

describe('the process', () => {
  let dir;
  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'blip-judge-stub-'));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  const stub = (name, source) => {
    const path = join(dir, name);
    writeFileSync(path, `#!/usr/bin/env node\n${source}`);
    chmodSync(path, 0o755);
    return path;
  };
  const question = {
    kind: 'screenshot',
    system: 'SYSTEM TEXT',
    user: 'USER TEXT',
  };
  const shot = join(
    HERE,
    '../../tests/game/__screenshots__/desktop/title-menu.png',
  );

  it('starts claude isolated, feeds the question on stdin and reads the result', async () => {
    const claude = stub(
      'ok.cjs',
      `const fs = require('node:fs');
const input = fs.readFileSync(0, 'utf8');
const report = { argv: process.argv.slice(2), cwd: process.cwd(), env: Object.keys(process.env), input,
  settings: fs.readFileSync('.claude/settings.json', 'utf8'), shot: fs.existsSync('screenshot.png') };
console.log(JSON.stringify({ type: 'system', subtype: 'init', apiKeySource: 'none', model: 'stand-in' }));
console.log(JSON.stringify({ type: 'result', is_error: false, total_cost_usd: 0.02, modelUsage: { 'stand-in': {} }, result: JSON.stringify(report) }));
`,
    );
    const reply = await ask(question, {
      claude,
      screenshot: shot,
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        ANTHROPIC_API_KEY: 'sk-secret',
        GITHUB_TOKEN: 'x',
        CLAUDE_CODE_OAUTH_TOKEN: 'y',
      },
    });
    assert.equal(reply.error, null);
    assert.equal(reply.costUsd, 0.02);
    assert.equal(reply.model, 'stand-in');
    const seen = JSON.parse(reply.text);
    assert.equal(seen.input, 'USER TEXT');
    assert.ok(seen.shot);
    assert.ok(!seen.cwd.includes('blip-eval'));
    assert.deepEqual(
      seen.env.filter(k => /KEY|TOKEN|SECRET/.test(k)),
      [],
    );
    assert.match(seen.settings, /claudeMdExcludes/);
    const get = flag => seen.argv[seen.argv.indexOf(flag) + 1];
    assert.equal(get('--setting-sources'), 'project');
    assert.equal(get('--tools'), 'Read');
    assert.equal(get('--system-prompt'), 'SYSTEM TEXT');
    assert.ok(seen.argv.includes('--strict-mcp-config'));
  });

  it('is fatal when the login is not the subscription', async () => {
    const claude = stub(
      'key.cjs',
      `console.log(JSON.stringify({ type: 'system', subtype: 'init', apiKeySource: 'ANTHROPIC_API_KEY' }));
setTimeout(() => {}, 5000);`,
    );
    const reply = await ask(question, {
      claude,
      env: { PATH: process.env.PATH, HOME: process.env.HOME },
    });
    assert.equal(reply.fatal, true);
    assert.match(reply.error, /apiKeySource/);
  });

  it('reports a result that is an error, and a run that never answers', async () => {
    const bad = stub(
      'err.cjs',
      `console.log(JSON.stringify({ type: 'system', subtype: 'init', apiKeySource: 'none' }));
console.log(JSON.stringify({ type: 'result', is_error: true, subtype: 'error_max_budget_usd', result: 'budget' }));`,
    );
    assert.match(
      (
        await ask(question, {
          claude: bad,
          env: { PATH: process.env.PATH, HOME: process.env.HOME },
        })
      ).error,
      /error result/,
    );
    const slow = stub('slow.cjs', 'setTimeout(() => {}, 5000);');
    assert.equal(
      (
        await ask(question, {
          claude: slow,
          timeoutMs: 300,
          env: { PATH: process.env.PATH, HOME: process.env.HOME },
        })
      ).error,
      'timed out',
    );
  });
});

describe('the answer', () => {
  it('accepts the schema and only it', () => {
    assert.deepEqual(validateAnswer('{"verdict":"pass","evidence":"line 3"}'), {
      ok: true,
      verdict: 'pass',
      evidence: 'line 3',
    });
    assert.equal(
      validateAnswer('Sure: {"verdict":"fail","evidence":"x"} done').ok,
      true,
    );
    for (const bad of [
      '',
      'pass',
      '{"verdict":"maybe","evidence":"x"}',
      '{"verdict":"pass"}',
      '{"verdict":"pass","evidence":""}',
      '{"verdict":"pass","evidence":"x","extra":1}',
      '{"verdict":"pass","evidence":5}',
      '[1]',
      '{not json}',
    ])
      assert.equal(validateAnswer(bad).ok, false, bad);
  });

  const question = { kind: 'diff', system: 's', user: 'u' };

  it('asks once more after an invalid answer, and takes a valid second one', async () => {
    const replies = [
      { text: 'no idea', costUsd: 0.01 },
      answer('fail', 'it did not'),
    ];
    let calls = 0;
    const result = await judgeStatement({
      question,
      askFn: async () => replies[calls++],
    });
    assert.equal(calls, 2);
    assert.equal(result.verdict, 'fail');
    assert.equal(result.attempts, 2);
    assert.equal(result.costUsd, 0.02);
  });

  it('records a judge error after a second invalid answer, and asks no third time', async () => {
    let calls = 0;
    const result = await judgeStatement({
      question,
      askFn: async () => {
        calls++;
        return { text: '{"verdict":"yes"}', costUsd: 0.01 };
      },
    });
    assert.equal(calls, 2);
    assert.equal(result.verdict, 'error');
    assert.match(result.evidence, /invalid answer/);
  });

  it('does not retry a failed process, except a timeout', async () => {
    let calls = 0;
    const broken = await judgeStatement({
      question,
      askFn: async () => (
        calls++,
        { error: 'apiKeySource is "x", not "none"' }
      ),
    });
    assert.equal(calls, 1);
    assert.equal(broken.verdict, 'error');
    calls = 0;
    await judgeStatement({
      question,
      askFn: async () => (calls++, { error: 'timed out' }),
    });
    assert.equal(calls, 2);
  });
});

describe('the diff and what the judge may see', () => {
  let dir;
  let cache;
  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'blip-judge-'));
    cache = buildCache(join(dir, 'cache'), 'fx');
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  const runOf = id => {
    const [config, name] = id.split('/');
    return {
      id,
      config,
      task: name.replace(/-\d+$/, ''),
      dir: join(cache, id),
    };
  };
  const rubric = {
    task: 'shop',
    statements: [
      {
        id: 'd',
        text: 'It guards.',
        from: 'diff',
        unstated: true,
        url: 'empty',
      },
      {
        id: 's',
        text: 'It shows 120.',
        from: 'screenshot',
        screenshot: 'start@wide',
      },
    ],
  };

  it("the second reading asks the model about code's verdicts and settles a disagreement", async () => {
    const run = runOf('cli/shop-1');
    const coded = {
      id: 'c',
      text: 'It is one screen.',
      from: 'diff',
      check: 'screen',
    };
    const readWith = async (statements, verdictOf = () => 'pass') => {
      let asked = 0;
      const judged = await judgeRuns({
        runs: [run],
        label: 'fx',
        rubricOf: () => ({
          ticket: '# Ticket',
          rubric: { task: run.task, statements },
        }),
        labelDir: cache,
        judgeDir: mkdtempSync(join(dir, 'second-')),
        prompt,
        askFn: async () => {
          asked += 1;
          return answer(verdictOf());
        },
      });
      return { judged, asked };
    };
    // As the results have it: code decides and nothing is asked
    const first = await readWith([coded]);
    assert.equal(first.asked, 0);
    const codeVerdict = first.judged[run.id].statements[0].verdict;
    assert.ok(['pass', 'fail'].includes(codeVerdict), codeVerdict);
    assert.deepEqual(codeAnswered(first.judged), [`${run.id} c`]);
    // The second reading: the model is asked, and disagrees
    const second = await readWith(
      secondStatements([coded], new Set(['c'])),
      () => (codeVerdict === 'pass' ? 'fail' : 'pass'),
    );
    assert.equal(second.asked, 1);
    assert.deepEqual(codeAnswered(second.judged), []);
    assert.deepEqual(
      secondDisagreements(
        [{ id: 'c', verdict: codeVerdict }],
        second.judged[run.id].statements,
      ),
      ['c'],
    );
  });

  it('is the diff of src/ since the first commit, and only that', () => {
    const diff = srcDiff(runOf('cli/shop-1').dir);
    assert.match(diff, /^diff --git a\/src\//m);
    assert.doesNotMatch(diff, /\.blip|CLAUDE\.md|transcript|meta\.json/);
  });

  it('leaves out a change outside src/, committed or not', () => {
    const repo = mkdtempSync(join(tmpdir(), 'blip-judge-src-'));
    const git = (...args) =>
      execFileSync(
        'git',
        ['-c', 'user.email=t@example.com', '-c', 'user.name=T', ...args],
        { cwd: repo, stdio: 'ignore' },
      );
    try {
      mkdirSync(join(repo, 'src'));
      writeFileSync(join(repo, 'src', 'a.tsx'), 'export const A = 1;\n');
      writeFileSync(join(repo, 'package.json'), '{}\n');
      git('init', '-q');
      git('add', '.');
      git('commit', '-qm', 'template');
      writeFileSync(join(repo, 'src', 'a.tsx'), 'export const A = 2;\n');
      writeFileSync(join(repo, 'package.json'), '{"x":1}\n');
      git('commit', '-qam', 'agent');
      writeFileSync(join(repo, 'CLAUDE.md'), 'notes\n');
      const diff = srcDiff(repo);
      assert.match(diff, /A = 2/);
      assert.doesNotMatch(diff, /package\.json|CLAUDE\.md/);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  it('shows the judge nothing of the configuration, the label, a path or .blip/', async () => {
    for (const id of ['cli/shop-1', 'cli/camp-rest-1']) {
      const run = runOf(id);
      mkdirSync(join(run.dir, '.blip'), { recursive: true });
      writeFileSync(
        join(run.dir, '.blip', 'events.jsonl'),
        '{"event":"hook"}\n',
      );
      const seen = [];
      const judgeDir = join(dir, `judge-${id.replace('/', '-')}`);
      await judgeRun({
        run,
        label: 'fx',
        rubric: { ...rubric, task: run.task },
        ticket: '# Ticket\n\nSomething.',
        prompt,
        labelDir: cache,
        judgeDir,
        askFn: async (question, options) => {
          seen.push(`${question.system}\n${question.user}`);
          assert.equal(
            options.screenshot,
            null,
            'no screenshot exists, none is passed',
          );
          return answer();
        },
      });
      assert.equal(seen.length, 1, 'only the diff statement is asked');
      for (const text of seen) {
        assert.doesNotMatch(text, /\.blip|CLAUDE\.md|blip\.config|no-cli/);
        assert.ok(!text.includes(run.dir) && !text.includes(cache));
        assert.ok(
          !new RegExp(`(?<![\\w-])${run.config}(?![\\w-])`).test(text),
          run.config,
        );
        assert.doesNotMatch(text, /(?<![\w-])fx(?![\w-])/);
      }
    }
  });

  it('takes a configuration name out of a diff it appears in, and says so', () => {
    const patterns = blindPatterns({ label: 'day-zero' });
    const result = blind(
      'see .blip/events.jsonl and CLAUDE.md for runs (no-cli, day-zero)',
      patterns,
    );
    assert.equal(result.redacted, true);
    assert.equal(
      result.text,
      'see [removed]/events.jsonl and [removed] for runs ([removed], [removed])',
    );
    assert.equal(
      blind('const client = clipboard; // full health, plan b', patterns)
        .redacted,
      false,
    );
    // A `blip` command in a comment tells the judge the CLI was there
    const call = blind(
      '// checked with pnpm exec blip validate src/a.tsx',
      patterns,
    );
    assert.equal(call.redacted, true);
    assert.doesNotMatch(call.text, /blip validate/);
  });

  it('asks a screenshot statement with the picture, and a diff statement without', async () => {
    const run = runOf('cli/shop-1');
    // Where the rendered pass puts them: <label>/.screenshots/<run id>/<url id>@wide|phone.png
    const shots = screenshotsDir(cache, run.id);
    mkdirSync(shots, { recursive: true });
    copyFileSync(
      join(HERE, '../../tests/game/__screenshots__/desktop/title-menu.png'),
      join(shots, 'start@wide.png'),
    );
    assert.equal(
      screenshotFile(cache, run.id, 'start@wide'),
      join(shots, 'start@wide.png'),
    );
    assert.equal(
      screenshotFile(cache, run.id, 'start'),
      join(shots, 'start@wide.png'),
      'a bare url id is the wide one',
    );
    assert.equal(screenshotFile(cache, run.id, 'start@phone'), null);
    const asked = [];
    const record = await judgeRun({
      run,
      label: 'fx',
      rubric,
      ticket: '# T',
      prompt,
      labelDir: cache,
      judgeDir: join(dir, 'judge-shots'),
      askFn: async (question, options) => {
        asked.push({ kind: question.kind, screenshot: options.screenshot });
        return answer('fail', 'no 120');
      },
    });
    assert.deepEqual(
      asked.map(a => [a.kind, a.screenshot === null]),
      [
        ['diff', true],
        ['screenshot', false],
      ],
    );
    assert.deepEqual(
      record.statements.map(s => [s.key, s.verdict, s.unstated]),
      [
        ['shop/d', 'fail', true],
        ['shop/s', 'fail', false],
      ],
    );
    assert.equal(record.stated.fail, 1);
    assert.equal(record.unstated.fail, 1);
    assert.equal(record.costUsd, 0.02);
  });

  it('skips a screenshot statement without its screenshot and fails nothing', async () => {
    const run = runOf('cli/shop-2');
    const record = await judgeRun({
      run,
      label: 'fx',
      rubric,
      ticket: '# T',
      prompt,
      labelDir: cache,
      judgeDir: join(dir, 'judge-skip'),
      askFn: async () => answer(),
    });
    assert.equal(record.statements[1].verdict, 'skipped');
    assert.deepEqual(record.stated, { pass: 0, fail: 0, error: 0, skipped: 1 });
  });

  it('answers from the cache the second time, until the statement changes', async () => {
    const run = runOf('cli/shop-1');
    const judgeDir = join(dir, 'judge-cache');
    let calls = 0;
    const askFn = async () => (calls++, answer());
    const go = r =>
      judgeRun({
        run,
        label: 'fx',
        rubric: r,
        ticket: '# T',
        prompt,
        labelDir: cache,
        judgeDir,
        askFn,
      });
    await go(rubric);
    const first = calls;
    await go(rubric);
    assert.equal(calls, first, 'nothing asked again');
    await go({
      ...rubric,
      statements: [{ ...rubric.statements[0], text: 'It guards more.' }],
    });
    assert.equal(calls, first + 1);
  });

  it('asks again when the model changes', async () => {
    const run = runOf('cli/shop-1');
    const judgeDir = join(dir, 'judge-models');
    let calls = 0;
    const askFn = async () => (calls++, answer());
    const one = { task: 'shop', statements: [rubric.statements[0]] };
    const go = model =>
      judgeRun({
        run,
        label: 'fx',
        rubric: one,
        ticket: '# T',
        prompt,
        labelDir: cache,
        judgeDir,
        askFn,
        askOptions: { model },
      });
    await go('a');
    await go('a');
    assert.equal(calls, 1);
    await go('b');
    assert.equal(calls, 2);
  });

  it('does not cache a judge error', async () => {
    const run = runOf('cli/shop-1');
    const judgeDir = join(dir, 'judge-err');
    let calls = 0;
    const askFn = async () => (calls++, { error: 'no result event' });
    const one = { task: 'shop', statements: [rubric.statements[0]] };
    const go = () =>
      judgeRun({
        run,
        label: 'fx',
        rubric: one,
        ticket: '# T',
        prompt,
        labelDir: cache,
        judgeDir,
        askFn,
      });
    assert.equal((await go()).statements[0].verdict, 'error');
    await go();
    assert.equal(calls, 2);
  });

  it('stops when the estimate passes the cap', async () => {
    await assert.rejects(
      judgeRuns({
        runs: [runOf('cli/shop-1'), runOf('cli/shop-2')],
        label: 'fx',
        rubricOf: () => ({ rubric, ticket: '# T' }),
        labelDir: cache,
        judgeDir: join(dir, 'judge-cap'),
        parallel: 1,
        maxCostUsd: 0.005,
        askFn: async () => answer(),
      }),
      error =>
        error instanceof JudgeStopped &&
        /Judge stopped/.test(error.message) &&
        error.spent > 0.005,
    );
  });

  it('asks each run only what `rubricOf` gives for it', async () => {
    const asked = [];
    const out = await judgeRuns({
      runs: [runOf('cli/shop-1'), runOf('cli/shop-2')],
      label: 'fx',
      rubricOf: (_task, run) => ({
        ticket: '# T',
        rubric: {
          ...rubric,
          statements: rubric.statements.filter(
            s => s.from === 'diff' && run.id === 'cli/shop-1',
          ),
        },
      }),
      labelDir: cache,
      judgeDir: join(dir, 'judge-only'),
      askFn: async question => (asked.push(question.user), answer()),
    });
    assert.equal(asked.length, out['cli/shop-1'].statements.length);
    assert.ok(asked.length > 0);
    assert.equal(out['cli/shop-2'].statements.length, 0);
  });

  describe('in the collector', () => {
    const judged = id => ({
      model: 'stand-in',
      costUsd: 0.05,
      stated: { pass: 1, fail: 1, error: 0, skipped: 0 },
      unstated: { pass: 0, fail: 1, error: 0, skipped: 1 },
      statements: [
        {
          key: 'shop/gold',
          id: 'gold',
          unstated: false,
          from: 'screenshot',
          screenshot: 'start@wide',
          verdict: 'fail',
          evidence: 'Gold reads 12.',
        },
        {
          key: 'shop/cant-buy',
          id: 'cant-buy',
          unstated: false,
          from: 'diff',
          verdict: 'pass',
          evidence: 'fine',
        },
        {
          key: 'shop/nothing-to-sell',
          id: 'nothing-to-sell',
          unstated: true,
          from: 'diff',
          verdict: 'fail',
          evidence: 'No empty text.',
        },
        {
          key: 'shop/x',
          id: 'x',
          unstated: true,
          from: 'screenshot',
          screenshot: 'empty@wide',
          verdict: 'skipped',
          evidence: 'none',
        },
      ],
      id,
    });
    const options = () => ({
      label: 'fx',
      cache: join(dir, 'cache'),
      version: 'test',
      build: false,
    });

    it('puts the answers in results.json, measure 3, and the failures with evidence in summary.md', () => {
      const out = collect({
        ...options(),
        judged: { 'cli/shop-1': judged('cli/shop-1') },
      });
      const run = out.results.runs.find(r => r.id === 'cli/shop-1');
      assert.equal(run.judge.stated.pass, 1);
      assert.ok(out.results.layers.includes('judge'));
      assert.deepEqual(out.results.judge.models, ['stand-in']);
      assert.equal(out.results.judge.costUsd, 0.05);
      assert.equal(
        out.results.runs.find(r => r.id === 'cli/shop-2').judge,
        undefined,
      );
      const { summary } = out;
      assert.match(summary, /## 3\. It does the job/);
      assert.match(
        summary,
        /### Failed statements\n\n- `cli\/shop-1` `shop\/gold` \(screenshot start@wide\): Gold reads 12\./,
      );
      assert.match(
        summary,
        /### Failed unstated statements\n\n- `cli\/shop-1` `shop\/nothing-to-sell` \(diff\): No empty text\./,
      );
      assert.doesNotMatch(
        summary.split('### Failed unstated')[0],
        /nothing-to-sell/,
      );
      assert.match(summary, /1 statements were not judged/);
    });

    it('collects the same without a judge as before, and twice the same with one', () => {
      const plain = collect(options());
      assert.equal(plain.results.judge, undefined);
      assert.ok(!plain.results.layers.includes('judge'));
      const j = { 'cli/shop-1': judged('cli/shop-1') };
      const a = write(
        collect({ ...options(), judged: j }),
        join(dir, 'oa'),
        '2026-01-01',
      );
      const b = write(
        collect({ ...options(), judged: j }),
        join(dir, 'ob'),
        '2026-01-01',
      );
      for (const file of ['results.json', 'summary.md'])
        assert.equal(
          readFileSync(join(a, file), 'utf8'),
          readFileSync(join(b, file), 'utf8'),
        );
    });
  });
});

describe('the labels', () => {
  // Answers written before the stamp: compared as today's judge's
  const unstamped = () => undefined;
  it('picks the third smallest diff of six', () => {
    const sizes = [5, 1, 9, 3, 4, 2].map((chars, i) => ({
      id: `r${i}`,
      chars,
    }));
    assert.equal(pickRun(sizes), 'r3');
  });

  it("finds the label's latest results, by its whole name", () => {
    const dir = mkdtempSync(join(tmpdir(), 'blip-results-'));
    try {
      // The newest power has no results.json yet; eval-power is another label
      for (const [name, done] of [
        ['2026-12-01-power', true],
        ['2026-12-03-power', true],
        ['2026-12-05-eval-power', true],
        ['2026-12-06-power', false],
      ]) {
        mkdirSync(join(dir, name));
        if (done) writeFileSync(join(dir, name, 'results.json'), '{}');
      }
      assert.equal(latestResults('power', dir), join(dir, '2026-12-03-power'));
      assert.equal(
        latestResults('eval-power', dir),
        join(dir, '2026-12-05-eval-power'),
      );
      assert.equal(latestResults('scope', dir), undefined);
      assert.equal(latestResults('power', join(dir, 'none')), undefined);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  const labels = [
    {
      task: 't',
      run: 'cli/t-1',
      statements: [
        { id: 'a', pass: true },
        { id: 'b', pass: false },
        { id: 'c', pass: true },
        { id: 'd', pass: null },
        { id: 'e', pass: true },
      ],
    },
  ];
  const judge = [
    {
      task: 't',
      run: 'cli/t-1',
      statements: [
        { id: 'a', verdict: 'pass', evidence: '1' },
        { id: 'b', verdict: 'pass', evidence: '2' },
        { id: 'c', verdict: 'pass', evidence: '3' },
        { id: 'd', verdict: 'pass', evidence: '4' },
        { id: 'e', verdict: 'skipped', evidence: '5' },
      ],
    },
  ];

  it('counts agreement on what both answered, and lists the rest apart', () => {
    const result = compareLabels(labels, judge, unstamped);
    assert.equal(result.compared, 3);
    assert.equal(result.agreed, 2);
    assert.equal(result.meetsCriterion, false);
    assert.deepEqual(
      result.disagreements.map(d => d.key),
      ['t/b'],
    );
    assert.deepEqual(result.unlabelled, ['t/d']);
    assert.deepEqual(result.unjudged, ['t/e (skipped)']);
  });

  it('does not meet the criterion while statements are unlabelled or unjudged', () => {
    assert.equal(compareLabels(labels, judge, unstamped).meetsCriterion, false);
    const all = [
      {
        task: 't',
        run: 'r',
        statements: [
          { id: 'a', pass: true },
          { id: 'b', pass: null },
        ],
      },
    ];
    const j = [
      {
        task: 't',
        run: 'r',
        statements: [{ id: 'a', verdict: 'pass', evidence: '' }],
      },
    ];
    assert.equal(compareLabels(all, j, unstamped).share, 1);
    assert.equal(compareLabels(all, j, unstamped).meetsCriterion, false);
  });

  it('meets the criterion at nine in ten', () => {
    const many = Array.from({ length: 10 }, (_, i) => ({
      id: `s${i}`,
      pass: true,
    }));
    const verdicts = many.map((s, i) => ({
      id: s.id,
      verdict: i === 0 ? 'fail' : 'pass',
      evidence: '',
    }));
    const result = compareLabels(
      [{ task: 't', run: 'r', statements: many }],
      [{ task: 't', run: 'r', statements: verdicts }],
      unstamped,
    );
    assert.equal(result.share, 0.9);
    assert.equal(result.meetsCriterion, true);
  });

  it('a judge answer about another run of the task is not compared', () => {
    const result = compareLabels(
      [{ task: 't', run: 'cli/t-2', statements: [{ id: 'a', pass: true }] }],
      [
        {
          task: 't',
          run: 'cli/t-1',
          statements: [{ id: 'a', verdict: 'pass', evidence: '' }],
        },
      ],
      unstamped,
    );
    assert.equal(result.compared, 0);
    assert.deepEqual(result.unjudged, ['t/a (no judge answer)']);
  });

  it("is not read without today's judge", () => {
    assert.throws(() => compareLabels([], []), TypeError);
  });

  it('an answer from another judge is not compared', () => {
    const labels = [
      { task: 't', run: 'r', statements: [{ id: 'a', pass: true }] },
    ];
    const answer = stamp => [
      {
        task: 't',
        run: 'r',
        ...(stamp ? { stamp } : {}),
        statements: [{ id: 'a', verdict: 'pass', evidence: '' }],
      },
    ];
    const today = () => 'today';
    assert.equal(compareLabels(labels, answer('today'), today).agreed, 1);
    for (const old of [answer('yesterday'), answer(null)]) {
      const result = compareLabels(labels, old, today);
      assert.equal(result.compared, 0);
      assert.deepEqual(result.unjudged, [
        't/a (judged by another judge: judge again)',
      ]);
      assert.equal(result.meetsCriterion, false);
    }
  });

  it('the judge is another one when its prompt, model, rubric or ticket changes', () => {
    const base = {
      model: 'm',
      rubric: { statements: [] },
      ticket: 'x',
      prompt,
    };
    const stamp = judgeStamp(base);
    assert.equal(judgeStamp({ ...base }), stamp);
    for (const change of [
      { model: 'n' },
      { rubric: { statements: [{ id: 'a' }] } },
      { ticket: 'y' },
      { prompt: { ...prompt, hash: 'other' } },
    ])
      assert.notEqual(judgeStamp({ ...base, ...change }), stamp);
  });
});

describe('the skeptic and spot labels', () => {
  const runOf = (id, verdicts) => ({
    id,
    config: id.split('/')[0],
    task: 't',
    judge: {
      statements: Object.entries(verdicts).map(([s, verdict]) => ({
        key: `t/${s}`,
        id: s,
        verdict,
        evidence: `${id} ${s}`,
      })),
    },
  });
  // `easy` passes everywhere, `hard` fails in 3 of 6, `most` in 1 of 10
  const runs = [
    runOf('cli/t-1', { easy: 'pass', hard: 'fail' }),
    runOf('cli/t-2', { easy: 'pass', hard: 'fail' }),
    runOf('cli/t-3', { easy: 'pass', hard: 'pass' }),
    runOf('no-cli/t-1', { easy: 'pass', hard: 'fail' }),
    runOf('no-cli/t-2', { easy: 'pass', hard: 'pass' }),
    runOf('no-cli/t-3', { easy: 'pass', hard: 'pass' }),
  ];

  it('asks about what the judge passes in nine of ten runs, on one passed run per configuration, never the labelled one', () => {
    const picks = pickDoubts(runs, failsByStatement(runs), {
      labelled: { t: 'cli/t-1' },
    });
    assert.deepEqual(
      picks.map(p => p.key),
      ['t/easy', 't/easy'],
    );
    assert.deepEqual(picks.map(p => p.run.split('/')[0]).sort(), [
      'cli',
      'no-cli',
    ]);
    assert.ok(picks.every(p => p.run !== 'cli/t-1' && p.id === 'easy'));
    assert.deepEqual(
      pickDoubts(runs, failsByStatement(runs), { labelled: { t: 'cli/t-1' } }),
      picks,
      'the same results pick the same runs',
    );
  });

  it('skips a run where the judge failed the statement', () => {
    const most = [
      ...Array.from({ length: 9 }, (_, i) =>
        runOf(`cli/t-${i + 1}`, { most: 'pass' }),
      ),
      runOf('no-cli/t-1', { most: 'fail' }),
    ];
    const picks = pickDoubts(most, failsByStatement(most), {});
    assert.deepEqual(
      picks.map(p => p.run.split('/')[0]),
      ['cli'],
    );
  });

  it("a spot's name is its statement and a hash of its run, the same every time, and names no configuration", () => {
    const one = spotName('t/easy', 'cli/t-2');
    assert.match(one, /^t\.easy\.[0-9a-f]{6}$/);
    assert.equal(spotName('t/easy', 'cli/t-2'), one);
    assert.notEqual(spotName('t/easy', 'no-cli/t-2'), one);
    assert.doesNotMatch(one, /cli/);
  });

  it('a spot label holds the one statement, its doubt, and a name that is not the run', () => {
    const rubric = {
      task: 't',
      urls: [],
      statements: [
        { id: 'a', text: 'A.', from: 'diff' },
        { id: 'b', text: 'B.', from: 'diff' },
      ],
    };
    const spot = spotTemplate({
      name: 't.b.1',
      rubric,
      label: 'fx',
      run: 'cli/t-2',
      runDir: '~/x',
      files: [],
      statementId: 'b',
      doubt: 'src/x.ts:4 skips it',
    });
    assert.equal(spot.name, 't.b.1');
    assert.deepEqual(
      spot.statements.map(s => [s.id, s.doubt, s.pass]),
      [['b', 'src/x.ts:4 skips it', null]],
    );
  });

  it("compares spots with the judge's latest answer, apart from the agreement", () => {
    const spot = (name, run, id, pass) => ({
      name,
      task: 't',
      run,
      statements: [{ id, pass, doubt: 'd' }],
    });
    const random = (name, run, id, pass) => ({
      name,
      task: 't',
      run,
      random: true,
      statements: [{ id, pass }],
    });
    const result = compareSpots(
      [
        spot('t.easy.1', 'cli/t-2', 'easy', true),
        spot('t.easy.2', 'no-cli/t-2', 'easy', false),
        spot('t.easy.3', 'cli/t-3', 'easy', null),
        spot('t.gone.1', 'cli/t-3', 'gone', true),
        random('t.easy.4', 'no-cli/t-3', 'easy', false),
        random('t.easy.5', 'cli/t-3', 'easy', true),
      ],
      runs,
    );
    assert.equal(result.doubted.compared, 2);
    assert.equal(result.doubted.agreed, 1);
    assert.deepEqual(
      result.doubted.wrong.map(w => [w.name, w.mine, w.judge]),
      [['t.easy.2', false, true]],
    );
    assert.equal(result.random.compared, 2);
    assert.equal(result.random.agreed, 1);
    assert.deepEqual(
      result.random.wrong.map(w => w.name),
      ['t.easy.4'],
    );
    assert.deepEqual(result.unlabelled, ['t.easy.3']);
    assert.deepEqual(result.unjudged, ['t.gone.1']);
  });

  it('a second look: every difference, as many matches, not saying which; the second answer counts either way', () => {
    const ids = Array.from({ length: 12 }, (_, i) => `s${i}`);
    const judged = [
      {
        id: 'cli/t-1',
        task: 't',
        judge: {
          statements: ids.map(id => ({ key: `t/${id}`, id, verdict: 'pass' })),
        },
      },
    ];
    // The first two go against the judge
    const spots = ids.map((id, i) => ({
      name: `t.${id}.x`,
      task: 't',
      run: 'cli/t-1',
      split: true,
      statements: [{ id, pass: i > 1 }],
    }));
    const names = pickRechecks(spots, judged);
    assert.equal(names.length, 2 + 5);
    assert.ok(names.includes('t.s0.x') && names.includes('t.s1.x'));
    assert.deepEqual(names, [...names].sort());
    assert.equal(compareSpots(spots, judged).recheck, 7);
    assert.deepEqual(pickRechecks(spots.slice(2), judged), []);

    const again = names.map(name =>
      recheckTemplate(spots.find(s => s.name === name)),
    );
    assert.ok(again.every(f => f.statements[0].pass === null));
    assert.deepEqual(pickRechecks(spots, judged, again), []);
    assert.equal(compareSpots(spots, judged, again).recheck, 7);

    // One mended, one kept, and a match taken back
    const lost = names.find(n => !['t.s0.x', 't.s1.x'].includes(n));
    const answered = again.map(f => ({
      ...f,
      statements: [
        { ...f.statements[0], pass: f.name !== 't.s1.x' && f.name !== lost },
      ],
    }));
    const result = compareSpots(spots, judged, answered);
    assert.equal(result.recheck, 0);
    assert.equal(result.split.first, 10);
    assert.equal(result.split.agreed, 10);
    assert.deepEqual(
      result.split.wrong.map(w => w.name).sort(),
      ['t.s1.x', lost].sort(),
    );
    // A look with the judge's answer shown (the pilot's) doesn't count
    const shown = answered.map(f => ({ ...f, recheck: undefined }));
    assert.equal(compareSpots(spots, judged, shown).recheck, 7);
  });

  it('every kit statement the judge answers in the sweep has plain words on the label page, and no other', () => {
    const read = path =>
      JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
    const keys = SWEEP_TASKS.flatMap(task =>
      read(`./tasks/${task}/rubric.json`)
        .statements.filter(s => !s.check && s.kind === 'kit')
        .map(s => `${task}/${s.id}`),
    );
    assert.deepEqual(Object.keys(read('./explain.json')).sort(), keys.sort());
  });

  it('random spots: every pass alike, never the labelled run nor a random spot already written, the next ones each round', () => {
    const all = { a: 'pass', b: 'pass', c: 'pass', d: 'pass' };
    const four = ['cli/t-1', 'cli/t-2', 'no-cli/t-1', 'no-cli/t-2'].map(id =>
      runOf(id, all),
    );
    const fails = failsByStatement(four);
    const labelled = { t: 'cli/t-1' };
    const first = pickRandomSpots(four, fails, { labelled, count: 2 });
    assert.equal(first.length, 2);
    assert.ok(first.every(p => p.run !== 'cli/t-1'));
    // 4 statements on 3 runs (not the labelled one): 12 passes, all of them
    const every = pickRandomSpots(four, fails, { labelled, count: 20 });
    assert.equal(
      new Set(every.map(p => `${p.key}|${p.run}`)).size,
      12,
      'each pass once',
    );
    assert.deepEqual(
      pickRandomSpots(four, fails, { labelled, count: 2 }),
      first,
      'the same results pick the same spots',
    );
    const spotOf = (p, random) => ({
      task: 't',
      run: p.run,
      statements: [{ id: p.id }],
      ...(random ? { random } : {}),
    });
    const next = pickRandomSpots(four, fails, {
      labelled,
      spots: first.map(p => spotOf(p, true)),
      count: 4,
    });
    assert.equal(next.length, 4);
    assert.ok(
      next.every(p => !first.some(f => f.key === p.key && f.run === p.run)),
    );
    assert.deepEqual(
      pickRandomSpots(four, fails, {
        labelled,
        spots: first.map(p => spotOf(p, false)),
        count: 2,
      }),
      first,
      "the skeptic's spot of a pass leaves it in the sample",
    );
  });

  it('split spots: passes and fails of statements where the runs split, never the labelled run, nor one already written', () => {
    // a: all pass (not split); b: 2 of 4 pass (split); c: all fail (not split)
    const verdicts = [
      ['cli/t-1', 'pass'],
      ['cli/t-2', 'fail'],
      ['no-cli/t-1', 'pass'],
      ['no-cli/t-2', 'fail'],
    ];
    const four = verdicts.map(([id, b]) =>
      runOf(id, { a: 'pass', b, c: 'fail', d: 'pass' }),
    );
    const fails = failsByStatement(four);
    const labelled = { t: 'cli/t-1' };
    const every = pickSplitSpots(four, fails, { labelled, count: 20 });
    assert.deepEqual(
      every.map(p => [p.id, p.run]).sort(),
      [
        ['b', 'cli/t-2'],
        ['b', 'no-cli/t-1'],
        ['b', 'no-cli/t-2'],
      ],
      'only the split statement, its passes and fails, not the labelled run',
    );
    const first = pickSplitSpots(four, fails, { labelled, count: 1 });
    const next = pickSplitSpots(four, fails, {
      labelled,
      spots: first.map(p => ({
        task: 't',
        run: p.run,
        split: true,
        statements: [{ id: p.id }],
      })),
      count: 20,
    });
    assert.equal(next.length, 2);
    assert.ok(!next.some(p => p.run === first[0].run));
    const spot = spotTemplate({
      name: 'n',
      statementId: 'b',
      split: true,
      rubric: { task: 't', statements: [{ id: 'b', text: 'B' }] },
      label: 'l',
      run: 'cli/t-2',
      runDir: '~/x',
      files: [],
    });
    assert.equal(spot.split, true);
    assert.equal(spot.random, undefined);
    assert.notEqual(
      spotName('t/b', 'cli/t-2', { split: true }),
      spotName('t/b', 'cli/t-2', { random: true }),
    );
  });

  it('a random spot of a pass the skeptic doubted is a file of its own', () => {
    assert.notEqual(
      spotName('t/easy', 'cli/t-2', { random: true }),
      spotName('t/easy', 'cli/t-2'),
    );
    assert.doesNotMatch(
      spotName('t/easy', 'cli/t-2', { random: true }),
      /cli|random/,
    );
  });

  it('a clean round proves little: how often the passes could still be wrong', () => {
    // Exact bounds 39.3, 15.3, 4.87 and 21.6%, shown rounded up (one decimal below 10%)
    assert.equal(wrongRatePercent(0, 6), 40);
    assert.equal(wrongRatePercent(0, 18), 16);
    assert.equal(wrongRatePercent(0, 60), 4.9);
    assert.equal(wrongRatePercent(1, 20), 22);
    assert.equal(wrongRatePercent(0, 600), 0.5, 'never 0% below 1%');
    assert.equal(wrongRateBound(0, 0), 1);
    assert.equal(wrongRateBound(3, 3), 1);
  });

  it("a round of its own: per configuration a quota of each kind of the judge's passes, one per run and spread over the tasks, and every no-cli fail", () => {
    const tasks = ['a', 'b', 'c'];
    const runs = ['full', 'no-cli'].flatMap(config =>
      tasks.flatMap(task =>
        [1, 2].map(rep => ({
          id: `${config}/${task}-${rep}`,
          config,
          task,
          judge: {
            statements: [
              { key: `${task}/k1`, id: 'k1', kind: 'kit', verdict: 'pass' },
              { key: `${task}/k2`, id: 'k2', kind: 'kit', verdict: 'pass' },
              { key: `${task}/f`, id: 'f', kind: 'feature', verdict: 'pass' },
              // Code's: never picked
              {
                key: `${task}/c`,
                id: 'c',
                kind: 'kit',
                verdict: 'pass',
                decidedBy: 'code',
              },
              {
                key: `${task}/x`,
                id: 'x',
                kind: 'kit',
                verdict: rep === 2 ? 'fail' : 'pass',
              },
            ],
          },
        })),
      ),
    );
    const options = {
      labelled: { a: 'full/a-1' },
      quota: { kit: 2, feature: 1 },
    };
    const picks = pickRound(runs, options);
    const of = (config, verdict, kind) =>
      picks.filter(
        p =>
          p.config === config &&
          p.verdict === verdict &&
          (!kind || p.kind === kind),
      );
    for (const config of ['full', 'no-cli']) {
      assert.equal(of(config, 'pass', 'kit').length, 2);
      assert.equal(of(config, 'pass', 'feature').length, 1);
      const kitTasks = of(config, 'pass', 'kit').map(
        p => p.run.split('/')[1][0],
      );
      assert.equal(new Set(kitTasks).size, 2, 'two kit passes, two tasks');
    }
    assert.deepEqual(
      of('no-cli', 'fail').map(p => p.run),
      ['no-cli/a-2', 'no-cli/b-2', 'no-cli/c-2'],
      'every no-cli fail',
    );
    assert.equal(of('full', 'fail').length, 0);
    assert.ok(picks.every(p => p.id !== 'c'));
    assert.ok(picks.every(p => p.run !== 'full/a-1'));
    const runsUsed = picks.map(p => p.run);
    assert.equal(new Set(runsUsed).size, runsUsed.length, 'one per run');
    assert.deepEqual(
      pickRound(runs, options),
      picks,
      'the same picks every time',
    );
    const taken = new Set(picks.map(p => `${p.key}|${p.run}`));
    assert.ok(
      pickRound(runs, { ...options, taken }).every(
        p => !taken.has(`${p.key}|${p.run}`),
      ),
      'nothing written already',
    );
    assert.notEqual(
      spotName('t/b', 'cli/t-2', { round: true }),
      spotName('t/b', 'cli/t-2', { random: true }),
    );
  });

  it("a round of code's verdicts: a quota per configuration and verdict, spread over tasks and runs, only what code decided", () => {
    const tasks = ['a', 'b', 'c'];
    const runs = ['full', 'no-cli'].flatMap(config =>
      tasks.flatMap(task =>
        [1, 2, 3].map(rep => ({
          id: `${config}/${task}-${rep}`,
          config,
          task,
          judge: {
            statements: [
              ...['c1', 'c2'].map(id => ({
                key: `${task}/${id}`,
                id,
                kind: 'kit',
                verdict: rep === 1 ? 'fail' : 'pass',
                decidedBy: 'code',
              })),
              // The judge's: never picked
              { key: `${task}/j`, id: 'j', kind: 'kit', verdict: 'fail' },
            ],
          },
        })),
      ),
    );
    const quota = {
      'no-cli fail': 4,
      'full pass': 3,
      'full fail': 2,
      'no-cli pass': 9,
    };
    const options = { labelled: { a: 'full/a-2' }, quota };
    const picks = pickCodeRound(runs, options);
    const cell = (config, verdict) =>
      picks.filter(p => p.config === config && p.verdict === verdict);
    assert.equal(cell('no-cli', 'fail').length, 4);
    assert.equal(cell('full', 'pass').length, 3);
    assert.equal(cell('full', 'fail').length, 2);
    assert.equal(cell('no-cli', 'pass').length, 9);
    assert.ok(
      picks.every(p => p.id !== 'j'),
      "never the judge's",
    );
    assert.ok(
      picks.every(p => p.run !== 'full/a-2'),
      'never a labelled run',
    );
    assert.equal(
      new Set(cell('full', 'pass').map(p => p.run.split('/')[1][0])).size,
      3,
      'three passes, three tasks',
    );
    assert.equal(
      new Set(cell('no-cli', 'pass').map(p => p.run)).size,
      6,
      'every run before a second from one',
    );
    assert.equal(
      new Set(picks.map(p => `${p.key}|${p.run}`)).size,
      picks.length,
      'nothing twice',
    );
    assert.deepEqual(pickCodeRound(runs, options), picks, 'the same picks');
    const taken = new Set(picks.map(p => `${p.key}|${p.run}`));
    assert.ok(
      pickCodeRound(runs, { ...options, taken }).every(
        p => !taken.has(`${p.key}|${p.run}`),
      ),
    );
    // A cell with fewer than its quota gives what it has
    assert.equal(pickCodeRound(runs, { quota: { 'full fail': 50 } }).length, 6);
  });

  it("four-arm's code quota gives every cell a comparison reads", () => {
    assert.equal(
      Object.values(FOUR_ARM_CODE_QUOTA).reduce((a, b) => a + b, 0),
      100,
    );
    for (const cell of [
      'full pass',
      'no-cli fail',
      'docs-line fail',
      'no-cli-review fail',
    ])
      assert.ok(FOUR_ARM_CODE_QUOTA[cell] >= 15, cell);
  });

  it('a cold round: every setup alike, whoever decided, by a hash', () => {
    const runs = ['full', 'no-cli', 'docs-line'].flatMap(config =>
      ['a', 'b', 'c', 'd'].flatMap(task =>
        [1, 2, 3].map(rep => ({
          id: `${config}/${task}-${rep}`,
          config,
          task,
          judge: {
            statements: [
              {
                key: `${task}/c`,
                id: 'c',
                kind: 'kit',
                verdict: 'pass',
                decidedBy: 'code',
              },
              {
                key: `${task}/j`,
                id: 'j',
                kind: 'kit',
                verdict: rep === 1 ? 'fail' : 'pass',
              },
              { key: `${task}/u`, id: 'u', kind: 'kit', verdict: 'unclear' },
            ],
          },
        })),
      ),
    );
    const options = { labelled: { a: 'full/a-2' }, perConfig: 5 };
    const picks = pickColdRound(runs, options);
    for (const config of ['full', 'no-cli', 'docs-line'])
      assert.equal(picks.filter(p => p.config === config).length, 5, config);
    assert.ok(
      picks.every(p => p.id !== 'u'),
      'only a pass or a fail',
    );
    assert.ok(
      picks.every(p => p.run !== 'full/a-2'),
      'never a labelled run',
    );
    assert.equal(
      new Set(picks.map(p => p.run)).size,
      picks.length,
      'one per run',
    );
    assert.ok(
      new Set(picks.map(p => p.id)).size === 2,
      "code's and the judge's",
    );
    assert.deepEqual(pickColdRound(runs, options), picks, 'the same picks');
    const other = pickColdRound(runs, { ...options, seed: 'four-arm-5-6' });
    const same = other.filter(o =>
      picks.some(p => p.key === o.key && p.run === o.run),
    );
    assert.ok(same.length < picks.length / 2, 'another label, other picks');
    const taken = new Set(picks.map(p => `${p.key}|${p.run}`));
    assert.ok(
      pickCodeRound(runs, { taken, quota: { 'full pass': 99 } }).every(
        p => !taken.has(`${p.key}|${p.run}`),
      ),
      'a later round leaves them',
    );
  });

  it('mixed names: the same file of two labels, two names, neither the label', () => {
    const name = 'bank.kit-1.abc123';
    const [a, b] = ['four-arm', 'four-arm-5-6'].map(l => mixName(l, name));
    assert.notEqual(a, b);
    assert.ok(a.endsWith('.bank.kit-1') && b.endsWith('.bank.kit-1'));
    assert.notEqual(a.slice(0, 6), b.slice(0, 6), 'sorted apart');
    assert.ok(
      ![a, b].some(n => n.includes('four-arm') || n.includes('abc123')),
    );
    assert.equal(mixName('four-arm', name), a);
  });

  it("a round's answers by configuration and the judge's verdict", () => {
    const judged = ['full/t-1', 'no-cli/t-1'].map(id => ({
      id,
      task: 't',
      judge: {
        statements: [
          { key: 't/p', id: 'p', verdict: 'pass' },
          { key: 't/f', id: 'f', verdict: 'fail' },
        ],
      },
    }));
    const round = (name, run, id, pass) => ({
      name,
      task: 't',
      run,
      round: true,
      statements: [{ id, pass }],
    });
    const result = compareSpots(
      [
        round('t.p.1', 'full/t-1', 'p', false),
        round('t.p.2', 'no-cli/t-1', 'p', true),
        round('t.f.3', 'no-cli/t-1', 'f', false),
      ],
      judged,
    );
    assert.equal(result.round.compared, 3);
    assert.equal(result.round.agreed, 2);
    assert.equal(result.random.compared, 0);
    assert.deepEqual(
      Object.fromEntries(
        Object.entries(result.groups).map(([g, t]) => [
          g,
          [t.wrong.length, t.compared],
        ]),
      ),
      { 'full pass': [1, 1], 'no-cli pass': [0, 1], 'no-cli fail': [0, 1] },
    );
    assert.deepEqual(
      pickRechecks(
        result.round.wrong.length
          ? [round('t.p.1', 'full/t-1', 'p', false)]
          : [],
        judged,
      ),
      ['t.p.1'],
    );
  });

  it('a random spot has no doubt and says it is random', () => {
    const spot = spotTemplate({
      name: 't.a.abc123',
      rubric: {
        task: 't',
        urls: [],
        statements: [{ id: 'a', text: 'A.', from: 'diff' }],
      },
      label: 'fx',
      run: 'cli/t-2',
      runDir: '~/x',
      files: [],
      statementId: 'a',
    });
    assert.equal(spot.random, true);
    assert.equal('doubt' in spot.statements[0], false);
    assert.doesNotMatch(spot.how, /doubt/);
  });
});

describe('label evidence', () => {
  const diff = [
    'diff --git a/src/screens/spoils.tsx b/src/screens/spoils.tsx',
    '--- a/src/screens/spoils.tsx',
    '+++ b/src/screens/spoils.tsx',
    '@@ -10,3 +10,6 @@ export const Spoils = () => {',
    '   const items = useItems();',
    '-  return null;',
    "+  useAnyKey(() => go('camp'));",
    '+  window.addEventListener("keydown", close);',
    '+  return <PickerItem><span className="italic text-[0.9em]">Gold</span></PickerItem>;',
    ' };',
  ].join('\n');

  it('numbers the added lines in the new file', () => {
    assert.deepEqual(
      addedLines(diff).map(l => `${l.file}:${l.line}`),
      [
        'src/screens/spoils.tsx:11',
        'src/screens/spoils.tsx:12',
        'src/screens/spoils.tsx:13',
      ],
    );
  });

  it('keeps names, drops values', () => {
    assert.deepEqual(
      termsOf(
        'A `Picker` with `position` (`3 of 4`), `variant="short"`, `Text`\'s `size`',
      ),
      ['Picker', 'position', 'Text', 'size'],
    );
  });

  it('matches a part as a whole word, an event in any case, and what a statement implies', () => {
    const lines = addedLines(diff);
    const ev = Object.fromEntries(
      evidenceFor(
        'Only through `useKeys` or `useAnyKey`, in a `Picker`; no `keydown` listener. No font size, weight or italic of its own.',
        lines,
      ).map(e => [e.term, e.hits.map(h => h.line)]),
    );
    assert.deepEqual(ev, {
      useKeys: [],
      useAnyKey: [11],
      Picker: [],
      keydown: [12],
      'own key listeners': [12],
      'own text styles': [13],
    });
  });
});

describe('the second reading', () => {
  const stampOf = () => 's1';
  const file = (run, statements, judgeStamp = 's1') => ({
    task: 't',
    run,
    judgeStamp,
    statements: statements.map(([id, judge, second]) => ({
      id,
      judge: judge && { verdict: judge, evidence: `j ${id}` },
      second: { verdict: second, evidence: `s ${id}` },
    })),
  });
  const settle = (key, run, pass, name = settleName(key, run)) => ({
    name,
    task: key.split('/')[0],
    run,
    statements: [{ id: key.split('/')[1], pass }],
  });

  it('counts the judge right where both agree, and where the person settles for it', () => {
    const second = [
      file('cli/t-1', [
        ['a', 'pass', 'pass'],
        ['b', 'fail', 'fail'],
        ['c', 'pass', 'fail'],
        ['d', 'fail', 'pass'],
      ]),
    ];
    const settled = [
      settle('t/c', 'cli/t-1', true),
      settle('t/d', 'cli/t-1', true),
    ];
    const result = compareSecond(second, settled, stampOf);
    assert.equal(result.compared, 4);
    assert.equal(result.readingsAgreed, 2);
    assert.equal(result.agreed, 3);
    assert.deepEqual(
      result.disagreements.map(d => d.key),
      ['t/d'],
    );
    assert.equal(result.meetsCriterion, false);
  });

  it('names a settle label without its setup, and finds an answer by what it is about', () => {
    const name = settleName('t/c', 'no-cli/t-1');
    assert.ok(!name.includes('cli'), name);
    assert.notEqual(name, settleName('t/c', 'full/t-1'));
    // Named the old way, with the run: still counted
    const result = compareSecond(
      [file('no-cli/t-1', [['c', 'pass', 'fail']])],
      [settle('t/c', 'no-cli/t-1', false, 't.c.no-cli-t-1')],
      stampOf,
    );
    assert.equal(result.unlabelled.length, 0);
    assert.deepEqual(
      result.disagreements.map(d => d.name),
      ['t.c.no-cli-t-1'],
    );
  });

  it('is unfinished while a disagreement is unsettled or another judge answered', () => {
    const second = [file('cli/t-1', [['a', 'pass', 'fail']])];
    assert.deepEqual(compareSecond(second, [], stampOf).unlabelled, [
      settleName('t/a', 'cli/t-1'),
    ]);
    const stale = compareSecond(
      [file('cli/t-1', [['a', 'pass', 'pass']], 'old')],
      [],
      stampOf,
    );
    assert.equal(stale.compared, 0);
    assert.equal(stale.unjudged.length, 1);
  });

  it('picks one run per task and configuration, the way the hand labels do', () => {
    const runs = ['cli', 'no-cli'].flatMap(config =>
      [1, 2, 3, 4].map(i => ({
        id: `${config}/t-${i}`,
        task: 't',
        config,
        chars: i * 10,
      })),
    );
    assert.deepEqual(pickSecondRuns(runs), ['cli/t-3', 'no-cli/t-3']);
  });

  it('writes a settle label without saying which reading is the judge’s', () => {
    const label = settleTemplate({
      name: 't.a.cli-t-1',
      rubric: {
        task: 't',
        statements: [{ id: 'a', text: 'A.', from: 'diff' }],
      },
      label: 'x',
      run: 'cli/t-1',
      runDir: '~/r',
      files: [],
      statementId: 'a',
      readings: [
        { verdict: 'pass', evidence: 'one' },
        { verdict: 'fail', evidence: 'two' },
      ],
    });
    assert.equal(label.statements[0].pass, null);
    assert.equal(label.statements[0].readings.length, 2);
    assert.ok(!JSON.stringify(label.statements[0].readings).includes('judge'));
  });
});
