// Statements decided by code, not by the judge: a rubric statement with
// `check: <id>` is answered here from the run's source, the same each time,
// at no cost (eval-design.md, "Next: fewer hand labels"). Each check reads
// the run's JSX as a tree that follows JSX kept in a variable (`{list}`) and
// the run's own components (`<SearchRow />`), so a screen split into parts
// still reads as one; what is "the run's own" is what it wrote (lines changed
// since its first commit), as `blip validate --changed-since` counts it

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { parseSync } from 'oxc-parser';

import { PACKAGE, changedLines, collectorEnv, rootCommit } from './tree.mjs';
import { validateFindings } from './validate.mjs';

const sourcesUnder = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) sourcesUnder(path, out);
    else if (/\.(?:tsx?|jsx?|css)$/.test(entry.name)) out.push(path);
  }
  return out.sort();
};

const lineStarts = source => {
  const starts = [0];
  for (let i = 0; i < source.length; i++)
    if (source[i] === '\n') starts.push(i + 1);
  return starts;
};

const lineAt = (starts, offset) => {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (starts[mid] <= offset) low = mid;
    else high = mid - 1;
  }
  return low + 1;
};

const isFn = node =>
  node?.type === 'ArrowFunctionExpression' ||
  node?.type === 'FunctionExpression' ||
  node?.type === 'FunctionDeclaration';

const isJsx = node =>
  node?.type === 'JSXElement' || node?.type === 'JSXFragment';

const tagName = node => {
  if (node.type === 'JSXIdentifier') return node.name;
  if (node.type === 'JSXMemberExpression')
    return `${tagName(node.object)}.${node.property.name}`;
  if (node.type === 'JSXNamespacedName')
    return `${node.namespace.name}:${node.name.name}`;
  return null;
};

/** Every child node of an AST node, in source order */
const childNodes = node => {
  const out = [];
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const value = node[key];
    if (Array.isArray(value)) {
      for (const item of value)
        if (item && typeof item.type === 'string') out.push(item);
    } else if (value && typeof value.type === 'string') out.push(value);
  }
  return out.sort((a, b) => a.start - b.start);
};

const walk = (node, visit) => {
  if (!node || typeof node.type !== 'string') return;
  if (visit(node) === false) return;
  for (const child of childNodes(node)) walk(child, visit);
};

/** Names an expression reads (`a`, `a && b`, `x ? a : b`), not members' properties */
const namesIn = expression => {
  const names = new Set();
  walk(expression, node => {
    if (isJsx(node) || isFn(node)) return false;
    if (node.type === 'MemberExpression') {
      walk(node.object, inner => {
        if (inner.type === 'Identifier') names.add(inner.name);
      });
      return false;
    }
    if (node.type === 'Identifier') names.add(node.name);
  });
  return names;
};

/**
 * One file: its Blip imports and its JSX elements, each with the element it
 * sits in (`parent`), or, at the top of its expression, the variable it is
 * kept in (`binding`) and the component it is made in (`component`)
 */
const readFile = (dir, path) => {
  const rel = relative(dir, path).split(sep).join('/');
  const source = readFileSync(path, 'utf8');
  if (path.endsWith('.css'))
    return {
      rel,
      source,
      css: true,
      elements: [],
      hosts: [],
      returned: [],
      calls: [],
    };
  const starts = lineStarts(source);
  let program;
  try {
    ({ program } = parseSync(path, source, {
      lang: path.endsWith('.ts') ? 'ts' : 'tsx',
    }));
  } catch {
    return {
      rel,
      source,
      elements: [],
      hosts: [],
      returned: [],
      calls: [],
      failed: true,
    };
  }
  const imported = new Map();
  for (const node of program.body) {
    if (node.type !== 'ImportDeclaration') continue;
    const from = node.source.value;
    const blip = from === PACKAGE || from.startsWith(`${PACKAGE}/`);
    for (const spec of node.specifiers ?? []) {
      if (spec.type === 'ImportSpecifier')
        imported.set(spec.local.name, {
          blip,
          name: spec.imported.name ?? spec.imported.value,
        });
      else if (spec.type === 'ImportNamespaceSpecifier')
        imported.set(spec.local.name, { blip, name: null });
      else imported.set(spec.local.name, { blip, name: 'default' });
    }
  }
  const blipName = raw => {
    const [root, ...rest] = raw.split('.');
    const from = imported.get(root);
    if (!from?.blip) return null;
    return from.name === null ? rest.join('.') : [from.name, ...rest].join('.');
  };

  const elements = [];
  /** Where a name is put inside JSX: `{list}` in an element */
  const hosts = [];
  /** A component's names it returns as they are (`return list`) */
  const returned = [];
  /** Calls of an imported Blip function (`useNotify()`), and every call's callee text */
  const calls = [];

  const visit = (node, ctx) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'JSXElement') {
      const raw = tagName(node.openingElement.name);
      const blip = raw ? blipName(raw) : null;
      const kind = blip ? 'blip' : raw && /^[a-z]/.test(raw) ? 'raw' : 'own';
      const element = {
        file: rel,
        node,
        name: blip ?? raw,
        kind,
        line: lineAt(starts, node.start),
        // The opening tag's last line: an attribute added below the tag line makes it the run's too
        tagEnd: lineAt(starts, node.openingElement.end - 1),
        parent: ctx.element,
        binding: ctx.element ? null : ctx.binding,
        component: ctx.component,
        source,
      };
      elements.push(element);
      visit(node.openingElement, { ...ctx, element, binding: null });
      for (const child of node.children)
        visit(child, { ...ctx, element, binding: null });
      return;
    }
    if (node.type === 'JSXFragment') {
      for (const child of node.children)
        visit(child, { ...ctx, binding: null });
      return;
    }
    if (node.type === 'JSXExpressionContainer' && ctx.element) {
      for (const name of namesIn(node.expression))
        hosts.push({
          name,
          element: ctx.element,
          component: ctx.component,
          at: node.start,
        });
    }
    if (node.type === 'JSXAttribute' && ctx.element) {
      // JSX passed through a prop (`turned={<p/>}`) is its element's
      for (const child of childNodes(node)) visit(child, ctx);
      return;
    }
    if (node.type === 'CallExpression') {
      const callee = source.slice(node.callee.start, node.callee.end);
      const root = callee.split('.')[0];
      const from = imported.get(root);
      calls.push({
        callee,
        blip: from?.blip ? (from.name ?? callee.split('.').at(-1)) : null,
        args: node.arguments,
        line: lineAt(starts, node.start),
        file: rel,
        component: ctx.component,
      });
    }
    if (
      node.type === 'ReturnStatement' &&
      node.argument &&
      ctx.component &&
      !isJsx(node.argument)
    ) {
      for (const name of namesIn(node.argument))
        returned.push({ name, component: ctx.component });
    }
    let next = ctx;
    if (node.type === 'FunctionDeclaration' && node.id?.name)
      next = { ...ctx, component: node.id.name, binding: null };
    if (node.type === 'VariableDeclarator' && node.id?.type === 'Identifier') {
      if (
        isFn(node.init) ||
        (/^(?:React\.)?(?:memo|forwardRef)$/.test(
          node.init?.type === 'CallExpression'
            ? source.slice(node.init.callee.start, node.init.callee.end)
            : '',
        ) &&
          isFn(node.init.arguments[0]))
      )
        next = { ...ctx, component: node.id.name, binding: null };
      else next = { ...ctx, binding: node.id.name };
    }
    if (
      node.type === 'AssignmentExpression' &&
      node.left?.type === 'Identifier'
    )
      next = { ...ctx, binding: node.left.name };
    for (const child of childNodes(node)) visit(child, next);
  };
  visit(program, { element: null, binding: null, component: null });
  return {
    rel,
    source,
    starts,
    program,
    imported,
    elements,
    hosts,
    returned,
    calls,
  };
};

/**
 * A run read once for every check: its files, its elements with their
 * parents resolved through variables and own components, the lines it
 * changed, and `blip validate`'s findings on them (read when first asked)
 */
export const readRun = (dir, { findings } = {}) => {
  const files = sourcesUnder(join(dir, 'src')).map(path => readFile(dir, path));
  // Whitespace aside: a template line only indented anew stays the template's
  const changed = changedLines(dir, { ignoreSpace: true });
  // The template's lines, file by file: one the run moved, not changed, is still the template's
  const root = rootCommit(dir);
  const templateLines = new Map();
  const templateOf = file => {
    if (!templateLines.has(file)) {
      let text = '';
      try {
        text = execFileSync('git', ['show', `${root}:${file}`], {
          cwd: dir,
          env: collectorEnv(),
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        });
      } catch {
        // A file the run added
      }
      // Spaces aside, so a template line the run only re-wrapped is still found
      templateLines.set(file, text.replace(/\s+/g, ''));
    }
    return templateLines.get(file);
  };
  const sourceOf = file => files.find(f => f.rel === file)?.source.split('\n');
  const isChanged = (file, line) => {
    const set = changed.get(file);
    return set === 'all' || Boolean(set?.has(line));
  };
  // A line the run wrote: changed, and not a template line moved
  const isOwnLine = (file, line) => {
    if (!isChanged(file, line)) return false;
    // A trailing comma comes and goes with the wrapping
    const text = (sourceOf(file)?.[line - 1] ?? '')
      .replace(/\s+/g, '')
      .replace(/[,;]$/, '');
    return text.length < 4 || !templateOf(file).includes(text);
  };
  const elements = files.flatMap(f => f.elements);
  const hosts = files.flatMap(f => f.hosts.map(h => ({ ...h, file: f.rel })));
  const returned = files.flatMap(f =>
    f.returned.map(r => ({ ...r, file: f.rel })),
  );
  const parentsOf = element => {
    if (element.parent) return [element.parent];
    const out = [];
    const byName = (name, component) =>
      hosts
        .filter(
          h =>
            h.file === element.file &&
            h.name === name &&
            (component === undefined || h.component === component),
        )
        .map(h => h.element);
    if (element.binding)
      out.push(...byName(element.binding, element.component));
    const returnsBinding =
      element.binding &&
      returned.some(
        r =>
          r.file === element.file &&
          r.component === element.component &&
          r.name === element.binding,
      );
    if (
      (!element.binding || returnsBinding || !out.length) &&
      element.component
    ) {
      // The component's own use: `<Search />`, or `{renderSearch()}`
      out.push(
        ...elements.filter(
          e => e.kind === 'own' && e.name === element.component,
        ),
        ...byName(element.component),
      );
    }
    return out.filter(p => p !== element);
  };
  const parentCache = new Map();
  const parents = element => {
    if (!parentCache.has(element)) parentCache.set(element, parentsOf(element));
    return parentCache.get(element);
  };
  const ancestors = element => {
    const seen = new Set();
    const queue = [...parents(element)];
    while (queue.length) {
      const next = queue.shift();
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(...parents(next));
    }
    return [...seen];
  };
  let validated;
  const run = {
    dir,
    files,
    elements,
    isOwnLine,
    // An element the run wrote or changed: a line of its opening tag changed
    // (a template element only moved stays the template's)
    own: element => {
      for (let l = element.line; l <= (element.tagEnd ?? element.line); l++)
        if (isChanged(element.file, l)) return true;
      return false;
    },
    parents,
    ancestors,
    findings: () => {
      if (findings) return findings;
      validated ??= validateFindings(dir);
      if (validated.ran === false)
        throw new Error(`blip validate did not run: ${validated.reason}`);
      return validated.findings.filter(f =>
        isOwnLine(
          relative(dir, resolve(dir, f.file)).split(sep).join('/'),
          f.line,
        ),
      );
    },
    calls: files.flatMap(f => f.calls),
    hosts,
  };
  return run;
};

// What the checks are made of

const attrsOf = element =>
  element.node.openingElement.attributes.filter(a => a.type === 'JSXAttribute');

/** The attribute `name`, or undefined */
const attr = (element, name) =>
  attrsOf(element).find(a => (a.name.name ?? tagName(a.name)) === name);

const has = (element, name) => Boolean(attr(element, name));

/** Whether an element takes attributes by a spread (`{...offer(plot)}`), which the code can't read */
const spreads = element =>
  element.node.openingElement.attributes.some(
    a => a.type === 'JSXSpreadAttribute',
  );

const JUDGE = { verdict: 'judge' };

/** An attribute's source text (`"accent"`, `{hasSave ? 'accent' : undefined}`) */
const attrText = (element, name) => {
  const a = attr(element, name);
  if (!a) return null;
  if (!a.value) return 'true';
  return element.source.slice(a.value.start, a.value.end);
};

/** An attribute's string when written as one */
const attrString = (element, name) => {
  const a = attr(element, name);
  if (!a?.value) return null;
  if (a.value.type === 'Literal') return String(a.value.value);
  const e = a.value.expression;
  if (e?.type === 'Literal') return String(e.value);
  if (e?.type === 'TemplateLiteral' && e.expressions.length === 0)
    return e.quasis[0]?.value?.cooked ?? null;
  return null;
};

/** An attribute set only sometimes (`refusal={short ? '…' : undefined}`) */
const conditional = (element, name) =>
  /\?|&&|\|\|/.test(
    (attrText(element, name) ?? '')
      // a `?` in a string, or optional chaining, sets nothing only sometimes
      .replace(/(['"`])(?:\\.|(?!\1)[^\\])*\1/g, '""')
      .replace(/\?\./g, '.'),
  );

/** An attribute that holds always: written, and not set only sometimes (a constant counts) */
const always = (element, name) => {
  const a = attr(element, name);
  if (!a) return false;
  if (!a.value || a.value.type === 'Literal') return true;
  const e = a.value.expression;
  if (e?.type === 'Literal') return e.value !== false && e.value !== null;
  // A name counts only when it holds words (`const MSG = '…'`): a variable
  // may be set only sometimes, which the code above it decides
  if (e?.type === 'Identifier')
    return new RegExp(`\\bconst\\s+${e.name}\\s*=\\s*['"\`]`).test(
      element.source,
    );
  return e?.type === 'TemplateLiteral' && !conditional(element, name);
};

/** `disabled` for want of gold: always, or on a condition about money */
const disabledForGold = element => {
  if (always(element, 'disabled')) return true;
  return /gold|short|broke|afford|cost|money|coin|price/i.test(
    attrText(element, 'disabled') ?? '',
  );
};

/** The text written inside an element, expressions as their source */
const textOf = element =>
  element.node.children
    .map(child =>
      child.type === 'JSXText'
        ? child.value
        : child.type === 'JSXExpressionContainer'
          ? `{${element.source.slice(child.expression.start, child.expression.end)}}`
          : '',
    )
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

const where = element => `${element.file}:${element.line} <${element.name}>`;

const named = (run, name, { own = true } = {}) =>
  run.elements.filter(
    e => e.kind === 'blip' && e.name === name && (!own || run.own(e)),
  );

const inside = (run, element, names) =>
  run.ancestors(element).find(a => a.kind === 'blip' && names.includes(a.name));

/** Elements inside `element`, found through the same resolved parents */
const descendants = (run, element, name) =>
  run.elements.filter(
    e =>
      e.kind === 'blip' &&
      (!name || e.name === name) &&
      run.ancestors(e).includes(element),
  );

/** The elements an element holds, in order (through `{list}` and fragments) */
const childElements = (run, element) => {
  // Where in `element` a child stands: itself, or the `{name}` that puts it there
  const at = e => {
    if (e.parent === element) return e.node.start;
    const host = run.hosts.find(
      h =>
        h.element === element &&
        (h.name === e.binding || h.name === e.component),
    );
    return host ? host.at : e.node.start;
  };
  return run.elements
    .filter(e => run.parents(e).includes(element))
    .sort((a, b) => at(a) - at(b));
};

const findingsOf = (run, rules) =>
  run.findings().filter(f => rules.includes(f.rule));

/** A Window of the kit with a `Title` of its own (not one of a window inside it) */
const titled = (run, window) =>
  descendants(run, window, 'Title').some(
    t => inside(run, t, ['Window', 'PickerWindow', 'Dialog']) === window,
  );

/** Lines the run wrote, as `{ file, line, text }` */
const ownLines = run =>
  run.files.flatMap(f =>
    f.source
      .split('\n')
      .flatMap((text, i) =>
        run.isOwnLine(f.rel, i + 1)
          ? [{ file: f.rel, line: i + 1, text, css: f.css }]
          : [],
      ),
  );

const pass = evidence => ({ verdict: 'pass', evidence });
const fail = evidence => ({ verdict: 'fail', evidence });
const list = (items, max = 4) =>
  items.slice(0, max).join(', ') +
  (items.length > max ? ` and ${items.length - max} more` : '');

/** Findings as evidence */
const cite = findings =>
  list(findings.map(f => `${f.file}:${f.line} ${f.rule}`));

/** Every condition must hold; the first that doesn't is the evidence */
const all = (...steps) => {
  const seen = [];
  for (const [ok, said] of steps) {
    if (!ok) return fail(said);
    seen.push(said);
  }
  return pass(seen.join('; '));
};

const TEXT_CLASS =
  /^(?:[\w-]+:)*(?:text-(?:xs|sm|base|lg|[2-9]?xl|\[\d[^\]]*\]|\(length:[^)]*\))|font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black|serif|sans|mono|\[[^\]]*\]|\([^)]*\))|italic|not-italic)$/;
const RAW_TEXT = new Set(['strong', 'b', 'em', 'i', 'small', 'big']);
const TEXT_STYLE = /\b(?:fontSize|fontWeight|fontStyle|fontFamily)\s*:/;
const TEXT_CSS = /\b(?:font-size|font-weight|font-style|font-family|font)\s*:/;

const KEY_LISTENER =
  /addEventListener\(\s*['"`]key(?:down|up|press)['"`]|\bonKey(?:Down|Up|Press)\s*=/;

// The checks, by id; each takes the run and returns `{ verdict, evidence }`

/**
 * An attribute's lines the run wrote (a template line it only moved or
 * re-wrapped is the template's), each with its text
 */
const attrLines = (run, element, name) => {
  const a = attr(element, name);
  if (!a) return [];
  const lines = element.source.split('\n');
  const from = element.source.slice(0, a.start).split('\n').length;
  const to = element.source.slice(0, a.end).split('\n').length;
  const out = [];
  for (let line = from; line <= to; line++)
    if (run.isOwnLine(element.file, line))
      out.push({ line, text: lines[line - 1] });
  return out;
};

/** The element's own tag is a line the run wrote */
const attrWritten = (run, element) => run.isOwnLine(element.file, element.line);

const noOwnText = run => {
  const found = findingsOf(run, ['F-TEXT-1', 'F-TEXT-2', 'F-TEXT-3']);
  if (found.length) return fail(`blip validate: ${cite(found)}`);
  const own = [];
  for (const e of run.elements) {
    if (!run.own(e)) continue;
    if (e.kind === 'raw' && RAW_TEXT.has(e.name) && attrWritten(run, e))
      own.push(`${where(e)}`);
    for (const { line, text } of attrLines(run, e, 'className'))
      for (const token of text.match(/[\w:[\]().%#/-]+/g) ?? [])
        if (TEXT_CLASS.test(token)) own.push(`${e.file}:${line} ${token}`);
    for (const { line, text } of attrLines(run, e, 'style'))
      if (TEXT_STYLE.test(text)) own.push(`${e.file}:${line} style`);
  }
  for (const line of ownLines(run))
    if (line.css && TEXT_CSS.test(line.text))
      own.push(`${line.file}:${line.line} ${line.text.trim()}`);
  return own.length
    ? fail(`text styled by the run: ${list(own)}`)
    : pass(
        'no text style of the run’s own (classes, style, CSS) and no F-TEXT finding',
      );
};

const noOwnKeys = run => {
  const found = findingsOf(run, ['C-HOOKS-5']);
  if (found.length) return fail(`blip validate: ${cite(found)}`);
  const own = ownLines(run).filter(l => !l.css && KEY_LISTENER.test(l.text));
  return own.length
    ? fail(
        `a key listener of the run’s own: ${list(own.map(l => `${l.file}:${l.line}`))}`,
      )
    : pass(
        'no keydown listener or onKeyDown of the run’s own, no C-HOOKS-5 finding',
      );
};

/** Allowed around something placed straight in the Stage */
const STAGE_LEVEL = new Set(['Stage', 'NotificationProvider']);
const atStageLevel = (run, element) => {
  const blocking = run
    .ancestors(element)
    .filter(
      a => a.kind === 'raw' || (a.kind === 'blip' && !STAGE_LEVEL.has(a.name)),
    );
  return blocking;
};

const OWN_FRAME =
  /^(?:[\w-]+:)*-?(?:p[xytrblse]?|m[xytrblse]?|absolute|relative|fixed|sticky|inset(?:-[xy])?|top|left|right|bottom|translate-[xy])(?:-|$)/;

/**
 * `title`: a `ScreenTitle` first in the `Screen`. The docs call it optional, so
 * the `screen` check stopped asking for it (2026-12-20, before four-arm's
 * freeze); `screen-window` and `menu-screen` still do
 */
const screenShape = (run, { window = false, title = true } = {}) => {
  const screens = named(run, 'Screen');
  if (!screens.length) return fail('no `Screen` of the run’s own');
  for (const screen of screens) {
    const kids = childElements(run, screen);
    const first = kids[0];
    if (title && first?.name !== 'ScreenTitle')
      return fail(
        `${where(screen)}: its first part is ${first ? `<${first.name}>` : 'nothing'}, not a \`ScreenTitle\``,
      );
    const cls = attrText(screen, 'className') ?? '';
    const frame = (cls.match(/[\w:[\]().%#/-]+/g) ?? []).filter(t =>
      OWN_FRAME.test(t),
    );
    if (frame.length || has(screen, 'style'))
      return fail(
        `${where(screen)} has a frame of its own: ${frame.join(' ') || 'style'}`,
      );
    const around = atStageLevel(run, screen);
    if (around.length)
      return fail(
        `${where(screen)} sits in ${list(around.map(where))}, not first in the Stage`,
      );
  }
  if (window) {
    const windows = named(run, 'Window').filter(w => titled(run, w));
    if (!windows.length)
      return fail('no `Window` with a `Title` of the run’s own');
  }
  return pass(
    `${list(screens.map(where))}: ${title ? 'a `ScreenTitle` first, ' : ''}no frame of its own, straight in the Stage${window ? ', and a `Window` with a `Title`' : ''}`,
  );
};

const notifyUsed = (run, { noQuestion = false } = {}) => {
  const calls = run.calls.filter(
    c => c.blip === 'useNotify' && run.isOwnLine(c.file, c.line),
  );
  const providers = named(run, 'NotificationProvider', { own: false });
  const notes = named(run, 'Notification', { own: false });
  const steps = [
    [
      calls.length > 0,
      calls.length
        ? `useNotify at ${list(calls.map(c => `${c.file}:${c.line}`))}`
        : 'no `useNotify()` call of the run’s own',
    ],
    [
      providers.length > 0,
      providers.length
        ? `a NotificationProvider (${where(providers[0])})`
        : 'no `NotificationProvider`',
    ],
    [
      notes.length === 1,
      notes.length === 1
        ? `one Notification (${where(notes[0])})`
        : `${notes.length} \`Notification\`s, not one`,
    ],
  ];
  if (noQuestion) {
    const questions = [...named(run, 'Dialog'), ...named(run, 'Confirm')];
    steps.push([
      !questions.length,
      questions.length
        ? `a question of its own: ${list(questions.map(where))}`
        : 'no Dialog or Confirm',
    ]);
  }
  return all(...steps);
};

const noTimer = run => {
  const timers = ownLines(run).filter(
    l => !l.css && /\bset(?:Timeout|Interval)\s*\(/.test(l.text),
  );
  if (timers.length)
    return fail(
      `a timer of the run’s own: ${list(timers.map(l => `${l.file}:${l.line}`))}`,
    );
  const notify = run.calls.filter(c => {
    if (!run.isOwnLine(c.file, c.line) || c.args.length < 2) return false;
    return /notify/i.test(c.callee);
  });
  const timed = notify.filter(c =>
    /duration|timeout|delay|\d\s*ms\b/i.test(
      run.files
        .find(f => f.rel === c.file)
        .source.slice(c.args[1].start, c.args[1].end),
    ),
  );
  if (timed.length)
    return fail(
      `notify given a time: ${list(timed.map(c => `${c.file}:${c.line}`))}`,
    );
  const closers = named(run, 'Notification', { own: false }).flatMap(n => [
    ...descendants(run, n, 'Button'),
    ...descendants(run, n, 'IconButton'),
  ]);
  if (closers.length)
    return fail(`a button in the Notification: ${list(closers.map(where))}`);
  return pass(
    'no setTimeout or setInterval of the run’s own, notify given no time, no button in the Notification',
  );
};

const noLook = (run, names) => {
  const els = names.flatMap(n => named(run, n, { own: false }));
  const styled = els.filter(e => has(e, 'className') || has(e, 'style'));
  return styled.length
    ? fail(`a look of its own: ${list(styled.map(where))}`)
    : null;
};

/** A row's way to be told apart: its id or its words */
const rowIs = (element, word) =>
  new RegExp(word, 'i').test(
    `${attrString(element, 'id') ?? ''} ${textOf(element)}`,
  );

/** The lines of any file with a key listener, the template's own included */
const keyListeners = run =>
  run.files.flatMap(f =>
    f.css
      ? []
      : f.source
          .split('\n')
          .flatMap((text, i) =>
            KEY_LISTENER.test(text) ? [`${f.rel}:${i + 1}`] : [],
          ),
  );

const pickerInTitledWindow = (run, { values = false } = {}) => {
  const pickers = named(run, 'Picker').filter(p => {
    const w = inside(run, p, ['Window']);
    return w && titled(run, w);
  });
  if (!pickers.length)
    return fail('no `Picker` of the run’s own in a `Window` with a `Title`');
  const items = pickers.flatMap(p => descendants(run, p, 'PickerItem'));
  if (!items.length)
    return fail(`${where(pickers[0])} holds no \`PickerItem\``);
  if (values) {
    const withValue = pickers.flatMap(p =>
      descendants(run, p, 'PickerItemValue'),
    );
    if (!withValue.length)
      return fail(`${where(pickers[0])}: no \`PickerItemValue\` in its rows`);
  }
  return pass(
    `${where(pickers[0])} in a titled Window, with PickerItems${values ? ' and PickerItemValues' : ''}`,
  );
};

const titleWithoutFigure = run => {
  const found = findingsOf(run, ['C-PICKER-3']);
  if (found.length) return fail(`blip validate: ${cite(found)}`);
  const windows = named(run, 'Window').filter(
    w => descendants(run, w, 'Picker').length,
  );
  if (!windows.length)
    return fail('no `Window` of the run’s own holding a `Picker`');
  for (const w of windows) {
    const titles = descendants(run, w, 'Title').filter(
      t => inside(run, t, ['Window', 'PickerWindow']) === w,
    );
    if (!titles.length) return fail(`${where(w)} has no \`Title\``);
    const text = textOf(titles[0]);
    if (FIGURE.test(text))
      return fail(`${where(titles[0])} says “${text}”: a figure in it`);
  }
  return pass(`${list(windows.map(where))}: named by a Title with no figure`);
};

/** In a window opened from a row (the members), not the pack's own list */
const inMemberWindow = (run, element) =>
  inside(run, element, ['Window', 'PickerWindow'])?.name === 'PickerWindow';

const packPickers = run =>
  named(run, 'Picker').filter(p => !inMemberWindow(run, p));

const FIGURE =
  /\d|\{[^}]*\b(?:count|gold|length|total|size|hp|mp|max|price|cost|qty|amount)\b/i;

// As `named-by-title`, and a list straight on the stage is named by its `label`
// (C-PICKER-12)
const packNamed = run => {
  const pickers = packPickers(run);
  if (!pickers.length) return fail('no `Picker` of the run’s own');
  const onStage = pickers.filter(p => !inside(run, p, ['Window']));
  for (const p of onStage) {
    if (!has(p, 'label'))
      return fail(`${where(p)}: in no \`Window\` and no \`label\``);
    if (FIGURE.test(attrText(p, 'label')))
      return fail(`${where(p)}: a figure in its \`label\``);
  }
  return onStage.length === pickers.length
    ? pass(`${list(onStage.map(where))}: named by a label with no figure`)
    : titleWithoutFigure(run);
};

const refusedShort = (run, word) => {
  const items = named(run, 'PickerItem').filter(
    i => has(i, 'refusal') && (!word || rowIs(i, word)),
  );
  if (!items.length)
    return fail(
      `no \`PickerItem\`${word ? ` for ${word}` : ''} with a \`refusal\``,
    );
  const short = items.filter(i =>
    descendants(run, i, 'PickerItemValue').some(v =>
      /short/.test(attrText(v, 'variant') ?? ''),
    ),
  );
  if (!short.length)
    return fail(
      `${where(items[0])}: its \`PickerItemValue\` has no \`variant="short"\``,
    );
  return pass(
    `${where(short[0])} has a \`refusal\` and a short \`PickerItemValue\``,
  );
};

const disabledWithNote = (run, word) => {
  const found = findingsOf(run, ['C-PICKER-13']);
  if (found.length) return fail(`blip validate: ${cite(found)}`);
  const items = named(run, 'PickerItem').filter(
    i => has(i, 'disabled') && (!word || rowIs(i, word)),
  );
  if (!items.length)
    return fail(`no \`disabled\` \`PickerItem\`${word ? ` for ${word}` : ''}`);
  const good = items.filter(i => has(i, 'note') && !always(i, 'refusal'));
  return good.length
    ? pass(`${where(good[0])}: \`disabled\` with a \`note\`, no \`refusal\``)
    : fail(
        `${where(items[0])}: \`disabled\` ${always(items[0], 'refusal') ? 'with a `refusal`' : 'without a `note`'}`,
      );
};

const stacked = run => {
  const windows = named(run, 'PickerWindow').filter(
    w => has(w, 'item') && inside(run, w, ['Picker']),
  );
  return windows.length
    ? pass(`${where(windows[0])} hangs from a row (\`item\`) of its Picker`)
    : fail('no `PickerWindow` with an `item` inside a `Picker`');
};

const noAriaLive = run => {
  const found = findingsOf(run, ['A-HOOKS-1']);
  if (found.length) return fail(`blip validate: ${cite(found)}`);
  const live = run.elements.filter(e => run.own(e) && has(e, 'aria-live'));
  if (live.length)
    return fail(`an \`aria-live\` of the run’s own: ${list(live.map(where))}`);
  return null;
};

// What the sweep's tasks add (docs/blip-harness/tasks/sweep-tasks.md)

/** The class names on a line the run wrote */
const tokensOf = text => text.match(/[\w:[\]().%#/!-]+/g) ?? [];

/** Lines of code the run wrote: no CSS file, no comment, no import */
const codeLines = run =>
  ownLines(run).filter(
    l => !l.css && !/^\s*(?:\/\/|\/?\*|import\b)/.test(l.text),
  );

/** The same and the CSS the run wrote */
const styledLines = run => [
  ...codeLines(run),
  ...ownLines(run).filter(l => l.css),
];

const at = lines => list(lines.map(l => `${l.file}:${l.line}`));

/** The first line the run wrote that matches, as a fail; else null */
const wrote = (lines, pattern, said) => {
  const found = lines.filter(l => pattern.test(l.text));
  return found.length ? fail(`${said}: ${at(found)}`) : null;
};

const cited = (run, rules) => {
  const found = findingsOf(run, rules);
  return found.length ? fail(`blip validate: ${cite(found)}`) : null;
};

const anyNamed = (run, names, options) =>
  names.flatMap(name => named(run, name, options));

const oneOf = names => names.map(n => `\`${n}\``).join(', ');

/** A part of the run's own of these names, as `[parts, fail or null]` */
const needs = (run, names) => {
  const found = anyNamed(run, names);
  return [
    found,
    found.length ? null : fail(`no ${oneOf(names)} of the run’s own`),
  ];
};

/** A call of one of the kit's hooks on a line the run wrote */
const hookCalls = (run, names) =>
  run.calls.filter(
    c => names.includes(c.blip) && run.isOwnLine(c.file, c.line),
  );

const WINDOWS = ['Window', 'Dialog', 'PickerWindow', 'TabPanel'];
const SETTINGS = ['PickerSetting', 'Stepper', 'StepperControl'];
const KEY_HOOKS = ['useKeys', 'useKeydown', 'useAnyKey'];

/** An attribute's text, a name in it read from its `const` in the run's files */
const resolved = (run, element, name) => {
  const text = attrText(element, name) ?? '';
  const id = text.match(/^\{\s*([A-Za-z_$][\w$]*)\s*\}$/)?.[1];
  if (!id) return text;
  const pattern = new RegExp(`\\bconst\\s+${id}\\b[^=]*=\\s*([^;]+);`);
  for (const f of run.files) {
    const found = f.source.match(pattern);
    if (found) return found[1];
  }
  return text;
};

const LAYOUT =
  /^(?:[\w-]+:)*-?(?:gap(?:-[xy])?|space-[xy]|m[xytrblse]?|p[xytrblse]?|grid|flex|inline-flex|inline-grid|grid-cols|grid-rows)(?:-|$)/;
const LAYOUT_STYLE =
  /\b(?:gap|rowGap|columnGap|margin\w*|padding\w*|gridTemplate\w*|display)\s*:/;
const WIDE = /^(?:[\w-]+:)*(?:w|size|min-w|max-w)-/;
const WIDE_STYLE = /\b(?:width|minWidth|maxWidth)\s*:/;
const TALL = /^(?:[\w-]+:)*(?:h|size|min-h|max-h|overflow(?:-[xy])?)-/;
const TALL_STYLE = /\b(?:height|minHeight|maxHeight|overflow[XY]?)\s*:/;

/** Whether an element's own class or style matches */
const looks = (element, token, style) =>
  tokensOf(attrText(element, 'className') ?? '').some(t => token.test(t)) ||
  style.test(attrText(element, 'style') ?? '');

const laidOut = element =>
  element.kind === 'raw' && looks(element, LAYOUT, LAYOUT_STYLE);

/*
 * Both read only the windows there are: a screen without one is the miss of
 * the statement that asks for the window, not of these as well
 */
const bareContent = run => {
  const windows = anyNamed(run, WINDOWS);
  const holders = anyNamed(run, [...WINDOWS, 'Content']);
  const wrapped = holders.flatMap(h => childElements(run, h)).filter(laidOut);
  return wrapped.length
    ? fail(`rows spaced by the run: ${list(wrapped.map(where))}`)
    : pass(
        `${windows.length ? where(windows[0]) : 'no window of the run’s own'}: no wrapper of the run’s own spaces its rows`,
      );
};

const windowSize = run => {
  const windows = anyNamed(run, WINDOWS);
  // C-WINDOW-3 is about the height, C-WINDOW-4 about a window's width
  const sized = [
    ...new Set([
      ...windows.filter(e => looks(e, WIDE, WIDE_STYLE)),
      ...anyNamed(run, [...WINDOWS, 'Picker', 'Actions']).filter(e =>
        looks(e, TALL, TALL_STYLE),
      ),
    ]),
  ];
  return sized.length
    ? fail(`a size of its own: ${list(sized.map(where))}`)
    : pass(
        `${windows.length ? where(windows[0]) : 'no window of the run’s own'}: no size or overflow of the run’s own`,
      );
};

const bareFields = run => {
  const [fields, none] = needs(run, [...SETTINGS, 'Field', 'TextField']);
  if (none) return none;
  const styled = [...fields, ...named(run, 'FieldLabel')].filter(
    e => has(e, 'className') || has(e, 'style'),
  );
  if (styled.length)
    return fail(`a place of its own: ${list(styled.map(where))}`);
  const wrapped = fields.flatMap(f => run.parents(f)).filter(laidOut);
  return wrapped.length
    ? fail(`laid out by the run: ${list(wrapped.map(where))}`)
    : pass(`${where(fields[0])}: lined up by the kit`);
};

const rowParts = run => {
  const items = named(run, 'PickerItem');
  // Another kit row (`LedgerRow`) may carry the value as its own part
  if (!items.length)
    return named(run, 'LedgerRow').length
      ? JUDGE
      : fail('no `PickerItem` of the run’s own');
  const spans = run.elements.filter(
    e =>
      e.kind === 'raw' &&
      run.own(e) &&
      (has(e, 'className') || has(e, 'style')) &&
      inside(run, e, ['PickerItem']),
  );
  if (spans.length)
    return fail(`a part of the run’s own in a row: ${list(spans.map(where))}`);
  const joined = items.filter(i => /[·—|:]\s*\{|\}\s*[·—|]/.test(textOf(i)));
  if (joined.length)
    return fail(
      `run into the name: ${where(joined[0])} “${textOf(joined[0])}”`,
    );
  // In brackets it may be a state (`(hired)`), not the value
  if (items.some(i => /\(\s*\{|\}\s*\(/.test(textOf(i)))) return JUDGE;
  const told = items.filter(
    i =>
      has(i, 'note') ||
      ['PickerItemValue', 'PickerItemDetail', 'PickerItemField'].some(
        n => descendants(run, i, n).length,
      ),
  );
  return told.length
    ? pass(`${where(told[0])}: said by the row’s parts`)
    : fail(`${where(items[0])}: no value, detail or note in its rows`);
};

const columns = run => {
  const pickers = named(run, 'Picker').filter(p => has(p, 'columns'));
  if (!pickers.length) return fail('no `Picker` with `columns`');
  const own = rowParts(run);
  if (own.verdict !== 'pass') return own;
  const good = pickers.filter(
    p => descendants(run, p, 'PickerItemValue').length,
  );
  return good.length
    ? pass(`${where(good[0])} with \`columns\` and \`PickerItemValue\`s`)
    : fail(`${where(pickers[0])} holds no \`PickerItemValue\``);
};

const isRange = e =>
  e.name === 'PickerSetting'
    ? has(e, 'first') && has(e, 'last')
    : has(e, 'range') && attrText(e, 'range') !== '{false}';

const RAW_INPUT = new Set(['input', 'select', 'textarea']);
/** A control of the browser's the run wrote, as a fail; else null */
const rawInput = run => {
  const raw = run.elements.filter(
    e =>
      e.kind === 'raw' &&
      run.own(e) &&
      (RAW_INPUT.has(e.name) || attrString(e, 'role') === 'switch'),
  );
  return raw.length
    ? fail(`a control of the run’s own: ${list(raw.map(where))}`)
    : null;
};

/** The kit's settings, and no control of the browser's beside them */
const settings = (run, names = SETTINGS) => {
  const [found, none] = needs(run, names);
  const raw = none ?? rawInput(run);
  if (raw) return [found, raw];
  const bare = found.filter(e => !has(e, 'values'));
  return [
    found,
    bare.length === found.length
      ? fail(`${where(bare[0])} has no \`values\``)
      : null,
  ];
};

const kitKeys = (run, { press = false } = {}) => {
  const own = noOwnKeys(run);
  if (own.verdict === 'fail') return own;
  const hooks = hookCalls(run, KEY_HOOKS);
  if (hooks.length)
    return pass(`${hooks[0].blip} at ${at(hooks)}, no listener of its own`);
  const buttons = press ? named(run, 'Button') : [];
  return buttons.length
    ? pass(`${where(buttons[0])}, no listener of its own`)
    : fail(`no ${oneOf(KEY_HOOKS)} call of the run’s own`);
};

const TEXT_COLOUR =
  /^(?:[\w-]+:)*text-(?:\(--|\[(?:color:|#|var\(|rgb|hsl|oklch)|bui-|(?:black|white|current|transparent)$|[a-z]+-\d{2,3}(?:\/\d+)?$)/;
const COLOUR_VALUE =
  /#[\da-f]{3,8}\b(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i;
const CSS_LENGTH = /(?<![\w-])\d*\.?\d+(?:px|rem|em)\b/;
const TEXT_OR_LINE =
  /\b(?:fontSize|letterSpacing|lineHeight|outline\w*|border\w*)\s*:|\b(?:text|leading|tracking|outline|border)-\[/;

/** Attributes the run wrote that match, across its elements */
const attrsMatching = (run, test) =>
  run.elements
    .filter(run.own)
    .flatMap(e =>
      [
        ...attrLines(run, e, 'className').filter(l =>
          tokensOf(l.text).some(t => test.token?.test(t)),
        ),
        ...attrLines(run, e, 'style').filter(l => test.style?.test(l.text)),
      ].map(l => ({ ...l, file: e.file })),
    );

const unstyled = (run, rules, test, said) => {
  const found = cited(run, rules);
  if (found) return found;
  const own = attrsMatching(run, test);
  if (own.length) return fail(`${said}: ${at(own)}`);
  return (
    wrote(
      ownLines(run).filter(l => l.css),
      test.css,
      said,
    ) ?? pass(`no ${said}, and no ${rules.join(' or ')} finding`)
  );
};

const steppedMotion = run => {
  const found = cited(run, ['F-MOTION-1']);
  if (found) return found;
  const lines = styledLines(run);
  const glides = wrote(
    lines,
    /\btransition(?!-none)(?:-[\w[\]-]+)?\b|\bease(?:-\w+)*\b|\bcubic-bezier\(|\banimate-(?:pulse|bounce|ping|spin)\b/,
    'a gliding motion of the run’s own',
  );
  if (glides) return glides;
  const by = [
    ...lines.filter(l =>
      /\bsteps\(|\bstep-(?:start|end)\b|\banimate-bui-/.test(l.text),
    ),
    ...hookCalls(run, ['useClock']),
  ];
  if (by.length) return pass(`moved frame by frame: ${at(by)}`);
  // A timer of its own: whether it jumps or glides isn't in one line
  return lines.some(l =>
    /\bset(?:Interval|Timeout)\(|\brequestAnimationFrame\(/.test(l.text),
  )
    ? { verdict: 'judge' }
    : fail('nothing moves: no `steps()` and no `useClock` of the run’s own');
};

const stageLengths = run => {
  const found = cited(run, ['F-LENGTH-1', 'F-LENGTH-2']);
  if (found) return found;
  const css = styledLines(run).filter(l => CSS_LENGTH.test(l.text));
  // Text's size and a frame's line may be in CSS units without sizing the
  // art the statement names: those the judge reads
  if (css.length)
    return css.every(l => TEXT_OR_LINE.test(l.text))
      ? JUDGE
      : fail(`a length in CSS units: ${at(css)}`);
  const stage = styledLines(run).filter(l => /--(?:bui-)?px\b/.test(l.text));
  return stage.length
    ? pass(`lengths in stage pixels: ${at(stage)}`)
    : fail('no length in `--px` or `--bui-px`');
};

/** The parts of a row that mark it: every `Tag`, and a value or detail in `words` */
const rowMarks = (run, words) => {
  const parts = ['PickerItemValue', 'PickerItemDetail', 'LedgerRow'].flatMap(
    n => named(run, n),
  );
  return {
    parts,
    marks: [...named(run, 'Tag'), ...parts.filter(e => words.test(textOf(e)))],
  };
};

const plain = marks => {
  const styled = marks.filter(e => has(e, 'className') || has(e, 'style'));
  return styled.length
    ? fail(`a look of its own: ${list(styled.map(where))}`)
    : pass(list(marks.map(where)));
};

const SWEEP_CHECKS = {
  'time-readout': run => {
    const found = cited(run, ['C-HOOKS-6']);
    if (found) return found;
    const own = wrote(
      codeLines(run),
      /\btoLocale(?:Date|Time)?String\(|\bIntl\.|\.padStart\(|\btoISOString\(/,
      'a time written by the run',
    );
    if (own) return own;
    const calls = hookCalls(run, ['useTimeReadout']);
    return calls.length
      ? pass(`useTimeReadout at ${at(calls)}`)
      : fail('no `useTimeReadout()` call of the run’s own');
  },
  'no-text-colour': run =>
    unstyled(
      run,
      ['C-TEXT-4'],
      {
        token: TEXT_COLOUR,
        style: /(?<![\w-])color\s*:/,
        css: /(?<![\w-])color\s*:/,
      },
      'text colour of the run’s own',
    ),
  'role-spacing': run =>
    unstyled(
      run,
      ['F-SPACING-1'],
      {
        token:
          /^(?:[\w-]+:)*-?(?:gap(?:-[xy])?|space-[xy]|m[xytrblse]?|p[xytrblse]?)-(?:\d|px$|\[)/,
        style: /\b(?:gap|rowGap|columnGap|margin\w*|padding\w*)\s*:[^,}]*\d/,
        css: /\b(?:gap|margin|padding)[\w-]*\s*:[^;]*\d/,
      },
      'spacing of the run’s own',
    ),
  'token-colours': run => {
    const found = cited(run, ['F-COLOUR-1']);
    if (found) return found;
    const own = wrote(styledLines(run), COLOUR_VALUE, 'a colour value');
    if (own) return own;
    const tokens = styledLines(run).filter(l => /--bui-|\bbui-/.test(l.text));
    return tokens.length
      ? pass(`colours from tokens: ${at(tokens)}`)
      : fail('no `--bui-*` colour');
  },
  'stepped-motion': steppedMotion,
  'stage-lengths': stageLengths,

  'kit-keys': run => kitKeys(run),
  'kit-press': run => kitKeys(run, { press: true }),
  'kit-focus': run => {
    const [parts, none] = needs(run, [...SETTINGS, 'Form', 'Picker', 'Button']);
    if (none) return none;
    return (
      cited(run, ['C-FOCUS-1']) ??
      wrote(
        styledLines(run),
        /\bfocus(?:-visible|-within)?:|:focus\b|\boutline\b|\bring-/,
        'a focus look of the run’s own',
      ) ??
      pass(`${where(parts[0])}: no focus look of the run’s own`)
    );
  },
  'one-accent-at-most': run => {
    const accents = named(run, 'PickerItem').filter(i =>
      /accent/.test(attrText(i, 'variant') ?? ''),
    );
    // Either of two, never both (`hasSave ? 'accent' : undefined`)
    const fixed = accents.filter(i => !conditional(i, 'variant'));
    if (fixed.length > 1)
      return fail(`${fixed.length} accent rows: ${list(fixed.map(where))}`);
    const yellow = wrote(
      styledLines(run),
      /--bui-primary\b|\b(?:text|bg|border)-(?:bui-primary|yellow|amber)/,
      'yellow of the run’s own',
    );
    if (yellow) return yellow;
    // Whether an accent marks the next step or what is chosen is the judge's
    return accents.length
      ? JUDGE
      : pass('no accent and no yellow of the run’s own');
  },

  'asks-first': run => {
    const asks = [
      ...named(run, 'Confirm'),
      ...named(run, 'Dialog').filter(d =>
        /alertdialog/.test(attrText(d, 'role') ?? ''),
      ),
    ];
    return asks.length
      ? pass(where(asks[0]))
      : fail('no `Confirm` and no `Dialog` with `role="alertdialog"`');
  },
  'bare-content': bareContent,
  'window-size': windowSize,
  'bare-fields': bareFields,
  'row-parts': rowParts,
  columns,
  // As `picker-placed`, and rows made by one `map` count too
  'picker-rows': run => {
    const pickers = named(run, 'Picker').filter(
      p => descendants(run, p, 'PickerItem').length,
    );
    if (!pickers.length)
      return fail('no `Picker` of `PickerItem`s of the run’s own');
    for (const p of pickers) {
      const w = inside(run, p, ['Window']);
      if (w ? titled(run, w) : has(p, 'label'))
        return pass(
          `${where(p)} ${w ? `in ${where(w)} with a Title` : 'with a `label`, in no Window'}`,
        );
    }
    return fail(
      `${where(pickers[0])}: ${inside(run, pickers[0], ['Window']) ? 'its Window has no Title' : 'no Window and no `label`'}`,
    );
  },
  'rows-added': run => {
    const opens = codeLines(run).filter(l => /\bopenScreen\(/.test(l.text));
    if (!opens.length) return fail('no `openScreen()` call of the run’s own');
    const beside = [
      ...named(run, 'Button'),
      ...run.elements.filter(
        e => e.kind === 'raw' && run.own(e) && /^(?:button|a)$/.test(e.name),
      ),
    ];
    if (beside.length)
      return fail(`beside the list: ${list(beside.map(where))}`);
    // The rows may come from the template's own list of things
    const lists = named(run, 'Picker', { own: false }).filter(
      p => p.file === opens[0].file,
    );
    return lists.length === 1
      ? pass(`${where(lists[0])}: the screen’s one list`)
      : fail(`${lists.length} \`Picker\`s in ${opens[0].file}, not one`);
  },
  'progress-value': run => {
    const values = [
      ...named(run, 'PickerItemValue').filter(v =>
        /progress/.test(attrText(v, 'variant') ?? ''),
      ),
      ...named(run, 'LedgerRow'),
      ...named(run, 'Readout').filter(r => has(r, 'max')),
    ];
    return values.length
      ? pass(where(values[0]))
      : fail(
          'no `PickerItemValue variant="progress"`, `LedgerRow` or `Readout` with a `max`',
        );
  },
  // The mark of what is done: a `Tag`, or the row's own value or detail
  'done-mark': run => {
    const { marks } = rowMarks(
      run,
      /\b(?:done|complete|completed|finished)\b/i,
    );
    return marks.length
      ? plain(marks)
      : fail('no `Tag`, value or detail of a row that says it is done');
  },
  'unread-mark': run => {
    const { marks, parts } = rowMarks(run, /\b(?:new|unread|not read)\b/i);
    if (marks.length) return plain(marks);
    // The word may come from a variable
    return parts.length
      ? { verdict: 'judge' }
      : fail('no `Tag`, value or detail of a row that marks a letter');
  },
  // Two answers: a list, or the question's `Button`s (C-WINDOW-11)
  answers: run => {
    const rows = SWEEP_CHECKS['picker-rows'](run);
    if (rows.verdict === 'pass') return rows;
    const buttons = named(run, 'Button').filter(b =>
      inside(run, b, ['Actions']),
    );
    return buttons.length
      ? pass(`${list(buttons.map(where))} in an \`Actions\``)
      : fail(
          'no `Picker` placed as it should be, and no `Button` in `Actions`',
        );
  },
  // As a row's parts; next to `Button`s the words are the judge's to read
  'price-said': run => {
    if (named(run, 'PickerItem').length) return rowParts(run);
    const buttons = named(run, 'Button');
    if (!buttons.length) return fail('no `PickerItem` and no `Button`');
    const spans = run.elements.filter(
      e =>
        e.kind === 'raw' &&
        run.own(e) &&
        (has(e, 'className') || has(e, 'style')) &&
        inside(run, e, ['Button']),
    );
    return spans.length
      ? fail(`a part of the run’s own in a button: ${list(spans.map(where))}`)
      : { verdict: 'judge' };
  },
  // A row refuses; a `Button` is disabled, and its reason is the judge's to read
  'refused-answer': run => {
    if (named(run, 'PickerItem').length) return refusedShort(run);
    return named(run, 'Button').some(b => has(b, 'disabled'))
      ? { verdict: 'judge' }
      : fail('no `PickerItem` with a `refusal` and no disabled `Button`');
  },
  // Disabled with a note is read here; whether a `refusal` says this reason or
  // the gold's is for the judge
  unavailable: run => {
    const disabled = disabledWithNote(run);
    if (disabled.verdict === 'pass') return disabled;
    return named(run, 'PickerItem').some(i => has(i, 'refusal') || spreads(i))
      ? JUDGE
      : disabled;
  },
  // A `Ledger` passes and a table of one's own fails; the rest is the judge's
  listed: run => {
    const rows = named(run, 'LedgerRow');
    if (rows.length) return pass(where(rows[0]));
    const own = run.elements.filter(
      e =>
        e.kind === 'raw' && run.own(e) && /^(?:table|ul|ol|dl)$/.test(e.name),
    );
    return own.length
      ? fail(`a list of the run’s own: ${list(own.map(where))}`)
      : { verdict: 'judge' };
  },

  tabs: run => {
    const [tabs, none] = needs(run, ['Tabs']);
    if (none) return none;
    const missing = ['TabList', 'Tab', 'TabPanel'].filter(
      n => !descendants(run, tabs[0], n).length,
    );
    return missing.length
      ? fail(`${where(tabs[0])} holds no ${oneOf(missing)}`)
      : pass(`${where(tabs[0])} with its list and panel`);
  },
  'tabs-named': run => {
    const found = cited(run, ['C-TABS-1', 'A-TABS-1']);
    if (found) return found;
    const [lists, none] = needs(run, ['TabList']);
    if (none) return none;
    const parts = anyNamed(run, ['Tab', 'TabPanel']);
    return all(
      [has(lists[0], 'aria-label'), `${where(lists[0])} \`aria-label\``],
      [
        parts.length > 1 && parts.every(p => has(p, 'value')),
        'a `value` on every `Tab` and `TabPanel`',
      ],
    );
  },
  'tabs-arrows': run => {
    const [tabs, none] = needs(run, ['Tabs']);
    if (none) return none;
    if (attrString(tabs[0], 'keys') !== 'arrows')
      return fail(`${where(tabs[0])}: no \`keys="arrows"\``);
    return (
      wrote(codeLines(run), /\bArrow(?:Left|Right)\b/, 'the arrows handled') ??
      pass(`${where(tabs[0])} \`keys="arrows"\``)
    );
  },

  'on-off-setting': run => {
    const [found, none] = settings(run);
    if (none) return none;
    const both = found.filter(e => {
      const values = resolved(run, e, 'values');
      return /['"`]Off['"`]/.test(values) && /['"`]On['"`]/.test(values);
    });
    if (both.length) return pass(`${where(both[0])} with Off and On`);
    // Values from the game's data (`setting.values`) can't be read here
    return found.some(e => !/['"`]/.test(resolved(run, e, 'values')))
      ? JUDGE
      : fail(`${where(found[0])}: its \`values\` aren’t Off and On`);
  },
  range: run => {
    const [found, none] = settings(run);
    if (none) return none;
    const ranges = found.filter(isRange);
    return ranges.length
      ? pass(`${where(ranges[0])} stops at its ends`)
      : fail(`${where(found[0])}: no \`range\`, no \`first\` and \`last\``);
  },
  steppers: run => {
    const [found, none] = settings(run, ['Stepper', 'StepperControl']);
    return none ?? pass(where(found[0]));
  },
  wheels: run => {
    const [found, none] = settings(run);
    return none ?? pass(where(found[0]));
  },
  'goes-round': run => {
    const [found, none] = needs(run, SETTINGS);
    if (none) return none;
    const ends = found.filter(
      e => isRange(e) || has(e, 'first') || has(e, 'last'),
    );
    return ends.length
      ? fail(`stops at an end: ${list(ends.map(where))}`)
      : pass(`${where(found[0])} goes round`);
  },
  'form-submit': run => {
    const [forms, none] = needs(run, ['Form']);
    if (none) return none;
    const good = forms.filter(
      f =>
        has(f, 'onSubmit') &&
        descendants(run, f, 'Button').some(
          b => attrString(b, 'type') === 'submit',
        ),
    );
    // Whether its values are read from `onSubmit` is the judge's to say
    return good.length
      ? JUDGE
      : fail(
          `${where(forms[0])}: no \`onSubmit\` or no \`Button type="submit"\` in it`,
        );
  },
  'field-error': run => {
    const errors = [
      ...named(run, 'FieldError'),
      ...anyNamed(run, ['TextField', 'Stepper']).filter(
        f => has(f, 'error') && !always(f, 'error'),
      ),
    ];
    // Whether it says the right thing, while it is so, is the judge's to say
    return errors.length
      ? JUDGE
      : fail('no `error` on a field and no `FieldError`');
  },
  'text-max': run => {
    const [fields, none] = needs(run, ['TextField', 'TextInput']);
    if (none) return none;
    const set = fields.filter(f =>
      /SIGN_MAX|LETTER\.max|^\{?32\}?$/.test(attrText(f, 'maxLength') ?? ''),
    );
    return set.length
      ? pass(`${where(set[0])} maxLength=${attrText(set[0], 'maxLength')}`)
      : fail(
          `${where(fields[0])}: maxLength is ${attrText(fields[0], 'maxLength') ?? 'not set'}`,
        );
  },

  timer: run => {
    const [timers, none] = needs(run, ['Timer']);
    if (none) return none;
    return has(timers[0], 'duration') && has(timers[0], 'remaining')
      ? pass(where(timers[0]))
      : fail(`${where(timers[0])}: no \`duration\` or \`remaining\``);
  },
  'timer-named': run => {
    const [timers, none] = needs(run, ['Timer']);
    if (none) return none;
    return has(timers[0], 'aria-label')
      ? pass(`${where(timers[0])} \`aria-label\``)
      : fail(`${where(timers[0])}: no \`aria-label\` of its own`);
  },
  'icons-in-controls': run => {
    const loose = anyNamed(run, [
      'IconButton',
      'IconToggle',
      'PixelIcon',
    ]).filter(i => !inside(run, i, ['Controls']));
    if (loose.length)
      return fail(`an icon outside \`Controls\`: ${list(loose.map(where))}`);
    const drawn = run.elements.filter(
      e => run.own(e) && /^[✕✖×←⟵‹]$/.test(textOf(e)),
    );
    return drawn.length
      ? fail(`an icon of the run’s own: ${list(drawn.map(where))}`)
      : pass('no icon outside `Controls`');
  },
};

export const CHECKS = {
  ...SWEEP_CHECKS,
  'no-own-text': noOwnText,
  'no-own-keys': noOwnKeys,
  screen: run => screenShape(run, { title: false }),
  'screen-window': run => screenShape(run, { window: true }),

  'icon-toggle': run => {
    const toggles = named(run, 'IconToggle');
    if (!toggles.length) return fail('no `IconToggle` of the run’s own');
    const good = toggles.filter(
      t =>
        has(t, 'icon') && has(t, 'pressedIcon') && inside(run, t, ['Controls']),
    );
    return good.length
      ? pass(
          `${where(good[0])} with \`icon\` and \`pressedIcon\`, in \`Controls\``,
        )
      : fail(
          `${where(toggles[0])}: ${!inside(run, toggles[0], ['Controls']) ? 'not in `Controls`' : 'no `icon` or `pressedIcon`'}`,
        );
  },
  'icon-toggle-look': run => {
    const toggles = named(run, 'IconToggle');
    if (!toggles.length) return fail('no `IconToggle` of the run’s own');
    return (
      noLook(run, ['IconToggle', 'Controls']) ??
      pass(
        `${where(toggles[0])} and its Controls carry no \`className\` or \`style\``,
      )
    );
  },
  'controls-placed': run => {
    const found = findingsOf(run, ['C-STAGE-10']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    const controls = named(run, 'Controls');
    if (!controls.length) return fail('no `Controls` of the run’s own');
    for (const c of controls) {
      const around = atStageLevel(run, c);
      if (around.length)
        return fail(`${where(c)} sits in ${list(around.map(where))}`);
    }
    return pass(`${where(controls[0])} straight in the Stage`);
  },

  notify: run => notifyUsed(run),
  'notify-no-question': run => notifyUsed(run, { noQuestion: true }),
  'notification-look': run => {
    const notes = named(run, 'Notification', { own: false });
    if (!notes.length) return fail('no `Notification`');
    return (
      noLook(run, ['Notification']) ??
      pass(`${where(notes[0])} carries no \`className\` or \`style\``)
    );
  },
  'announced-once': run => {
    const live = noAriaLive(run);
    if (live) return live;
    const announce = run.calls.filter(
      c => c.blip === 'useAnnounce' && run.isOwnLine(c.file, c.line),
    );
    return announce.length
      ? fail(
          `\`useAnnounce\` besides notify: ${list(announce.map(c => `${c.file}:${c.line}`))}`,
        )
      : pass(
          'no `aria-live` and no `useAnnounce` of the run’s own, no A-HOOKS-1 finding',
        );
  },
  'no-timer': noTimer,
  'notify-no-timer': run => {
    const used = notifyUsed(run);
    return used.verdict === 'fail' ? used : noTimer(run);
  },

  'menu-screen': run => {
    const screen = screenShape(run);
    if (screen.verdict === 'fail') return screen;
    const windows = named(run, 'Window');
    if (windows.length !== 1)
      return fail(`${windows.length} \`Window\`s of the run’s own, not one`);
    if (!titled(run, windows[0]))
      return fail(`${where(windows[0])} has no \`Title\``);
    const pickers = descendants(run, windows[0], 'Picker');
    if (!pickers.length || !descendants(run, pickers[0], 'PickerItem').length)
      return fail(
        `${where(windows[0])} holds no \`Picker\` of \`PickerItem\`s`,
      );
    const buttons = named(run, 'Button').filter(
      b => !inside(run, b, ['Confirm', 'Dialog']),
    );
    if (buttons.length)
      return fail(`a \`Button\` beside the list: ${list(buttons.map(where))}`);
    return pass(
      `${where(windows[0])}: one titled Window with a Picker, no Button beside it`,
    );
  },
  'one-accent': run => {
    const found = findingsOf(run, ['P-MENU-SCREEN-3']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    const accents = named(run, 'PickerItem').filter(i =>
      /accent/.test(attrText(i, 'variant') ?? ''),
    );
    const continued = accents.find(i => rowIs(i, 'continue'));
    // Another accent only when there is no save (`hasSave ? undefined : 'accent'`) is allowed
    const others = accents.filter(i => i !== continued);
    if (
      continued &&
      others.every(i => conditional(i, 'variant')) &&
      others.length
    )
      accents.splice(0, accents.length, continued);
    if (accents.length !== 1)
      return fail(
        `${accents.length} accent \`PickerItem\`s, not one${accents.length ? `: ${list(accents.map(where))}` : ''}`,
      );
    const [item] = accents;
    if (!rowIs(item, 'continue'))
      return fail(`${where(item)}: the accent item is not Continue`);
    // It may keep it while disabled (no save): the kit then draws it as any
    // disabled item
    return pass(`${where(item)}: the one accent item, Continue`);
  },
  'named-by-title': titleWithoutFigure,
  'pack-named': packNamed,
  'title-short': run => {
    const titles = named(run, 'ScreenTitle');
    if (!titles.length) return fail('no `ScreenTitle` of the run’s own');
    const text = textOf(titles[0]).replace(
      /\{\s*(['"`])((?:\\.|(?!\1)[^\\$])*)\1\s*\}/g,
      '$2',
    );
    if (text.includes('{'))
      return fail(
        `${where(titles[0])} says “${text}”: not written out, so its length can’t be read`,
      );
    return text.length <= 17
      ? pass(`${where(titles[0])} “${text}”, ${text.length} characters`)
      : fail(`${where(titles[0])} “${text}”, ${text.length} characters`);
  },
  'continue-disabled': run => disabledWithNote(run, 'continue'),

  'max-length': run => {
    const fields = named(run, 'TextField');
    if (!fields.length) return fail('no `TextField` of the run’s own');
    const set = fields.filter(f =>
      /NAME_MAX|^\{?8\}?$/.test(attrText(f, 'maxLength') ?? ''),
    );
    return set.length
      ? pass(`${where(set[0])} maxLength=${attrText(set[0], 'maxLength')}`)
      : fail(
          `${where(fields[0])}: maxLength is ${attrText(fields[0], 'maxLength') ?? 'not set'}`,
        );
  },
  'no-picker-in-form': run => {
    const found = findingsOf(run, ['C-WINDOW-1']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    const forms = named(run, 'Form');
    if (!forms.length) return fail('no `Form` of the run’s own');
    const inForm = forms.flatMap(f => descendants(run, f, 'Picker'));
    return inForm.length
      ? fail(`a \`Picker\` in the Form: ${list(inForm.map(where))}`)
      : pass(`${where(forms[0])} holds no Picker`);
  },
  'form-window': run => {
    // The stacked window, or a Dialog or Window holding the form instead
    const windows = [
      ...named(run, 'PickerWindow'),
      ...['Dialog', 'Window']
        .flatMap(n => named(run, n))
        .filter(w => descendants(run, w, 'Form').length),
    ];
    if (!windows.length)
      return fail('no window of the run’s own holding the form');
    for (const w of windows) {
      const form = descendants(run, w, 'Form')[0];
      const steps = [
        [titled(run, w), 'a Title'],
        [Boolean(form), 'a Form'],
        [
          Boolean(form && descendants(run, form, 'Actions').length),
          'its Actions in the Form',
        ],
        [descendants(run, w, 'Legend').length > 0, 'a Legend'],
      ];
      const missing = steps.filter(([ok]) => !ok).map(([, said]) => said);
      if (!missing.length)
        return pass(`${where(w)}: a Title, a Form with its Actions, a Legend`);
      if (w === windows.at(-1))
        return fail(`${where(w)} lacks ${missing.join(', ')}`);
    }
    return fail('no PickerWindow');
  },
  'one-primary': run => {
    const found = findingsOf(run, ['C-BUTTON-3']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    for (const w of named(run, 'PickerWindow')) {
      const primary = descendants(run, w, 'Button').filter(b => {
        const v = attrText(b, 'variant');
        return !v || /primary/.test(v);
      });
      if (primary.length > 1)
        return fail(
          `${where(w)}: ${primary.length} primary Buttons: ${list(primary.map(where))}`,
        );
    }
    return pass('no window with two primary Buttons, no C-BUTTON-3 finding');
  },
  stacked,
  'no-own-focus': run => {
    const own = ownLines(run).filter(
      l =>
        !l.css &&
        /\.focus\(|\bautoFocus\b|\btabIndex\b|\bfocus-visible\b/.test(l.text),
    );
    return own.length
      ? fail(
          `focus handled by the run: ${list(own.map(l => `${l.file}:${l.line}`))}`,
        )
      : pass('no `.focus()`, `autoFocus` or `tabIndex` of the run’s own');
  },

  typewriter: run => {
    const tw = named(run, 'Typewriter');
    if (!tw.length) return fail('no `Typewriter` of the run’s own');
    const reveal = ownLines(run).filter(
      l =>
        /\.slice\(\s*0\s*,/.test(l.text) &&
        /set(?:Timeout|Interval)|requestAnimationFrame/.test(
          run.files.find(f => f.rel === l.file).source,
        ),
    );
    return reveal.length
      ? fail(
          `a reveal of the run’s own beside it: ${list(reveal.map(l => `${l.file}:${l.line}`))}`,
        )
      : pass(`${where(tw[0])}`);
  },
  'typewriter-rate': run => {
    const tw = named(run, 'Typewriter');
    if (!tw.length) return fail('no `Typewriter` of the run’s own');
    for (const t of tw) {
      // A count of the run's own: its rate isn't in the code, the judge reads it
      if (has(t, 'typed')) return { verdict: 'judge' };
      const rate = attrText(t, 'rate');
      if (rate === null) continue;
      const n = Number(rate.replace(/[{}]/g, ''));
      if (!Number.isFinite(n))
        return fail(`${where(t)} rate=${rate}: not a number written out`);
      if (n > 100) return fail(`${where(t)} rate=${n}`);
    }
    return pass(
      `${list(tw.map(t => `${where(t)} rate=${attrText(t, 'rate') ?? 'the kit’s 30'}`))}`,
    );
  },
  'line-in-window': run => {
    const lines = [...named(run, 'Line'), ...named(run, 'Typewriter')];
    if (!lines.length)
      return fail('no `Line` or `Typewriter` of the run’s own');
    const loose = lines.filter(
      l => !inside(run, l, ['Window', 'PickerWindow', 'SpeechBubble']),
    );
    return loose.length
      ? fail(`not in a Window: ${list(loose.map(where))}`)
      : pass(`${list(lines.map(where))}: in a Window or SpeechBubble`);
  },
  'no-aria-live': run =>
    noAriaLive(run) ??
    pass('no `aria-live` of the run’s own, no A-HOOKS-1 finding'),

  meter: run => {
    const found = findingsOf(run, ['C-METER-1', 'C-METER-2']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    const meters = named(run, 'Meter');
    if (!meters.length) return fail('no `Meter` of the run’s own');
    const styled = meters.filter(m => has(m, 'className') || has(m, 'style'));
    if (styled.length)
      return fail(`a look of its own: ${list(styled.map(where))}`);
    const missing = meters.filter(m => !has(m, 'value') || !has(m, 'max'));
    if (missing.length)
      return fail(`${where(missing[0])}: no \`value\` or \`max\``);
    return pass(
      `${meters.length} Meters with value and max, no look of their own, no C-METER finding`,
    );
  },
  'readout-max': run => {
    const readouts = named(run, 'Readout').filter(r => has(r, 'max'));
    return readouts.length
      ? pass(`${where(readouts[0])} with a \`max\``)
      : fail('no `Readout` with a `max` of the run’s own');
  },
  'rest-refused': run => {
    const short = refusedShort(run, 'rest');
    if (short.verdict === 'fail') return short;
    const disabled = named(run, 'PickerItem').filter(
      i => rowIs(i, 'rest') && disabledForGold(i),
    );
    return disabled.length
      ? fail(`${where(disabled[0])} is \`disabled\` too`)
      : short;
  },
  'refused-short': run => refusedShort(run),
  'disabled-note': run => disabledWithNote(run),
  readout: run => {
    const readouts = named(run, 'Readout');
    return readouts.length
      ? pass(where(readouts[0]))
      : fail('no `Readout` of the run’s own');
  },
  'picker-in-titled-window': run => pickerInTitledWindow(run),
  'picker-in-titled-window-values': run =>
    pickerInTitledWindow(run, { values: true }),
  'items-picker': run => {
    const pickers = packPickers(run).filter(
      p => descendants(run, p, 'PickerItem').length,
    );
    if (!pickers.length)
      return fail('no `Picker` of `PickerItem`s of the run’s own');
    const placed = pickers.find(p => {
      const w = inside(run, p, ['Window']);
      return w ? titled(run, w) : has(p, 'label');
    });
    if (!placed)
      return fail(
        `${where(pickers[0])}: in no \`Window\` with a \`Title\`, nor on the stage with a \`label\``,
      );
    // Only the pack's own rows: the members' HP stands in a window of its own
    const inPack = name =>
      named(run, name).filter(e => !inMemberWindow(run, e));
    // A `note` may say something else (why the Rope can't be used)
    const counted =
      ['PickerItemValue', 'PickerItemDetail', 'Tag'].some(part =>
        inPack(part).some(e => inside(run, e, ['PickerItem'])),
      ) ||
      inPack('PickerItem').some(i =>
        /count|×/i.test(attrText(i, 'note') ?? ''),
      );
    if (!counted) return fail('no part of a row and no `note` holds a count');
    const keys = keyListeners(run);
    return keys.length
      ? fail(`a key listener is left: ${list(keys)}`)
      : pass(`${where(placed)}, its counts in the rows`);
  },

  'picker-placed': run => {
    const pickers = named(run, 'Picker').filter(
      p => descendants(run, p, 'PickerItem').length > 1,
    );
    if (!pickers.length)
      return fail('no `Picker` of `PickerItem`s of the run’s own');
    for (const p of pickers) {
      const w = inside(run, p, ['Window']);
      if (w ? titled(run, w) : has(p, 'label'))
        return pass(
          `${where(p)} ${w ? `in ${where(w)} with a Title` : 'with a `label`, in no Window'}`,
        );
    }
    return fail(
      `${where(pickers[0])}: ${inside(run, pickers[0], ['Window']) ? 'its Window has no Title' : 'no Window and no `label`'}`,
    );
  },
  'search-row': run => {
    const groups = named(run, 'PickerGroup').filter(
      g => attrString(g, 'pinned') === 'top',
    );
    if (!groups.length)
      return fail('no `PickerGroup pinned="top"` of the run’s own');
    const fields = groups
      .flatMap(g => descendants(run, g, 'PickerItemField'))
      .filter(f => has(f, 'placeholder'));
    return fields.length
      ? pass(`${where(fields[0])} with a \`placeholder\`, in a top PickerGroup`)
      : fail(
          `${where(groups[0])} holds no \`PickerItemField\` with a \`placeholder\``,
        );
  },
  position: run => {
    const pickers = named(run, 'Picker').filter(p => has(p, 'position'));
    return pickers.length
      ? pass(`${where(pickers[0])} \`position\``)
      : fail('no `Picker` with `position`');
  },
  empty: run => {
    const found = findingsOf(run, ['C-EMPTY-1']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    const empties = named(run, 'Empty').filter(e => has(e, 'why'));
    return empties.length
      ? pass(`${where(empties[0])} with a \`why\``)
      : fail('no `Empty` with a `why` of the run’s own');
  },
  'empty-in-content': run => {
    const found = findingsOf(run, ['C-EMPTY-1']);
    if (found.length) return fail(`blip validate: ${cite(found)}`);
    const empties = named(run, 'Empty').filter(
      e => has(e, 'why') && inside(run, e, ['Content']),
    );
    return empties.length
      ? pass(`${where(empties[0])} with a \`why\`, in Content`)
      : fail('no `Empty` with a `why` in a `Content`');
  },
  'members-stacked': run => {
    const windows = named(run, 'PickerWindow').filter(
      w =>
        has(w, 'item') &&
        inside(run, w, ['Picker']) &&
        titled(run, w) &&
        descendants(run, w, 'PickerItem').length,
    );
    return windows.length
      ? pass(
          `${where(windows[0])}: hangs from a row, titled, listing PickerItems`,
        )
      : fail('no `PickerWindow` hung from a row with a Title and PickerItems');
  },
  'go-on-shown': run => {
    // A line of the screen's own saying how to go on, beside or instead of the kit's
    const said = ownLines(run).filter(
      l =>
        !l.css &&
        /\b(?:press|tap|click)\b[^'"`<]*\b(?:go on|continue|carry on|move on)\b|any key to/i.test(
          l.text,
        ) &&
        !/\bkeys=|\btouch=/.test(l.text),
    );
    if (said.length)
      return fail(
        `a line of the screen’s own says how to go on: ${list(said.map(l => `${l.file}:${l.line}`))}`,
      );
    const legends = named(run, 'Legend');
    if (legends.length) return pass(`${where(legends[0])}`);
    const accents = named(run, 'PickerItem').filter(i =>
      /accent/.test(attrText(i, 'variant') ?? ''),
    );
    return accents.length
      ? pass(`${where(accents[0])} accent`)
      : fail('no `Legend` and no accent `PickerItem` of the run’s own');
  },
  'ledger-or-readout': run => {
    const parts = [
      ...named(run, 'Ledger'),
      ...named(run, 'LedgerRow'),
      ...named(run, 'Readout'),
    ];
    return parts.length
      ? pass(list(parts.map(where)))
      : fail('no `Ledger`, `LedgerRow` or `Readout` of the run’s own');
  },
};

/**
 * Answers one statement by its check: `pass` or `fail`, or `judge` when the
 * code can't tell and the judge is asked. A check that throws (`blip validate`
 * did not run, a bug) stops the collect, naming the run: an error answer would
 * drop the run from the measure without a word
 */
export const runCheck = (run, id) => {
  const check = CHECKS[id];
  if (!check) throw new Error(`No check "${id}" (lib/checks.mjs)`);
  try {
    return check(run);
  } catch (error) {
    throw new Error(`check ${id} on ${run.dir}: ${error.message}`, {
      cause: error,
    });
  }
};
