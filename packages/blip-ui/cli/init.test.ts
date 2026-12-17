import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  HOOKS as EVAL_HOOKS,
  PLAN_SKILL as EVAL_PLAN_SKILL,
  REVIEWER_HOOKS as EVAL_REVIEWER_HOOKS,
  claudeMd,
} from '../../../evals/blip/run-lib.mjs';
import {
  CLAUDE_MD_LINES,
  HOOKS,
  PLAN_SKILL,
  REVIEWER_HOOKS,
  projectReviewer,
  projectSkill,
  withHook,
} from './commands/init.ts';
import { usageOf } from './help.ts';
import { run } from './run.ts';
import { SPECS } from './spec.ts';

const PLUGIN = join(import.meta.dirname, '..', 'plugin');
const skill = readFileSync(join(PLUGIN, 'skills/plan/SKILL.md'), 'utf8');

const reviewer = readFileSync(join(PLUGIN, 'agents/reviewer.md'), 'utf8');

/** A package of no pages, with the plugin beside its docs: `init` reads no page */
const docsDir = (() => {
  const root = mkdtempSync(join(tmpdir(), 'blip-init-pkg-'));
  symlinkSync(PLUGIN, join(root, 'plugin'));
  const dir = join(root, 'docs');
  mkdirSync(join(dir, 'pages'), { recursive: true });
  writeFileSync(
    join(dir, 'manifest.json'),
    JSON.stringify({ version: '0.0.0', pages: [], exports: {}, examples: [] }),
  );
  return dir;
})();

const init = async (
  cwd: string,
  json = false,
  docs = docsDir,
  extra: string[] = [],
) => {
  const out: string[] = [];
  const code = await run(['init', ...(json ? ['--json'] : []), ...extra], {
    docsDir: docs,
    cwd,
    env: { BLIP_EVENTS: 'off' },
    out: text => out.push(text),
    err: text => out.push(text),
  });
  return { code, out: out.join('\n') };
};

/** Every file under `dir` with its text */
const snapshot = (dir: string) =>
  Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => {
        const path = join(entry.parentPath, entry.name);
        return [path.slice(dir.length), readFileSync(path, 'utf8')];
      }),
  );

describe('blip init', () => {
  it('sets an empty project up, and changes nothing the second time', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    const first = await init(cwd, true);
    assert.equal(first.code, 0);
    assert.deepEqual(JSON.parse(first.out).written, [
      '.claude/skills/blip-plan/SKILL.md',
      'CLAUDE.md',
      'blip.config.json',
      '.gitignore',
    ]);
    const after = snapshot(cwd);
    const second = await init(cwd);
    assert.equal(second.code, 0);
    assert.match(second.out, /nothing changed/);
    assert.deepEqual(snapshot(cwd), after);
    assert.equal(after['/.gitignore'], '.blip/\n');
    assert.equal(after['/CLAUDE.md'], `${CLAUDE_MD_LINES.join('\n')}\n`);
  });

  it("keeps what the project has, adding only what's missing", async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    const claude = `# Ford\n\nA game.\n\n${CLAUDE_MD_LINES[0]}\n`;
    const config =
      '{ "rules": { "off": ["T-BUTTON-1"] }, "reviewer": false }\n';
    writeFileSync(join(cwd, 'CLAUDE.md'), claude);
    writeFileSync(join(cwd, 'blip.config.json'), config);
    writeFileSync(join(cwd, '.gitignore'), 'node_modules\n/.blip\n');
    mkdirSync(join(cwd, '.claude'));
    writeFileSync(join(cwd, '.claude/settings.json'), '{ "x": 1 }\n');
    await init(cwd);
    const files = snapshot(cwd);
    assert.equal(files['/CLAUDE.md'], `${claude}\n${CLAUDE_MD_LINES[1]}\n`);
    assert.equal(files['/blip.config.json'], config);
    assert.equal(files['/.gitignore'], 'node_modules\n/.blip\n');
    assert.equal(files['/.claude/settings.json'], '{ "x": 1 }\n');
  });

  it("copies the plugin's skill as blip-plan, and brings an old copy up to date", async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    const path = join(cwd, '.claude/skills/blip-plan/SKILL.md');
    await init(cwd);
    const copy = readFileSync(path, 'utf8');
    assert.equal(copy, projectSkill(skill));
    assert.match(copy, /^name: blip-plan$/m);
    assert.notEqual(copy, skill);
    writeFileSync(path, 'an old skill\n');
    assert.deepEqual(JSON.parse((await init(cwd, true)).out).written, [
      '.claude/skills/blip-plan/SKILL.md',
    ]);
    assert.equal(readFileSync(path, 'utf8'), copy);
  });

  it('keeps CRLF line endings, and a file without a last newline', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    writeFileSync(join(cwd, 'CLAUDE.md'), '# Ford\r\n');
    writeFileSync(join(cwd, '.gitignore'), 'node_modules');
    await init(cwd);
    const files = snapshot(cwd);
    assert.equal(
      files['/CLAUDE.md'],
      `# Ford\r\n\r\n${CLAUDE_MD_LINES.join('\r\n')}\r\n`,
    );
    assert.equal(files['/.gitignore'], 'node_modules\n\n.blip/\n');
    assert.equal((await init(cwd, true)).out.includes('"written":[]'), true);
  });

  it('renames a CRLF skill too', () => {
    assert.match(
      projectSkill('---\r\nname: plan\r\n---\r\n'),
      /^name: blip-plan\r$/m,
    );
  });

  it('exits 2 without the plugin, writing nothing', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    const docs = join(mkdtempSync(join(tmpdir(), 'blip-init-pkg-')), 'docs');
    mkdirSync(docs);
    writeFileSync(
      join(docs, 'manifest.json'),
      JSON.stringify({
        version: '0.0.0',
        pages: [],
        exports: {},
        examples: [],
      }),
    );
    const { code, out } = await init(cwd, false, docs);
    assert.equal(code, 2);
    assert.match(out, /plan skill is missing/);
    assert.deepEqual(readdirSync(cwd), []);
  });

  it("writes the lines the eval's runs have in CLAUDE.md", () => {
    for (const line of CLAUDE_MD_LINES)
      assert.ok(claudeMd('cli').includes(line), line);
  });

  it('names the skill as the eval looks for it', () => {
    assert.equal(PLAN_SKILL, EVAL_PLAN_SKILL);
  });
  it('adds the hook only with --hook, beside the hooks a project has', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    await init(cwd);
    assert.equal(snapshot(cwd)['/.claude/settings.json'], undefined);
    const own = {
      model: 'x',
      hooks: {
        PostToolUse: [
          { matcher: 'Edit', hooks: [{ type: 'command', command: 'fmt' }] },
        ],
        Stop: [{ hooks: [{ type: 'command', command: 'bye' }] }],
      },
    };
    mkdirSync(join(cwd, '.claude'), { recursive: true });
    writeFileSync(join(cwd, '.claude/settings.json'), JSON.stringify(own));
    const first = await init(cwd, true, docsDir, ['--hook']);
    assert.equal(first.code, 0);
    assert.deepEqual(JSON.parse(first.out).written, ['.claude/settings.json']);
    const settings = JSON.parse(
      readFileSync(join(cwd, '.claude/settings.json'), 'utf8'),
    );
    assert.equal(settings.model, 'x');
    assert.deepEqual(settings.hooks.Stop, [...own.hooks.Stop, HOOKS.Stop]);
    assert.deepEqual(settings.hooks.PostToolUse, [
      ...own.hooks.PostToolUse,
      HOOKS.PostToolUse,
    ]);
    const second = await init(cwd, true, docsDir, ['--hook']);
    assert.deepEqual(JSON.parse(second.out).written, []);
  });

  it('writes nothing when the settings are not a JSON object', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    mkdirSync(join(cwd, '.claude'));
    writeFileSync(join(cwd, '.claude/settings.json'), '[1]');
    const { code, out } = await init(cwd, false, docsDir, ['--hook']);
    assert.equal(code, 2);
    assert.match(out, /settings\.json: not a JSON object/);
    assert.deepEqual(Object.keys(snapshot(cwd)), ['/.claude/settings.json']);
    assert.throws(() => withHook('{'));
  });

  it('adds a hook an event lacks, keeping the one it has', () => {
    const one = JSON.parse(
      withHook(JSON.stringify({ hooks: { Stop: [HOOKS.Stop] } }))!,
    );
    assert.deepEqual(one.hooks, {
      Stop: [HOOKS.Stop],
      UserPromptSubmit: [HOOKS.UserPromptSubmit],
      PostToolUse: [HOOKS.PostToolUse],
    });
    assert.equal(withHook(JSON.stringify(one)), null);
  });

  it('adds the hooks the eval runs', () => {
    assert.deepEqual(HOOKS, EVAL_HOOKS);
    assert.deepEqual(REVIEWER_HOOKS, EVAL_REVIEWER_HOOKS);
  });

  it('--reviewer adds the agent and takes over from --hook, keeping the project’s own', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'blip-init-'));
    const own = { hooks: [{ type: 'command', command: 'bye' }] };
    mkdirSync(join(cwd, '.claude'));
    writeFileSync(
      join(cwd, '.claude/settings.json'),
      JSON.stringify({ hooks: { Stop: [own] } }),
    );
    const settings = () =>
      JSON.parse(readFileSync(join(cwd, '.claude/settings.json'), 'utf8'));
    await init(cwd, true, docsDir, ['--hook']);
    await init(cwd, true, docsDir, ['--reviewer']);
    const want = {
      Stop: [own, REVIEWER_HOOKS.Stop],
      UserPromptSubmit: [REVIEWER_HOOKS.UserPromptSubmit],
      PostToolUse: [HOOKS.PostToolUse],
    };
    assert.deepEqual(settings().hooks, want);
    const agent = readFileSync(
      join(cwd, '.claude/agents/blip-reviewer.md'),
      'utf8',
    );
    assert.equal(agent, projectReviewer(reviewer));
    assert.match(agent, /^---\nname: blip-reviewer\n/);
    // Neither again nor `--hook` changes it
    for (const flag of ['--reviewer', '--hook']) {
      const again = await init(cwd, true, docsDir, [flag]);
      assert.deepEqual(JSON.parse(again.out).written, [], flag);
    }
    assert.deepEqual(settings().hooks, want);
  });
});

describe('the reviewer', () => {
  it('names no rule and no task: it is not written for one', () => {
    assert.doesNotMatch(reviewer, /\b[CPATFX]-[A-Z]+(?:-[A-Z]+)*-\d+\b/);
  });

  it('runs in the foreground, so the turn waits for it', () => {
    assert.match(reviewer, /^background: false$/m);
  });
});

describe('the plan skill', () => {
  it('lists every lookup command as its help prints it', () => {
    for (const spec of SPECS.filter(s => s.name !== 'init' && !s.hidden))
      assert.ok(skill.includes(usageOf(spec)), usageOf(spec));
  });

  it('names commands and no rule', () => {
    assert.doesNotMatch(skill, /\b[CPATFX]-[A-Z]+(?:-[A-Z]+)*-\d+\b/);
  });

  it('is the only skill in the plugin, which carries no marketplace', () => {
    assert.deepEqual(readdirSync(join(PLUGIN, 'skills')), ['plan']);
    assert.deepEqual(readdirSync(join(PLUGIN, '.claude-plugin')), [
      'plugin.json',
    ]);
  });
});
