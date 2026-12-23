import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it, test } from 'node:test';

import { repoLinks } from './lib/isolation.mjs';
import { LADDER_RULE } from './lib/rule.mjs';
import {
  CONFIGS,
  HAND_STARTERS,
  baselineOf,
  checkInit,
  childEnv,
  claudeArgs,
  claudeMd,
  HOOKS,
  interleave,
  isDone,
  isUsageLimit,
  judgeBaseline,
  NO_CLI_REMOVES,
  NO_VALIDATE_BIN,
  outcome,
  probeLine,
  PLAIN_REVIEWER,
  PLAIN_REVIEWER_FILES,
  PLAIN_REVIEWER_HOOKS,
  REVIEWER,
  REVIEWER_HOOKS,
  settingsJson,
  strippedPaths,
  summariseInit,
} from './run-lib.mjs';

const user = { plugins: ['productivity'], skills: ['brain'], agents: ['mine'] };
const init = (extra = {}) => ({
  apiKeySource: 'none',
  plugins: [],
  pluginEntries: [],
  skills: ['simplify'],
  agents: ['Explore'],
  ...extra,
});

test('childEnv drops the API key, repo paths and npm variables', () => {
  const env = childEnv(
    {
      ANTHROPIC_API_KEY: 'k',
      ANTHROPIC_AUTH_TOKEN: 't',
      npm_config_user_agent: 'pnpm',
      PNPM_SCRIPT_SRC_DIR: '/repo',
      INIT_CWD: '/repo',
      PATH: '/repo/node_modules/.bin:/usr/bin:/repo/packages/x/node_modules/.bin',
      HOME: '/home',
    },
    { repo: '/repo', cwd: '/cache/run' },
  );
  assert.equal(env.ANTHROPIC_API_KEY, undefined);
  assert.equal(env.ANTHROPIC_AUTH_TOKEN, undefined);
  assert.equal(env.npm_config_user_agent, undefined);
  assert.equal(env.INIT_CWD, undefined);
  assert.equal(env.PATH, '/usr/bin');
  assert.equal(env.PWD, '/cache/run');
  assert.equal(env.CLAUDE_CODE_DISABLE_AUTO_MEMORY, '1');
  assert.equal(env.HOME, '/home');
});

test('the command line carries the spec 3.3 flags, the same tools twice', () => {
  const args = claudeArgs({ model: 'm', budget: 4 });
  const at = flag => args[args.indexOf(flag) + 1];
  assert.equal(at('--tools'), at('--allowedTools'));
  assert.equal(at('--setting-sources'), 'project');
  assert.equal(at('--permission-mode'), 'acceptEdits');
  assert.equal(at('--max-budget-usd'), '4');
  assert.ok(args.includes('--strict-mcp-config'));
  assert.ok(args.includes('--include-hook-events'));
  assert.ok(!args.includes('--plugin-dir'));
});

test('docs-line is no-cli with one line naming the docs folder', () => {
  const line =
    "Blip UI's docs and examples: `node_modules/@sebald/blip-ui/docs`";
  assert.equal(
    claudeMd('docs-line'),
    claudeMd('no-cli').replace(/\n$/, `\n\n${line}\n`),
  );
  assert.ok(!claudeMd('docs-line').includes('pnpm exec blip'));
  assert.deepEqual(strippedPaths('docs-line'), strippedPaths('no-cli'));
  assert.ok(!claudeMd('no-cli').includes('blip-ui/docs'));
  assert.ok(!claudeMd('full').includes('blip-ui/docs'));
});

test('CLAUDE.md names the command from cli on, not before', () => {
  assert.ok(!claudeMd('no-cli').includes('pnpm exec blip'));
  assert.ok(claudeMd('cli').includes('pnpm exec blip'));
  assert.ok(claudeMd('cli').includes('pnpm exec blip validate <file>'));
  // Without validate: the CLI, but no line naming validate
  assert.ok(claudeMd('cli-no-validate').includes('pnpm exec blip'));
  assert.ok(!claudeMd('cli-no-validate').includes('validate'));
  assert.equal(
    claudeMd('cli').split('\n').length - claudeMd('no-cli').split('\n').length,
    3,
  );
  // Ladder's setups keep no-cli's CLAUDE.md: what they lose is in the package
  for (const c of [
    'pages',
    'no-rules',
    'rules-only',
    'types-only',
    'hand-starters',
  ])
    assert.equal(claudeMd(c), claudeMd('no-cli'));
  assert.deepEqual(
    Object.entries(CONFIGS)
      .filter(([, c]) => c.built)
      .map(([name]) => name),
    [
      'no-cli',
      'pages',
      'no-rules',
      'rules-only',
      'types-only',
      'hand-starters',
      'no-cli-review',
      'docs-line',
      'cli',
      'cli-no-validate',
      'cli-hook',
      'plan',
      'reviewer',
      'full',
    ],
  );
});

test('init check', () => {
  const ok = { config: 'cli', user };
  assert.deepEqual(checkInit(init(), ok), []);
  assert.match(
    checkInit(init({ apiKeySource: 'ANTHROPIC_API_KEY' }), ok)[0],
    /apiKeySource/,
  );
  assert.match(
    checkInit(init({ skills: ['simplify', 'brain'] }), ok)[0],
    /from ~\/\.claude/,
  );
  assert.match(
    checkInit(init({ skills: ['productivity:start'] }), ok)[0],
    /from ~\/\.claude/,
  );
  // built in, whatever the name: not a baseline list
  assert.deepEqual(
    checkInit(init({ agents: ['other'], skills: ['brand-new'] }), ok),
    [],
  );
});

const entry = (name, origin) => ({ name, origin });
const withPlugins = (...pluginEntries) =>
  init({ plugins: pluginEntries.map(e => e.name), pluginEntries });

test('init check: a plugin is built in by its own entry, not by name', () => {
  const ok = { config: 'cli', user };
  // a sixth built-in plugin is fine whatever its name
  assert.deepEqual(
    checkInit(
      withPlugins(entry('cc-plugin-easel', 'builtin'), entry('x', 'builtin')),
      ok,
    ),
    [],
  );
  // a user plugin with a built-in one's name fails, entry by entry
  const same = checkInit(
    withPlugins(
      entry('productivity', 'builtin'),
      entry('productivity', 'other'),
    ),
    ok,
  );
  assert.equal(same.length, 1);
  assert.match(same[0], /plugin "productivity" comes from ~\/\.claude/);
  // a stray plugin that is not built in fails
  assert.match(
    checkInit(
      withPlugins(entry('a', 'builtin'), entry('stray', 'other')),
      ok,
    )[0],
    /plugin "stray" is neither built in/,
  );
  // an entry that says nothing is not built in, even next to ones that do
  assert.match(
    checkInit(withPlugins(entry('a', 'builtin'), entry('mute', null)), ok)[0],
    /plugin "mute" is neither built in/,
  );
  // the plugin is allowed only where the configuration loads it
  const blip = withPlugins(entry('a', 'builtin'), entry('blip-ui', 'other'));
  assert.deepEqual(checkInit(blip, { config: 'hook', user }), []);
  assert.match(checkInit(blip, ok)[0], /plugin "blip-ui"/);
});

test("init check: blip init's skill exactly from plan on, no plugin's", () => {
  const base = withPlugins(entry('a', 'builtin'));
  const withSkills = (...skills) => ({ ...base, skills: ['init', ...skills] });
  assert.deepEqual(
    checkInit(withSkills('blip-plan'), { config: 'plan', user }),
    [],
  );
  assert.match(
    checkInit(withSkills(), { config: 'plan', user }).join(),
    /skill "blip-plan" did not load/,
  );
  assert.match(
    checkInit(withSkills('blip-plan'), { config: 'cli', user }).join(),
    /cli does not run blip init/,
  );
  assert.match(
    checkInit(withSkills('blip-plan', 'blip-ui:plan'), {
      config: 'plan',
      user,
    }).join(),
    /"blip-ui:plan" comes from the plugin/,
  );
});

test('init check fails closed without origins or a plugin list', () => {
  const ok = { config: 'cli', user };
  // no plugin list in the event
  const none = checkInit(init({ plugins: undefined, pluginEntries: null }), ok);
  assert.equal(none.length, 1);
  assert.match(none[0], /no plugin list/);
  // plugins, none with an origin (old shape: bare names)
  const bare = checkInit(
    withPlugins(entry('cc-plugin-easel', null), entry('b', null)),
    ok,
  );
  assert.match(bare[0], /no plugin carries an origin/);
  assert.ok(bare.length > 1);
  // an empty list is a list: nothing loaded, nothing to judge
  assert.deepEqual(checkInit(withPlugins(), ok), []);
});

test("summariseInit keeps each plugin entry's origin", () => {
  const s = summariseInit({
    apiKeySource: 'none',
    plugins: [
      { name: 'a', path: 'builtin', source: 'a@builtin' },
      { name: 'b', path: '/x/b', source: 'b@market' },
      { name: 'c', source: 'c@builtin' },
      { name: 'd' },
      'e',
    ],
    skills: ['s'],
  });
  assert.deepEqual(s.plugins, ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(
    s.pluginEntries.map(e => e.origin),
    ['builtin', 'other', 'builtin', null, null],
  );
  assert.equal(summariseInit({ apiKeySource: 'none' }).pluginEntries, null);
  // a user plugin named like a built-in one is its own entry
  assert.deepEqual(
    summariseInit({
      plugins: [{ name: 'p', path: '/home/u/p', source: 'p@user' }],
    }).pluginEntries,
    [{ name: 'p', origin: 'other' }],
  );
});

const loaded = (extra = {}) =>
  baselineOf({
    plugins: ['a', 'b'],
    skills: ['s2', 's1'],
    agents: ['x'],
    tools: ['Read'],
    mcpServers: [],
    ...extra,
  });
const label = (baseline = loaded()) => ({ claudeVersion: '2.1.329', baseline });
const judge = (record, now, accept = false) =>
  judgeBaseline(record, now, {
    accept,
    claudeVersion: '2.1.330',
    at: 'T',
    label: 'l',
  });

test('baselineOf sorts and dedupes', () => {
  assert.deepEqual(loaded().skills, ['s1', 's2']);
  assert.deepEqual(baselineOf({}).mcpServers, []);
});

test('baseline: the same set passes, in any order', () => {
  const r = judge(label(), loaded({ skills: ['s1', 's2'] }));
  assert.equal(r.stop, undefined);
  assert.equal(r.accepted, null);
});

test('baseline: a difference stops with added and removed per kind', () => {
  for (const [extra, expect] of [
    [
      { plugins: ['a', 'b', 'cc-plugin-easel'] },
      /plugins: added cc-plugin-easel/,
    ],
    [{ skills: ['s1'] }, /skills: removed s2/],
    [{ agents: ['y'] }, /agents: added y; removed x/],
    [{ tools: ['Read', 'Edit'] }, /tools: added Edit/],
    [{ mcpServers: ['m'] }, /mcpServers: added m/],
  ]) {
    const r = judge(label(), loaded(extra));
    assert.match(r.stop, expect);
    assert.match(r.stop, /--accept-baseline/);
    assert.equal(r.baseline, undefined);
  }
});

test('baseline: --accept-baseline continues and records old, new, version, time', () => {
  const was = loaded();
  const now = loaded({ plugins: ['a', 'b', 'c'] });
  const r = judge(label(was), now, true);
  assert.equal(r.stop, undefined);
  assert.deepEqual(r.baseline, now);
  assert.deepEqual(r.accepted, {
    at: 'T',
    claudeVersion: '2.1.330',
    from: was,
    to: now,
  });
  // nothing changed: the flag records nothing
  assert.equal(judge(label(was), was, true).accepted, null);
});

test('baseline: kinds an old label never recorded are not compared', () => {
  const old = { plugins: ['a', 'b'], skills: ['s1', 's2'], agents: ['x'] };
  assert.equal(judge(label(old), loaded()).stop, undefined);
  assert.equal(judge({ claudeVersion: '2.1.329' }, loaded()).stop, undefined);
});

test('usage-limit recognition', () => {
  assert.ok(
    isUsageLimit({
      type: 'result',
      is_error: true,
      result: "You've hit your limit · resets 3pm",
    }),
  );
  assert.ok(
    isUsageLimit({
      type: 'result',
      is_error: true,
      result: 'Claude AI usage limit reached|1700000000',
    }),
  );
  assert.ok(
    isUsageLimit({
      type: 'rate_limit_event',
      rate_limit_info: { status: 'rejected' },
    }),
  );
  assert.ok(
    !isUsageLimit({
      type: 'rate_limit_event',
      rate_limit_info: { status: 'allowed' },
    }),
  );
  assert.ok(
    !isUsageLimit({
      type: 'result',
      is_error: false,
      result: 'the usage limit is a topic',
    }),
  );
  assert.ok(
    !isUsageLimit({
      type: 'result',
      is_error: true,
      result: 'Execution error',
    }),
  );
});

test('what a rerun skips', () => {
  assert.ok(isDone({ status: 'done' }));
  assert.ok(isDone({ status: 'timeout' }));
  assert.ok(!isDone({ status: 'stopped', stoppedBy: 'usage-limit' }));
  assert.ok(!isDone({ status: 'failed' }, { retryFailed: true }));
  assert.ok(isDone({ status: 'failed' }));
  assert.ok(!isDone(null));
});

test('init check: tools and MCP servers', () => {
  const ok = { config: 'cli', user };
  const tools = [
    'Task',
    'Bash',
    'Edit',
    'Glob',
    'Grep',
    'Read',
    'Skill',
    'Write',
  ];
  assert.deepEqual(checkInit(init({ tools }), ok), []);
  assert.match(
    checkInit(init({ tools: [...tools, 'WebFetch'] }), ok)[0],
    /tools are/,
  );
  assert.match(
    checkInit(init({ tools, mcpServers: ['x'] }), ok)[0],
    /MCP servers/,
  );
});

test('the probe line is the first heading of the memory file', () => {
  assert.equal(probeLine('\n\n# Prefs\n\n- a\n'), '# Prefs');
  assert.equal(probeLine('just text\nmore'), 'just text');
  assert.equal(probeLine('  \n'), null);
});

test('childEnv is an allowlist: only listed names and LC_* pass', () => {
  const given = {
    ANTHROPIC_BASE_URL: 'u',
    CLAUDE_CONFIG_DIR: '/c',
    CLAUDECODE: '1',
    GITHUB_TOKEN: 't',
    AWS_SECRET_ACCESS_KEY: 's',
    NODE_PATH: '/other',
    PATH: '/usr/bin',
    HOME: '/home',
    USER: 'me',
    LC_ALL: 'C',
    HTTPS_PROXY: 'p',
    SOMETHING_ELSE: 'x',
  };
  const env = childEnv(given, { repo: '/repo', cwd: '/x' });
  assert.deepEqual(Object.keys(env).sort(), [
    'CLAUDE_CODE_DISABLE_AUTO_MEMORY',
    'HOME',
    'HTTPS_PROXY',
    'LC_ALL',
    'PATH',
    'PWD',
    'USER',
  ]);
  for (const name of Object.keys(env))
    if (!['CLAUDE_CODE_DISABLE_AUTO_MEMORY', 'PWD'].includes(name))
      assert.equal(env[name], given[name]);
});

// What no-cli removes is what the packed package installs: its one binary and
// the plugin folder it ships
test('no-cli removes the binary and the plugin', () => {
  const pkg = new URL('../../packages/blip-ui/', import.meta.url);
  const manifest = JSON.parse(
    readFileSync(new URL('package.json', pkg), 'utf8'),
  );
  assert.deepEqual(Object.keys(manifest.publishConfig.bin), ['blip']);
  assert.ok(manifest.files.includes('plugin'));
  assert.ok(existsSync(new URL('plugin/skills', pkg)));
  assert.deepEqual(NO_CLI_REMOVES, [
    'node_modules/.bin/blip',
    'node_modules/@sebald/blip-ui/plugin',
    'node_modules/@sebald/blip-ui/dist/cli',
  ]);
});

test('every run gives up the packed package; no-cli the binary and the plugin too', () => {
  assert.deepEqual(strippedPaths('cli'), ['blip-ui.tgz']);
  assert.deepEqual(strippedPaths('plan'), ['blip-ui.tgz']);
  assert.deepEqual(strippedPaths('no-cli'), ['blip-ui.tgz', ...NO_CLI_REMOVES]);
});

test('a run that hits the time limit is a timeout, never done', () => {
  const init = { model: 'm' };
  const result = { type: 'result', is_error: false, subtype: 'success' };
  assert.deepEqual(outcome({ init, result }), {
    status: 'done',
    overBudget: false,
  });
  assert.deepEqual(outcome({ init, result, timedOut: true }), {
    status: 'timeout',
  });
  assert.deepEqual(outcome({ init, timedOut: true }), { status: 'timeout' });
  assert.deepEqual(outcome({ init, limited: true, timedOut: true }), {
    status: 'stopped',
    stoppedBy: 'usage-limit',
  });
  assert.deepEqual(outcome({ init }), { failure: 'no result event' });
  assert.deepEqual(outcome({ result }), { failure: 'no init event' });
  assert.match(
    outcome({ init, initProblems: ['unexpected plugin'] }).failure,
    /^init check: unexpected plugin/,
  );
  assert.deepEqual(
    outcome({
      init,
      result: { ...result, is_error: true, subtype: 'error_max_budget_usd' },
    }),
    { status: 'done', overBudget: true },
  );
});

test('finds a link or a path into the repo in a run folder', () => {
  // The repo as run.mjs has it: its real path (macOS's tmpdir is a link)
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'blip-links-')));
  try {
    const repo = join(root, 'repo');
    const run = join(root, 'run');
    mkdirSync(join(repo, 'packages', 'blip-ui'), { recursive: true });
    mkdirSync(join(run, 'node_modules', '@sebald'), { recursive: true });
    writeFileSync(join(run, 'package.json'), '{}');
    writeFileSync(join(run, 'pnpm-lock.yaml'), '');
    assert.deepEqual(repoLinks(run, repo), []);
    symlinkSync(
      join(repo, 'packages', 'blip-ui'),
      join(run, 'node_modules', '@sebald', 'blip-ui'),
    );
    writeFileSync(join(run, 'pnpm-lock.yaml'), `link:${repo}/packages/blip-ui`);
    assert.deepEqual(repoLinks(run, repo), [
      join(run, 'node_modules', '@sebald', 'blip-ui'),
      join(run, 'pnpm-lock.yaml'),
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("interleave puts each task's runs of every configuration side by side, the first turning", () => {
  const order = interleave(['a', 'b'], 2, ['no-cli', 'cli']).map(
    r => `${r.config}/${r.task}-${r.rep}`,
  );
  assert.deepEqual(order, [
    'no-cli/a-1',
    'cli/a-1',
    'cli/b-1',
    'no-cli/b-1',
    'cli/a-2',
    'no-cli/a-2',
    'no-cli/b-2',
    'cli/b-2',
  ]);
  // Every configuration goes first equally often
  const first = interleave(['a', 'b', 'c', 'd'], 5, ['no-cli', 'cli']).filter(
    (_, i) => i % 2 === 0,
  );
  assert.equal(first.filter(r => r.config === 'cli').length, 10);
});

describe('the blip of cli-no-validate', () => {
  const dir = mkdtempSync(join(tmpdir(), 'blip-no-validate-'));
  const bin = join(dir, 'node_modules', '.bin', 'blip');
  const cli = join(dir, 'node_modules', '@sebald', 'blip-ui', 'dist', 'cli');
  mkdirSync(dirname(bin), { recursive: true });
  mkdirSync(cli, { recursive: true });
  // A stand-in CLI that prints what it was given
  writeFileSync(
    join(cli, 'bin.js'),
    'console.log(process.argv.slice(2).join(" "))\n',
  );
  writeFileSync(bin, NO_VALIDATE_BIN, { mode: 0o755 });
  const call = (...args) => spawnSync(bin, args, { encoding: 'utf8' });

  it('answers that validate is not there, as the first command word', () => {
    for (const args of [
      ['validate', 'a.tsx'],
      ['--json', 'validate'],
      ['validate', '--help'],
    ]) {
      const r = call(...args);
      assert.equal(r.status, 2, args.join(' '));
      assert.match(r.stderr, /not available/);
    }
  });

  it('passes every other call to the CLI', () => {
    for (const args of [
      ['search', 'validate'],
      ['docs', 'picker'],
      ['--help'],
      ['search', '--', 'validate'],
    ]) {
      const r = call(...args);
      assert.equal(r.status, 0, args.join(' '));
      assert.equal(r.stdout.trim(), args.join(' '));
    }
  });
});

test('settings: the hooks only for cli-hook and reviewer', () => {
  const plain = JSON.parse(settingsJson({ home: '/h' }));
  assert.equal(plain.hooks, undefined);
  const hooked = JSON.parse(settingsJson({ home: '/h', hook: true }));
  assert.deepEqual(hooked.hooks, {
    UserPromptSubmit: [HOOKS.UserPromptSubmit],
    PostToolUse: [HOOKS.PostToolUse],
    Stop: [HOOKS.Stop],
  });
  assert.equal(CONFIGS['cli-hook'].hook, true);
  assert.ok(
    !Object.entries(CONFIGS).some(
      ([n, c]) => c.hook && !['cli-hook', 'reviewer', 'full'].includes(n),
    ),
  );
  const of = options =>
    JSON.parse(settingsJson({ home: '/h', hook: true, ...options })).hooks;
  assert.deepEqual(of({ reviewer: true }), {
    UserPromptSubmit: [REVIEWER_HOOKS.UserPromptSubmit],
    PostToolUse: [HOOKS.PostToolUse],
    Stop: [REVIEWER_HOOKS.Stop],
  });
  // A replay is the review: nothing holds it for another
  assert.deepEqual(of({ reviewer: true, replay: true }), {
    PostToolUse: [HOOKS.PostToolUse],
  });
});

describe('the plain reviewer', () => {
  it('knows nothing of Blip’s own tools, and has no check after an edit', () => {
    const source = file =>
      readFileSync(join(import.meta.dirname, 'plain-review', file), 'utf8');
    const agent = source('agent.md');
    assert.match(agent, new RegExp(`^name: ${PLAIN_REVIEWER}$`, 'm'));
    assert.doesNotMatch(
      agent,
      /blip (?:review|validate|docs|rules)|\.blip|rule/,
    );
    // The same agent otherwise: its tools, its model, in the foreground
    const front = text =>
      text.split('---')[1].replace(/^(?:name|description): .*\n/gm, '');
    const blips = readFileSync(
      join(
        import.meta.dirname,
        '../../packages/blip-ui/plugin/agents/reviewer.md',
      ),
      'utf8',
    );
    assert.equal(front(agent), front(blips));
    const { cli, hook, reviewer } = CONFIGS['no-cli-review'];
    assert.deepEqual([cli, hook, reviewer], [false, undefined, undefined]);
    assert.equal(claudeMd('no-cli-review'), claudeMd('no-cli'));
    assert.deepEqual(strippedPaths('no-cli-review'), strippedPaths('no-cli'));
    const { hooks } = JSON.parse(
      settingsJson({ home: '/h', plainReview: true }),
    );
    assert.deepEqual(hooks, {
      UserPromptSubmit: [PLAIN_REVIEWER_HOOKS.UserPromptSubmit],
      Stop: [PLAIN_REVIEWER_HOOKS.Stop],
    });
  });

  it('loads in its setup and nowhere else', () => {
    const loaded = init({ agents: [...init().agents, PLAIN_REVIEWER] });
    assert.deepEqual(checkInit(loaded, { config: 'no-cli-review', user }), []);
    assert.match(
      checkInit(init(), { config: 'no-cli-review', user })[0],
      /did not load/,
    );
    assert.match(
      checkInit(loaded, { config: 'no-cli', user })[0],
      /no such reviewer/,
    );
  });

  it('holds a turn that changed the UI once, in `blip review --hook`’s words', () => {
    const dir = mkdtempSync(join(tmpdir(), 'plain-review-'));
    const git = (...args) =>
      spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
        cwd: dir,
        encoding: 'utf8',
      });
    const hold = input =>
      spawnSync(
        'node',
        [join(import.meta.dirname, 'plain-review', 'hold.mjs')],
        {
          cwd: dir,
          encoding: 'utf8',
          input: JSON.stringify(input),
          env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
        },
      );
    mkdirSync(join(dir, 'src'));
    writeFileSync(join(dir, 'src/a.tsx'), 'a');
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'a');
    hold({ hook_event_name: 'UserPromptSubmit', prompt: 'A shop, please' });
    const stop = { hook_event_name: 'Stop', stop_hook_active: false };
    writeFileSync(join(dir, 'src/data.ts'), 'x');
    assert.equal(hold(stop).status, 0);

    writeFileSync(join(dir, 'src/a.tsx'), 'b');
    writeFileSync(join(dir, 'src/b.tsx'), 'b');
    const held = hold(stop);
    assert.equal(held.status, 2);
    assert.match(held.stderr, /\(src\/a\.tsx, src\/b\.tsx\)/);
    assert.match(
      held.stderr,
      /git diff [0-9a-f]{40} -- src, and the new files src\/b\.tsx/,
    );
    assert.equal(
      readFileSync(join(dir, '.claude/review/request.md'), 'utf8'),
      'A shop, please\n',
    );
    assert.equal(hold({ ...stop, stop_hook_active: true }).status, 0);

    const blips = readFileSync(
      join(
        import.meta.dirname,
        '../../packages/blip-ui/cli/commands/review.ts',
      ),
      'utf8',
    );
    for (const words of [
      'Before you finish, have it reviewed: start the agent',
      ', not in the background, with this prompt:',
      held.stderr.trim().split('\n\n').at(-1),
    ]) {
      assert.ok(blips.includes(words), words);
      assert.ok(held.stderr.includes(words), words);
    }
    rmSync(dir, { recursive: true, force: true });
  });
});

test('the reviewer: its agent loads there and nowhere else', () => {
  const loaded = init({ agents: [...init().agents, REVIEWER] });
  assert.deepEqual(CONFIGS.full, CONFIGS.reviewer);
  assert.deepEqual(checkInit(loaded, { config: 'reviewer', user }), []);
  assert.match(
    checkInit(init(), { config: 'reviewer', user })[0],
    /did not load/,
  );
  assert.match(
    checkInit(loaded, { config: 'cli', user })[0],
    /cli has no such reviewer/,
  );
  // As a session of its own it has fewer tools, never another one
  const own = tools => ({ ...loaded, tools });
  const replay = { config: 'reviewer', user, agent: REVIEWER };
  assert.deepEqual(checkInit(own(['Bash', 'Read']), replay), []);
  assert.match(checkInit(own(['Bash', 'WebFetch']), replay)[0], /tools are/);
  const args = claudeArgs({ model: 'm', budget: 1, agent: REVIEWER });
  assert.equal(args[args.indexOf('--agent') + 1], REVIEWER);
  assert.ok(!claudeArgs({ model: 'm', budget: 1 }).includes('--agent'));
});

test("ladder's configurations and only they reshape the docs", () => {
  const withDocs = Object.keys(CONFIGS).filter(c => CONFIGS[c].docs);
  assert.deepEqual(withDocs, [LADDER_RULE.baseline, ...LADDER_RULE.pairs]);
  for (const c of withDocs) assert.equal(CONFIGS[c].cli, false);
});

test("the ladder rule pins every setup's docs", () => {
  assert.deepEqual(
    Object.keys(LADDER_RULE.docs).sort(),
    [LADDER_RULE.baseline, ...LADDER_RULE.pairs].sort(),
  );
  // Same docs, other starters
  assert.equal(LADDER_RULE.docs['hand-starters'], LADDER_RULE.docs.pages);
});

test('the hand-built starters are the ones the ladder rule froze', () => {
  for (const file of HAND_STARTERS)
    assert.equal(
      createHash('sha256')
        .update(readFileSync(join(import.meta.dirname, 'starters-hand', file)))
        .digest('hex'),
      LADDER_RULE.starters[file],
    );
});
