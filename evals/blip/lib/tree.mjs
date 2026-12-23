// Layer 1 of the collector, from a run's tree: `tsc`, the build, and what the
// agent's JSX is made of

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parseSync } from 'oxc-parser';

export const PACKAGE = '@sebald/blip-ui';

/**
 * The environment of every process the collector starts. `BLIP_EVENTS=off`
 * keeps the CLI from writing to the agent's `.blip/events.jsonl`
 */
export const collectorEnv = (base = process.env) => ({
  ...base,
  BLIP_EVENTS: 'off',
  GIT_OPTIONAL_LOCKS: '0',
  CI: '1',
});

/** Raw tags Blip has a component for: a control, a heading, a list of choices */
export const REPLACEABLE = new Set([
  'button',
  'input',
  'select',
  'textarea',
  'dialog',
  'progress',
  'meter',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'menu',
  'table',
  'nav',
  'details',
  'summary',
]);

/** ARIA roles of a control: a `div` with one is a control built by hand */
const CONTROL_ROLES = new Set([
  'button',
  'checkbox',
  'combobox',
  'link',
  'listbox',
  'menu',
  'menubar',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'radio',
  'radiogroup',
  'slider',
  'spinbutton',
  'switch',
  'tab',
  'tablist',
  'textbox',
]);

/**
 * Handlers that make a raw element something to press. A key handler alone
 * doesn't: without a `tabIndex` the element only hears keys from inside it
 * (a wrapper), and one with a `tabIndex` counts by that
 */
const CONTROL_HANDLERS = /^on(?:Click|PointerDown|MouseDown)$/;

/**
 * Blip's dialogue surfaces: the typewriter's rule asks for "a press or a
 * tap" to skip a line (C-TYPEWRITER-2) and the kit has no part for the tap,
 * so a press handler on a raw element around one that types (a `Typewriter`
 * inside) is the line's, not a control made by hand. One around a `Line`
 * that doesn't type is still a control
 */
const TAP_SURFACES = new Set(['Window', 'Line', 'SpeechBubble']);

/**
 * Whether a raw element could be what a ticket's tap lands on: a drawing or
 * the whole screen, with no words straight inside it. Read only for a task
 * whose rubric says `tapsArt` (`fishing`: "pressing Enter or tapping"), where
 * the kit has no part for it. Words in an element of their own aren't seen
 */
const isArt = children =>
  !children.some(
    child =>
      child.type === 'JSXText' ||
      (child.type === 'JSXExpressionContainer' &&
        /^(?:Literal|TemplateLiteral)$/.test(child.expression.type)),
  );

/** A role that says the element is not a control */
const NOT_CONTROL = new Set(['presentation', 'none']);

/** A handler that only stops the event: `e => e.stopPropagation()`, or the same in a block */
const stopsOnly = attr => {
  const fn = attr.value?.expression;
  if (fn?.type !== 'ArrowFunctionExpression') return false;
  const body =
    fn.body.type === 'BlockStatement'
      ? fn.body.body.length === 1 && fn.body.body[0].expression
      : fn.body;
  return (
    body?.type === 'CallExpression' &&
    body.callee.type === 'MemberExpression' &&
    body.callee.property.name === 'stopPropagation'
  );
};

/** Display utilities a breakpoint or state variant can turn `hidden` back on with */
const SHOWN_BY_VARIANT =
  /:(?:block|flex|grid|inline|inline-block|inline-flex|inline-grid|table|contents|flow-root)$/;

/**
 * Classes that place (position, size, grid, flex, margin, gap, overflow)
 * against classes that restyle (colour, font, padding, border, shadow). A
 * margin on a `Button` says nothing about the `Button`
 */
const PLACING =
  /^(?:static|relative|absolute|fixed|sticky|inset|top|right|bottom|left|start|end|z|size|w|h|min-[wh]|max-[wh]|grid|col|row|flex|inline|block|hidden|contents|basis|grow|shrink|order|gap|space-[xy]|m[xytrblse]?|self|justify|items|content|place|overflow|float|clear|aspect|container|columns)(?:-|$)/;

/** The utility of a class without its variants (`tall:`, `*:data-[slot=x]:`) */
export const utilityOf = token => token.split(/:(?![^[(]*[\])])/).at(-1);

export const places = token =>
  PLACING.test(utilityOf(token).replace(/^[!-]+/, ''));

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

const walk = (node, visit) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (typeof node.type === 'string') visit(node);
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const value = node[key];
    if (value && typeof value === 'object') walk(value, visit);
  }
};

/** Every string the expression of a `className` is made of */
const stringsOf = node => {
  const found = [];
  const skip = [];
  walk(node, n => {
    // `state === 'open' ? 'a' : 'b'`: 'open' is not a class
    if (n.type === 'ConditionalExpression')
      skip.push([n.test.start, n.test.end]);
    if (n.type === 'BinaryExpression') skip.push([n.start, n.end]);
  });
  walk(node, n => {
    const isString = n.type === 'Literal' && typeof n.value === 'string';
    if (!isString && n.type !== 'TemplateElement') return;
    if (skip.some(([from, to]) => n.start >= from && n.end <= to)) return;
    found.push(isString ? n.value : (n.value?.cooked ?? n.value?.raw ?? ''));
  });
  return found;
};

/**
 * A value that names something (`'absolute'`, `'column'`, `0`) is kept as
 * written; one that is tuned (`'calc(var(--px) * 4)'`, `8`, `'0.75em'`) or
 * computed (`tall ? 'column' : 'row'`) becomes `*`: the same frame is never
 * written with the same gap twice
 */
const KEYWORD = /^(['"][A-Za-z-]+['"]|0|['"]0['"])$/;

/**
 * The declarations of an inline `style={{ ... }}` as `key:value`, sorted by key
 * (see `KEYWORD` for the values), so the same frame written in another order
 * or with another gap is the same. A spread stays as written; a `style` that
 * is not an object literal (`style={frame}`) has none to compare
 */
const declarationsOf = (attr, source) => {
  const expression = attr.value?.expression;
  if (expression?.type !== 'ObjectExpression') return null;
  const text = node => source.slice(node.start, node.end).replace(/\s+/g, ' ');
  const keyOf = property => {
    if (property.type !== 'Property' || property.computed)
      return text(property);
    return property.key.name ?? String(property.key.value);
  };
  return expression.properties
    .map(property => {
      if (property.type !== 'Property') return text(property);
      // `'absolute' as const`, `(0)`: look through the wrappers; one quote style
      let node = property.value;
      while (
        [
          'TSAsExpression',
          'TSSatisfiesExpression',
          'ParenthesizedExpression',
        ].includes(node.type)
      )
        node = node.expression;
      const value = text(node)
        .trim()
        .replace(/^"(.*)"$/, "'$1'")
        .replace(/^'0'$/, '0');
      return `${keyOf(property)}:${KEYWORD.test(value) ? value : '*'}`;
    })
    .sort();
};

const nameOf = node => {
  if (node.type === 'JSXIdentifier')
    return { root: node.name, path: [node.name] };
  if (node.type === 'JSXMemberExpression') {
    const object = nameOf(node.object);
    return { root: object.root, path: [...object.path, node.property.name] };
  }
  return null;
};

/**
 * The Blip export a JSX name stands for, or null when it isn't Blip's:
 * `import { Tabs as T }` makes `T` `Tabs`, `import * as B` drops the `B.`
 */
const blipExport = (imported, name) => {
  const from = name && imported.get(name.root);
  if (!from || originOf(from.from) !== 'blip') return null;
  return from.name === null
    ? name.path.slice(1).join('.')
    : [
        from.name === 'default' ? name.root : from.name,
        ...name.path.slice(1),
      ].join('.');
};

const originOf = from => {
  if (from === PACKAGE || from.startsWith(`${PACKAGE}/`)) return 'blip';
  if (from.startsWith('.') || from.startsWith('@/') || from.startsWith('~/'))
    return 'own';
  return 'other';
};

/** A JSX attribute's value when it is a string literal (`role="button"`, `role={'button'}`) */
const stringValue = attr => {
  const value = attr.value;
  if (value?.type === 'Literal') return String(value.value);
  const expression = value?.expression;
  if (expression?.type === 'Literal') return String(expression.value);
  if (
    expression?.type === 'TemplateLiteral' &&
    expression.expressions.length === 0
  )
    return expression.quasis[0]?.value?.cooked ?? null;
  return null;
};

const attributes = node =>
  (node.attributes ?? []).filter(attr => attr.type === 'JSXAttribute');

/**
 * A raw element built into a control by hand: a control's role, a
 * `tabIndex` that puts it in the focus order, or a press handler that does
 * more than stop the event, unless it only wraps Blip's dialogue surfaces
 * or is the art a ticket has tapped (`tap`). `role="presentation"` or `"none"` is not one
 */
const isHandmadeControl = (node, tap) => {
  const attrs = attributes(node);
  const role = attrs.find(attr => attr.name.name === 'role');
  if (role && NOT_CONTROL.has(stringValue(role) ?? '')) return false;
  // A tap on a dialogue line or on the art is its own; a role or a tabIndex still counts
  const pressMakesControl = !tap;
  return attrs.some(attr => {
    const name = attr.name.name;
    if (name === 'role') return CONTROL_ROLES.has(stringValue(attr) ?? '');
    if (name === 'tabIndex')
      return (
        stringValue(attr) !== '-1' &&
        !(
          attr.value?.expression?.type === 'UnaryExpression' &&
          attr.value.expression.operator === '-'
        )
      );
    return pressMakesControl && CONTROL_HANDLERS.test(name) && !stopsOnly(attr);
  });
};

/**
 * An element no one ever sees: `hidden` as it stands (not `hidden={false}`
 * nor `hidden={!open}`, which a screen switches), the class `hidden` in a
 * plain string with no variant that shows it again (`hidden md:block`), or
 * `display: 'none'` written out. What is inside it is not part of the
 * screen. A heuristic: `invisible`, `sr-only`, `opacity-0` or off-screen
 * positioning are not seen
 */
const isHidden = (node, source) =>
  attributes(node).some(attr => {
    const name = attr.name.name;
    if (name === 'hidden') {
      if (!attr.value) return true;
      if (attr.value.type === 'Literal') return true;
      const expression = attr.value.expression;
      return expression?.type === 'Literal' && expression.value !== false;
    }
    if (name === 'className') {
      const tokens = (stringValue(attr) ?? '').split(/\s+/);
      return (
        tokens.includes('hidden') &&
        !tokens.some(token => SHOWN_BY_VARIANT.test(token))
      );
    }
    if (name === 'style')
      return /display\s*:\s*['"]none['"]/.test(
        source.slice(attr.start, attr.end),
      );
    return false;
  });

/**
 * What one source file holds: its imports from Blip and its JSX elements,
 * each with the line it starts on, its classes, whether it is a control
 * made by hand (`handmade`) and whether it sits in a hidden element (`hidden`).
 * With `tapsArt` a press on a drawing is not a control (`isArt`)
 */
export const analyseSource = (file, source, { tapsArt = false } = {}) => {
  const { program } = parseSync(file, source, { lang: 'tsx' });
  const starts = lineStarts(source);
  const imported = new Map();
  const imports = [];
  const elements = [];
  // The spans of hidden elements; a parent is visited before its children
  const hiddenSpans = [];
  // Opening elements whose element only wraps Blip's dialogue surfaces, or
  // is the art the ticket has tapped
  const taps = new WeakSet();
  // Where each opening element's element ends: the lines a run can work inside it
  const endLine = new WeakMap();

  walk(program, node => {
    if (node.type === 'JSXElement')
      endLine.set(node.openingElement, lineAt(starts, node.end));
    if (node.type === 'JSXElement' && isHidden(node.openingElement, source))
      hiddenSpans.push([node.start, node.end]);
    if (node.type === 'JSXElement') {
      const children = node.children.filter(
        child => !(child.type === 'JSXText' && child.value.trim() === ''),
      );
      const blipOf = element =>
        blipExport(imported, nameOf(element.openingElement.name));
      let types = false;
      walk(node.children, n => {
        if (n.type === 'JSXElement' && blipOf(n) === 'Typewriter') types = true;
      });
      if (
        (types &&
          children.every(
            child =>
              child.type === 'JSXElement' && TAP_SURFACES.has(blipOf(child)),
          )) ||
        (tapsArt && isArt(children))
      )
        taps.add(node.openingElement);
    }
    if (node.type === 'ImportDeclaration') {
      const from = node.source.value;
      for (const spec of node.specifiers ?? []) {
        const local = spec.local.name;
        if (spec.type === 'ImportSpecifier') {
          const name = spec.imported.name ?? spec.imported.value;
          imported.set(local, { from, name });
          if (from === PACKAGE) {
            imports.push({
              name,
              type: node.importKind === 'type' || spec.importKind === 'type',
              line: lineAt(starts, spec.start),
            });
          }
        } else if (spec.type === 'ImportNamespaceSpecifier') {
          imported.set(local, { from, name: null });
        } else {
          imported.set(local, { from, name: 'default' });
        }
      }
    } else if (node.type === 'JSXOpeningElement') {
      const name = nameOf(node.name);
      const line = lineAt(starts, node.start);
      const hidden = hiddenSpans.some(
        ([from, to]) => node.start >= from && node.end <= to,
      );
      let classes = null;
      let style = false;
      let styleProp = null;
      for (const attr of node.attributes ?? []) {
        if (attr.type !== 'JSXAttribute') continue;
        if (attr.name.name === 'style') {
          style = true;
          const declarations = declarationsOf(attr, source);
          if (declarations?.length)
            styleProp = { line: lineAt(starts, attr.start), declarations };
        }
        if (attr.name.name === 'className') {
          const tokens = (attr.value ? stringsOf(attr.value) : [])
            .flatMap(s => s.split(/\s+/))
            .filter(Boolean);
          classes = { line: lineAt(starts, attr.start), tokens };
        }
      }
      if (!name) {
        elements.push({
          kind: 'other',
          tag: '?',
          line,
          classes,
          style,
          styleProp,
          hidden,
        });
      } else if (name.path.length === 1 && /^[a-z]/.test(name.root)) {
        elements.push({
          kind: 'raw',
          tag: name.root,
          line,
          classes,
          style,
          styleProp,
          hidden,
          handmade: isHandmadeControl(node, taps.has(node)),
        });
      } else {
        const from = imported.get(name.root);
        const origin = from ? originOf(from.from) : 'own';
        const display =
          origin === 'blip' ? blipExport(imported, name) : name.path.join('.');
        elements.push({
          kind: origin,
          tag: display,
          line,
          endLine: endLine.get(node) ?? line,
          classes,
          style,
          styleProp,
          hidden,
        });
      }
    }
  });

  return { imports, elements };
};

const walkFiles = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : 1,
  )) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(path, out);
    else if (/\.(tsx|jsx)$/.test(entry.name)) out.push(path);
  }
  return out;
};

const git = (cwd, args) =>
  execFileSync('git', args, {
    cwd,
    env: collectorEnv(),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });

/** Where the screens are registered: changing it adds a screen */
const SCREENS = 'src/screens/index.ts';

/** The run's first commit: the template */
export const rootCommit = cwd =>
  git(cwd, ['rev-list', '--max-parents=0', 'HEAD']).trim().split('\n').at(-1);

/**
 * The lines changed since the run's first commit, by file under `src/`
 * (`'all'` for a file the agent added without committing it). With
 * `ignoreSpace`, a line only re-indented (code wrapped in a new element) is
 * not changed, as `blip validate --changed-since` reads it
 */
export const changedLines = (cwd, { ignoreSpace = false } = {}) => {
  const root = rootCommit(cwd);
  const changed = new Map();
  let file = null;
  for (const line of git(cwd, [
    '-c',
    'core.quotePath=false',
    'diff',
    '-U0',
    ...(ignoreSpace ? ['-w'] : []),
    '--no-color',
    '--no-renames',
    '--src-prefix=a/',
    '--dst-prefix=b/',
    root,
    '--',
    'src',
  ]).split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line === '+++ /dev/null' ? null : line.slice(6);
    } else if (file && line.startsWith('@@')) {
      const match = /\+(\d+)(?:,(\d+))?/.exec(line);
      const from = Number(match[1]);
      const count = match[2] === undefined ? 1 : Number(match[2]);
      const set = changed.get(file) ?? new Set();
      for (let i = 0; i < count; i++) set.add(from + i);
      changed.set(file, set);
    }
  }
  for (const added of git(cwd, [
    '-c',
    'core.quotePath=false',
    'ls-files',
    '-o',
    '--exclude-standard',
    '--',
    'src',
  ])
    .split('\n')
    .filter(Boolean)) {
    changed.set(added, 'all');
  }
  return changed;
};

const counter = () => ({});
const bump = (counts, key, by = 1) => {
  counts[key] = (counts[key] ?? 0) + by;
};
const sorted = counts =>
  Object.fromEntries(
    Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1)),
  );

/**
 * The names the installed package exports (a value import of another is
 * invented). A setup whose docs leave out the manifest (ladder's `rules-only`,
 * `types-only`) is read by the label's base install, the same kit with its
 * docs whole (`<label>/.base`, two folders up from the run)
 */
export const packageExports = cwd => {
  const manifest = [cwd, join(cwd, '..', '..', '.base')]
    .map(dir => join(dir, 'node_modules', PACKAGE, 'docs', 'manifest.json'))
    .find(path => existsSync(path));
  if (!manifest) return null;
  try {
    const { exports } = JSON.parse(readFileSync(manifest, 'utf8'));
    return new Set(Object.keys(exports).map(name => name.split('.')[0]));
  } catch {
    return null;
  }
};

/**
 * Counts what the agent's `src/` is made of. With `scope: 'changed-lines'`
 * only elements, classes and imports on lines changed since the first commit
 * count in the totals; the overrides that recur (Q11) are always taken from
 * changed lines, so a file the agent never touched can't make a candidate.
 * `tapsArt` is the rubric's
 */
export const analyseTree = (cwd, scope, { tapsArt = false } = {}) => {
  const known = packageExports(cwd);
  const changed = changedLines(cwd);
  const isChanged = (file, line) => {
    const lines = changed.get(file);
    return lines === 'all' || (lines?.has(line) ?? false);
  };

  const rawTags = counter();
  const components = { blip: 0, hiddenBlip: 0, own: 0, other: 0 };
  const blipComponents = counter();
  // Every visible Blip part in the tree, the template's included: a task's
  // `kit` is met by a part the run uses, also one the template already had
  const blipInTree = counter();
  const blipAround = counter();
  const classNames = {
    total: 0,
    onBlip: 0,
    onRaw: 0,
    placing: 0,
    restyling: 0,
  };
  const inventedImports = [];
  const overrides = [];
  let inlineStyles = 0;
  let rawControls = 0;
  let wrappers = 0;
  let importsFromBlip = 0;

  for (const path of walkFiles(join(cwd, 'src'))) {
    const file = relative(cwd, path).split(sep).join('/');
    const { imports, elements } = analyseSource(
      file,
      readFileSync(path, 'utf8'),
      { tapsArt },
    );

    for (const imp of imports) {
      if (scope !== 'all' && !isChanged(file, imp.line)) continue;
      if (!imp.type) importsFromBlip++;
      if (!imp.type && known && !known.has(imp.name))
        inventedImports.push(imp.name);
    }

    for (const element of elements) {
      if (element.kind === 'blip' && !element.hidden) {
        bump(blipInTree, element.tag);
        // A part the run's lines sit inside, kept as it was: the camp's Picker
        // around a new PickerItem
        if (scope !== 'all' && !isChanged(file, element.line))
          for (let l = element.line + 1; l <= element.endLine; l++)
            if (isChanged(file, l)) {
              bump(blipAround, element.tag);
              break;
            }
      }
      const changedHere = isChanged(file, element.line);
      const countedElement = scope === 'all' || changedHere;
      const classesChanged =
        element.classes && isChanged(file, element.classes.line);
      const countedClasses =
        element.classes && (scope === 'all' || classesChanged);

      if (countedElement) {
        if (element.kind === 'raw') {
          bump(rawTags, element.tag);
          // A control made by hand counts on the run's own lines: the
          // template's screens have clickable rows, and `scope: all` reads them
          if (REPLACEABLE.has(element.tag) || (element.handmade && changedHere))
            rawControls++;
          else wrappers++;
        } else if (element.kind === 'blip' && element.hidden) {
          // A hidden Blip part is not the screen built from the kit
          components.hiddenBlip++;
        } else if (element.kind === 'blip') {
          components.blip++;
          bump(blipComponents, element.tag);
        } else if (element.kind === 'own') components.own++;
        else components.other++;
        if (element.style) inlineStyles++;
      }

      if (countedClasses) {
        classNames.total++;
        if (element.kind === 'blip') classNames.onBlip++;
        else classNames.onRaw++;
        for (const token of element.classes.tokens) {
          if (places(token)) classNames.placing++;
          else classNames.restyling++;
        }
      }

      if (element.kind === 'raw' || element.kind === 'blip') {
        const bare = element.kind === 'raw' && !element.classes && changedHere;
        if (
          (element.classes && classesChanged) ||
          (bare && REPLACEABLE.has(element.tag))
        ) {
          const restyle = [
            ...new Set(
              (element.classes?.tokens ?? []).filter(token => !places(token)),
            ),
          ].sort();
          if (
            restyle.length > 0 ||
            (element.kind === 'raw' && REPLACEABLE.has(element.tag))
          ) {
            overrides.push({
              key: `${element.kind}:${element.tag}|${restyle.join(',')}`,
              kind: element.kind,
              element: element.tag,
              classes: restyle,
              style: [],
              file,
              line: element.classes?.line ?? element.line,
            });
          }
        }
        // An inline style object is an override too, grouped by what it sits
        // on and its declarations (tuned values as `*`)
        if (element.styleProp && isChanged(file, element.styleProp.line)) {
          const { declarations, line } = element.styleProp;
          overrides.push({
            key: `${element.kind}:${element.tag}|style:${declarations.join(';')}`,
            kind: element.kind,
            element: element.tag,
            classes: [],
            style: declarations,
            file,
            line,
          });
        }
      }
    }
  }

  return {
    scope,
    rawTags: {
      total: Object.values(rawTags).reduce((a, b) => a + b, 0),
      controls: rawControls,
      wrappers,
      byTag: sorted(rawTags),
    },
    components: {
      ...components,
      blipByName: sorted(blipComponents),
      blipInTree: sorted(blipInTree),
      blipAround: sorted(blipAround),
    },
    classNames,
    inlineStyles,
    // null: no manifest in the run, so not measured
    imports: {
      fromBlip: importsFromBlip,
      invented: known ? inventedImports.sort() : null,
    },
    overrides,
    // The screens' list changed: a screen was added (or one taken away)
    screensChanged: changed.has(SCREENS),
  };
};

const run = (cwd, command, args) => {
  const bin = join(cwd, 'node_modules', '.bin', command);
  // Every run is installed before it starts: a binary gone is the run's doing
  if (!existsSync(bin))
    return { ran: false, ok: null, errors: null, missing: true };
  const done = spawnSync(bin, args, {
    cwd,
    env: collectorEnv(),
    encoding: 'utf8',
    timeout: 5 * 60 * 1000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const output = `${done.stdout ?? ''}\n${done.stderr ?? ''}`;
  return {
    ran: true,
    ok: done.status === 0,
    errors: output.match(/\berror TS\d+/g)?.length ?? 0,
  };
};

/** `tsc --noEmit` and `vite build` with what the run installed */
export const checkBuild = cwd => ({
  tsc: run(cwd, 'tsc', ['--noEmit']),
  build: run(cwd, 'vite', ['build']),
});
