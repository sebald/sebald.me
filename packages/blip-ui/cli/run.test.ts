import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { run } from './run.ts';

/** A docs folder of two pages and a working directory, in a temp folder */
const setup = (
  more: readonly (readonly [string, string, string, string?])[] = [],
) => {
  const root = mkdtempSync(join(tmpdir(), 'blip-cli-'));
  const docsDir = join(root, 'docs');
  mkdirSync(join(docsDir, 'pages'), { recursive: true });
  const pages = [
    ['confirm', 'Confirm', 'Asks before something is erased.'],
    ['dialog', 'Dialog', 'A window over the stage.'],
    ...more,
  ] as const;
  for (const [id, title, summary] of pages) {
    writeFileSync(
      join(docsDir, 'pages', `${id}.md`),
      `# ${title}\n\n${summary}\n`,
    );
  }
  writeFileSync(
    join(docsDir, 'pages', 'button.md'),
    '# Button\n\nAn action.\n\n## Props\n\n| Prop |\n\n## Usage\n\n- Do\n',
  );
  writeFileSync(
    join(docsDir, 'manifest.json'),
    JSON.stringify({
      version: '0.0.0',
      pages: [...pages, ['button', 'Button', 'An action.'] as const].map(
        ([id, title, summary, kind = 'component']) => ({
          id,
          kind,
          title,
          summary,
          file: `pages/${id}.md`,
          exports: [title],
          rules: [],
          examples: [],
        }),
      ),
      exports: {
        Confirm: { page: 'confirm', kind: 'component' },
        Dialog: { page: 'dialog', kind: 'component' },
        Button: { page: 'button', kind: 'component' },
      },
      examples: [],
    }),
  );
  const cwd = join(root, 'project');
  mkdirSync(cwd);
  return { docsDir, cwd };
};

const call = async (
  argv: string[],
  env: Record<string, string> = {},
  more: readonly (readonly [string, string, string, string?])[] = [],
) => {
  const { docsDir, cwd } = setup(more);
  const out: string[] = [];
  const err: string[] = [];
  const code = await run(argv, {
    docsDir,
    cwd,
    env,
    out: text => out.push(text),
    err: text => err.push(text),
  });
  return { code, out: out.join('\n'), err: err.join('\n'), cwd };
};

const events = (cwd: string) =>
  readFileSync(join(cwd, '.blip', 'events.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .map(line => JSON.parse(line) as Record<string, unknown>);

describe('run', () => {
  it('lists the commands and the pages with no arguments', async () => {
    const { code, out } = await call([]);
    assert.equal(code, 0);
    assert.match(out, /blip search/);
    assert.match(out, /confirm {2}Asks before something is erased\./);
  });

  it('points to the menus and forms guide first, where it ships', async () => {
    assert.doesNotMatch((await call([])).out, /Start with/);
    const { out } = await call([], {}, [
      ['menus-and-forms', 'Menus and forms', 'How screens take input.'],
    ]);
    assert.match(
      out.split('\n')[2]!,
      /^Building a screen\? Start with blip docs menus-and-forms$/,
    );
  });

  it('lists the patterns before the components', async () => {
    const { out } = await call([], {}, [
      ['pick-then-edit', 'Pick then edit', 'Rename a hero.', 'pattern'],
    ]);
    assert.ok(out.indexOf('Patterns (1)') > 0);
    assert.ok(out.indexOf('Patterns (1)') < out.indexOf('Components ('));
  });

  it('prints a page by id or by export name', async () => {
    assert.equal(
      (await call(['docs', 'dialog'])).out,
      '# Dialog\n\nA window over the stage.',
    );
    assert.equal(
      (await call(['docs', 'Dialog'])).out,
      (await call(['docs', 'dialog'])).out,
    );
  });

  it('prints one section of a page with --section, by export name too', async () => {
    assert.equal(
      (await call(['docs', 'button', '--section', 'props'])).out,
      '## Props\n\n| Prop |',
    );
    assert.equal(
      (await call(['docs', 'Button', '--section=usage'])).out,
      '## Usage\n\n- Do',
    );
    const json = JSON.parse(
      (await call(['docs', 'button', '--section', 'props', '--json'])).out,
    ) as { section: string; markdown: string };
    assert.equal(json.section, 'props');
    assert.match(json.markdown, /^## Props/);
  });

  it('exits 2 for a section the page lacks and lists the ones it has', async () => {
    const { code, err } = await call([
      'docs',
      'button',
      '--section',
      'anatomy',
    ]);
    assert.equal(code, 2);
    assert.match(err, /no "anatomy" section.*Props, Usage/);
    assert.equal((await call(['docs', 'button', '--section'])).code, 2);
  });

  it('exits 2 for an unknown page and names the closest', async () => {
    const { code, err } = await call(['docs', 'dialgo']);
    assert.equal(code, 2);
    assert.match(err, /closest page is dialog/);
  });

  it('puts the best match first, and says so when there is none, exiting 0', async () => {
    const found = await call(['search', 'confirm', 'before', 'deleting']);
    assert.equal(found.code, 0);
    assert.match(found.out.split('\n')[0]!, /^confirm /);
    const none = await call(['search', 'zzzz']);
    assert.equal(none.code, 0);
    assert.match(none.out, /Nothing matches "zzzz"/);
  });

  it('answers in JSON with --json', async () => {
    const hits = JSON.parse(
      (await call(['search', 'dialog', '--json'])).out,
    ) as {
      hits: { id: string }[];
    };
    assert.equal(hits.hits[0]!.id, 'dialog');
  });

  it('exits 2 for a usage error', async () => {
    assert.equal((await call(['nope'])).code, 2);
    assert.equal((await call(['search'])).code, 2);
    assert.equal((await call(['search', 'x', '--limit', 'many'])).code, 2);
    assert.equal((await call(['docs', 'a', 'b'])).code, 2);
  });

  it('rejects an unknown flag or command, pointing to --help', async () => {
    for (const argv of [
      ['search', 'x', '--nope'],
      ['nope'],
      ['docs', '--section'],
    ]) {
      const { code, err } = await call(argv);
      assert.equal(code, 2, argv.join(' '));
      assert.match(err, /blip --help lists the commands\./);
    }
  });

  it('takes --json before the command too', async () => {
    const { code, out } = await call(['--json', 'search', 'dialog']);
    assert.equal(code, 0);
    assert.ok(Array.isArray((JSON.parse(out) as { hits: unknown[] }).hits));
  });

  it('takes a word that starts with a dash after --', async () => {
    assert.equal((await call(['search', '-webkit'])).code, 2);
    const { code, out } = await call(['--json', 'search', '--', '-webkit']);
    assert.equal(code, 0);
    assert.equal((JSON.parse(out) as { query: string }).query, '-webkit');
  });

  it('exits 3 when a command throws, apart from findings and usage', async () => {
    const { docsDir, cwd } = setup();
    const err: string[] = [];
    const code = await run(['docs', 'dialog'], {
      docsDir,
      cwd,
      env: { BLIP_EVENTS: 'off' },
      out: () => {
        throw new Error('the pipe closed');
      },
      err: text => err.push(text),
    });
    assert.equal(code, 3);
    assert.match(err.join('\n'), /the pipe closed/);
  });

  it("prints a command's help for <command> --help, the index for blip and --json", async () => {
    assert.match(
      (await call(['search', '--help'])).out,
      /^blip search <words…>/,
    );
    assert.match((await call(['--help'])).out, /^Exit codes$/m);
    const index = JSON.parse((await call(['--json'])).out) as {
      commands: unknown[];
    };
    assert.ok(index.commands.length > 0);
  });

  it('appends a lookup event per call', async () => {
    const { cwd } = await call(['search', 'confirm']);
    const [event] = events(cwd);
    assert.equal(event!.event, 'lookup');
    assert.equal(event!.command, 'search');
    assert.deepEqual(event!.arguments, ['confirm']);
  });

  it('writes nothing, not even the folder, with BLIP_EVENTS=off', async () => {
    for (const argv of [
      [],
      ['search', 'confirm'],
      ['docs', 'dialog'],
      ['docs', 'nope'],
    ]) {
      const { cwd } = await call(argv, { BLIP_EVENTS: 'off' });
      assert.equal(existsSync(join(cwd, '.blip')), false, argv.join(' '));
    }
  });
});
