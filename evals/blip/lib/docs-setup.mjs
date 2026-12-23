import { createHash } from 'node:crypto';
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, relative } from 'node:path';

import {
  KINDS,
  ruleInline,
  whenNotItem,
} from '../../../packages/blip-ui/cli/rules.ts';

/**
 * What a setup without the CLI keeps of the package's docs (ladder):
 * `pages` the docs pages and examples with the rules in them, `no-rules` the
 * same with every rule taken out, `rules-only` `rules.json` alone, `none`
 * nothing but the types in `dist`
 */
export const DOCS = ['pages', 'no-rules', 'rules-only', 'none'];

const RULE_ID = /\b[A-Z]-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d+\b/;

/**
 * The pages name each other and the examples by the CLI (`blip docs picker`);
 * without it the agent is pointed at the file instead, so the pages don't send
 * it looking for a command it doesn't have
 */
export const cliRefsToPaths = markdown =>
  markdown
    .replace(/`blip docs ([a-z0-9-]+)`/g, '`docs/pages/$1.md`')
    .replace(
      /`blip examples ([a-z0-9-]+\/[a-z0-9-]+)`/g,
      '`docs/examples/$1.tsx`',
    )
    .replace(
      'that `blip validate` will run once it ships; until then a review checks',
      'that a check may run one day; until then a review checks',
    );

// Places where the prose leans on a rule that is no longer there
// (coverage check, 2026-12-23): each must apply exactly once
const DANGLING = [
  ['bitmap-text', ', which the rules above guard against.', '.'],
  ['empty', 'Back no longer a row (`C-PICKER-4`);', 'Back no longer a row;'],
  ['menu-screen', 'Its window is a menu: Settings', 'Settings'],
  [
    'menus-and-forms',
    'Two of these rules name a check (`no-own-arrow-keys`, `tab-untouched`)\nthat `blip validate` will run once it ships; until then a review checks\nthem, as it does the rules marked review.',
    '',
  ],
  ['menu-screen', "The list's name (`Roles`): ", "The list's name (`Roles`)  "],
  [
    'duel',
    'The exchange is a readout, no input:',
    'The exchange is a readout, no input.',
  ],
];

const LABEL = new RegExp(
  `^\\*\\*(?:${[...KINDS.map(([, label]) => label), 'When not'].join('|')})\\*\\*$`,
);

const levelOf = line => {
  const heading = /^(#{1,6})\s/.exec(line);
  if (heading) return heading[1].length;
  return LABEL.test(line) ? 7 : 0;
};

// A heading or a rule group's label with nothing under it before the next
// one of its rank or higher goes, until none is left
const dropEmpty = lines => {
  let out = lines;
  for (;;) {
    const keep = out.filter((line, i) => {
      const level = levelOf(line);
      if (!level) return true;
      const next = out.slice(i + 1).find(l => l.trim() !== '');
      if (next === undefined) return false;
      const nextLevel = levelOf(next);
      return !(nextLevel && nextLevel <= level);
    });
    if (keep.length === out.length) return out;
    out = keep;
  }
};

// A rule inside a sentence takes the space after it along
const withoutRules = (text, rulesFile) => {
  let out = text;
  for (const rule of rulesFile.rules) {
    const inline = ruleInline(rule);
    out = out.split(`${inline} `).join('').split(inline).join('');
  }
  return out;
};

/**
 * A page with every rule taken out: the rule lists and the inline rules
 * (`ruleInline`, as the pack step wrote them), the "When not" lists, the
 * headings left empty, and the prose that pointed at a rule
 */
export const stripRules = (page, markdown, rulesFile) => {
  let text = markdown;
  text = withoutRules(text, rulesFile);
  for (const entry of rulesFile.whenNot[page] ?? [])
    text = text.split(whenNotItem(entry)).join('');
  // Its list is gone whole, so the label would head whatever follows it
  if (rulesFile.whenNot[page]?.length)
    text = text.replace(/^\*\*When not\*\*\n/gm, '');
  for (const [on, from, to] of DANGLING) {
    if (on !== page) continue;
    if (text.split(from).length !== 2)
      throw new Error(`${page}: "${from}" is not there exactly once`);
    text = text.replace(from, to);
  }
  const lines = text
    .split('\n')
    .map(line => line.replace(/[ \t]+$/, ''))
    .filter(line => !/^\s*-\s*$/.test(line));
  return (
    dropEmpty(lines)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  );
};

/** What a page still holds of the rules: ids, or a rule's text */
export const ruleLeftovers = (markdown, rulesFile) => {
  const found = [];
  const id = RULE_ID.exec(markdown);
  if (id) found.push(id[0]);
  for (const rule of rulesFile.rules)
    if (markdown.includes(rule.text)) found.push(`text of ${rule.id}`);
  return found;
};

const DOCS_SECTION = {
  pages:
    'The package ships its docs as markdown in `node_modules/@sebald/blip-ui/docs`: ' +
    '`pages/` has a page for each component and pattern with its rules, `examples/` ' +
    'the example screens the pages show, `manifest.json` lists the pages with a ' +
    "summary of each, and `rules.json` holds every page's rules in one file.",
  'no-rules':
    'The package ships its docs as markdown in `node_modules/@sebald/blip-ui/docs`: ' +
    '`pages/` has a page for each component and pattern, `examples/` the example ' +
    'screens the pages show, and `manifest.json` lists the pages with a summary of each.',
  'rules-only':
    'The package ships its rules in `node_modules/@sebald/blip-ui/docs/rules.json`: ' +
    'each with the component or pattern it belongs to, and many with a fix.',
};

/**
 * The package's README for a setup without the CLI: what it says about
 * installing, using and theming stays; the CLI's sections go, and the docs
 * section names what this setup has
 */
export const readmeFor = (readme, docs) => {
  const start = readme.indexOf('\n## Docs\n');
  if (start < 0) throw new Error('README: no "## Docs" section');
  const head = readme.slice(0, start).trimEnd();
  return DOCS_SECTION[docs]
    ? `${head}\n\n## Docs\n\n${DOCS_SECTION[docs]}\n`
    : `${head}\n`;
};

// pnpm may link a file from its store: unlink before writing, so the store
// and every other run keep theirs
const rewrite = (path, text) => {
  rmSync(path, { force: true });
  writeFileSync(path, text);
};

/**
 * Leaves a run's installed package with the docs of `docs` (`DOCS`) and its
 * README to match. Throws when a rule is left in a page of `no-rules`
 */
export const applyDocs = (pkg, docs) => {
  if (!DOCS.includes(docs)) throw new Error(`No docs setup "${docs}"`);
  const dir = join(pkg, 'docs');
  rewrite(
    join(pkg, 'README.md'),
    readmeFor(readFileSync(join(pkg, 'README.md'), 'utf8'), docs),
  );
  if (docs === 'none') {
    rmSync(dir, { recursive: true, force: true });
    return;
  }
  if (docs === 'rules-only') {
    for (const entry of readdirSync(dir))
      if (entry !== 'rules.json')
        rmSync(join(dir, entry), { recursive: true, force: true });
    return;
  }
  const rulesFile = JSON.parse(readFileSync(join(dir, 'rules.json'), 'utf8'));
  for (const file of readdirSync(join(dir, 'pages'))) {
    const path = join(dir, 'pages', file);
    const page = file.replace(/\.md$/, '');
    let text = readFileSync(path, 'utf8');
    if (docs === 'no-rules') {
      text = stripRules(page, text, rulesFile);
      const left = ruleLeftovers(text, rulesFile);
      if (left.length)
        throw new Error(`no-rules: ${file} still has ${left.join(', ')}`);
    }
    rewrite(path, cliRefsToPaths(text));
  }
  const manifest = join(dir, 'manifest.json');
  const parsed = JSON.parse(readFileSync(manifest, 'utf8'));
  for (const page of parsed.pages) {
    if (docs === 'no-rules') {
      delete page.rules;
      page.summary = withoutRules(page.summary, rulesFile).replace(
        'Its window is a menu: Settings',
        'Settings',
      );
    }
    page.summary = cliRefsToPaths(page.summary);
  }
  const listed = JSON.stringify(parsed, null, 2) + '\n';
  const left = docs === 'no-rules' ? ruleLeftovers(listed, rulesFile) : [];
  if (left.length)
    throw new Error(`no-rules: manifest.json still has ${left.join(', ')}`);
  rewrite(manifest, listed);
  if (docs === 'no-rules') rmSync(join(dir, 'rules.json'), { force: true });
};

const filesUnder = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory()
      ? filesUnder(join(entry.parentPath, entry.name))
      : [join(entry.parentPath, entry.name)],
  );

/**
 * What the agent reads of a setup's docs, as one sha256: the README and every
 * file under `docs/`, by path. A ladder run compares it with its rule's
 */
export const docsHash = pkg => {
  const docs = join(pkg, 'docs');
  const files = [
    join(pkg, 'README.md'),
    ...(existsSync(docs) ? filesUnder(docs) : []),
  ].sort();
  const hash = createHash('sha256');
  for (const file of files)
    hash
      .update(`${relative(pkg, file)}\0`)
      .update(readFileSync(file))
      .update('\0');
  return hash.digest('hex');
};
