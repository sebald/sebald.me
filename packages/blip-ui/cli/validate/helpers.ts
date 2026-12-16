/**
 * What several checks read the same way: Blip's elements by name, the
 * classes with where to point at them, inline style strings, an element's
 * own text, and the key handlers a file writes.
 */
import type { Fault } from './check.ts';
import {
  type Context,
  type Element,
  type Node,
  staticValue,
  tokensOf,
  walk,
} from './context.ts';

/** Blip's elements of one of these names */
export const blip = (context: Context, ...names: string[]) =>
  context.elements.filter(el => el.blip && names.includes(el.name));

/** The nearest Blip element of one of these names that encloses `el` */
export const nearest = (el: Element, ...names: string[]) => {
  for (let p = el.parent; p; p = p.parent)
    if (p.blip && names.includes(p.name)) return p;
  return null;
};

/** Whether a Blip element of one of these names encloses `el` */
export const inside = (_context: Context, el: Element, ...names: string[]) =>
  nearest(el, ...names) !== null;

/**
 * The elements inside `container` that are its own: none of the same name
 * (a nested Window, Tabs) or of the names in `bounds` (a `PickerWindow` in a
 * `Window`) lies between, which then checks its own
 */
export const owned = (
  context: Context,
  container: Element,
  ...bounds: string[]
) =>
  context
    .descendants(container)
    .filter(el => nearest(el, container.name, ...bounds) === container);

/** The windows: a `PickerWindow` stacked over a menu is a window of its own */
export const WINDOWS = ['Window', 'PickerWindow'];

/** Each `cond ? a : b` of a file as its two branches, walked once per file */
const conditionals = new WeakMap<Node, [Node, Node][]>();
const branchesOf = (context: Context) => {
  let list = conditionals.get(context.program);
  if (!list) {
    const found: [Node, Node][] = [];
    walk(context.program, node => {
      if (node.type === 'ConditionalExpression')
        found.push([node.consequent as Node, node.alternate as Node]);
    });
    conditionals.set(context.program, (list = found));
  }
  return list;
};

const within = (el: Element, node: Node) =>
  el.node.start >= node.start && el.node.end <= node.end;

/**
 * Whether `a` and `b` never render together: they lie on the two branches of
 * one `cond ? a : b`
 */
export const exclusive = (context: Context, a: Element, b: Element) =>
  branchesOf(context).some(
    ([yes, no]) =>
      (within(a, yes) && within(b, no)) || (within(a, no) && within(b, yes)),
  );

/** The Blip controls: what takes the cursor, a click or a key */
export const CONTROLS = new Set([
  'Button',
  'IconButton',
  'IconToggle',
  'Picker',
  'PickerItem',
  'PickerSetting',
  'TextField',
  'Stepper',
  'Field',
  'Tab',
]);

/** A native control */
export const NATIVE_CONTROLS = new Set([
  'button',
  'a',
  'input',
  'select',
  'textarea',
]);

/** A Blip control, or a native one */
export const isControl = (el: Element) =>
  el.blip ? CONTROLS.has(el.name) : NATIVE_CONTROLS.has(el.name);

/** A Button or item whose text is Back */
export const isBack = (el: Element) => /^back$/i.test(textOf(el) ?? '');

/** Whether a Blip element of one of these names is inside `el` */
export const holds = (context: Context, el: Element, ...names: string[]) =>
  context.descendants(el).some(d => d.blip && names.includes(d.name));

/** An element's fault, pointed at its opening tag */
export const at = (el: Element, message: string, rule?: string): Fault => ({
  anchor: el.node,
  at: el.node.openingElement,
  message,
  ...(rule ? { rule } : {}),
});

/**
 * Every class with its utility and where it is written; the anchor is its
 * element, or the `cn()`/`cva()` call it is in
 */
export const classTokens = (context: Context) =>
  context.classes.flatMap(c =>
    tokensOf(c.value).map(t => ({ ...t, string: c, anchor: c.owner })),
  );

/** One fault per class the predicate flags */
export const classFaults = (
  context: Context,
  flagged: (token: string, utility: string) => boolean,
  message: (token: string) => string,
): Fault[] =>
  classTokens(context)
    .filter(t => flagged(t.token, t.utility))
    .map(t => ({
      anchor: t.anchor,
      at: t.string.node,
      scope: 'own',
      message: message(t.token),
      tag: t.string.element?.name ?? 'class',
    }));

/** One fault per inline style property the predicate flags */
export const styleFaults = (
  context: Context,
  flagged: (key: string, value: string | number) => boolean,
  message: (key: string, value: string | number) => string,
): Fault[] =>
  context.styles
    .filter(s => s.literal !== undefined && flagged(s.key, s.literal))
    .map(s => ({
      anchor: s.element.node,
      at: s.node,
      scope: 'own',
      message: message(s.key, s.literal!),
    }));

/** An element's text as written, when it is only static text */
export const textOf = (el: Element): string | undefined => {
  let text = '';
  for (const child of el.node.children as Node[]) {
    if (child.type === 'JSXText') text += child.value;
    else if (child.type === 'JSXExpressionContainer') {
      if (child.expression.type === 'JSXEmptyExpression') continue;
      const value = staticValue(child.expression);
      if (typeof value !== 'string') return undefined;
      text += value;
    } else return undefined;
  }
  return text.replace(/\s+/g, ' ').trim();
};

/** The functions the file declares and the values its variables hold, by name (the first of a name) */
const declarations = (context: Context) => {
  const found = new Map<string, Node>();
  walk(context.program, node => {
    if (node.type === 'FunctionDeclaration' && node.id?.name)
      found.set(node.id.name, found.get(node.id.name) ?? node);
    else if (
      node.type === 'VariableDeclarator' &&
      node.id?.type === 'Identifier' &&
      node.init
    )
      found.set(node.id.name, found.get(node.id.name) ?? node.init);
  });
  return found;
};

/**
 * The key handlers a file writes, each with the key names it handles:
 * a `useKeys({...})`, an `onKeyDown`/`onKeyUp` (a function of the file
 * resolved by its name) and an `addEventListener('keydown', …)`
 */
const handlersOf = new WeakMap<Context, KeyHandler[]>();

interface KeyHandler {
  anchor: Node;
  keys: Set<string>;
  /** A window or document listener (`addEventListener`), not a JSX prop */
  listener: boolean;
  /** It asks which key (`event.key`, `event.code`), not only that one was pressed */
  readsKey: boolean;
}

export const keyHandlers = (context: Context): KeyHandler[] => {
  const known = handlersOf.get(context);
  if (known) return known;
  let declared: Map<string, Node> | undefined;
  const resolve = (node: Node) =>
    node.type === 'Identifier'
      ? (declared ??= declarations(context)).get(node.name)
      : node;
  const handlers: KeyHandler[] = [];
  /** One walk of a handler: the key names it handles and whether it asks which */
  const handler = (anchor: Node, body: Node, listener: boolean) => {
    const keys = new Set<string>();
    let readsKey = false;
    // The event's own `.key`, when the handler names its event (`e => …`), so
    // an `item.key` is not one; otherwise any `.key`
    const event =
      body.params?.[0]?.type === 'Identifier' ? body.params[0].name : null;
    walk(body, n => {
      if (n.type === 'Literal' && typeof n.value === 'string')
        keys.add(n.value);
      else if (
        n.type === 'Property' &&
        !n.computed &&
        n.key.type === 'Identifier'
      )
        keys.add(n.key.name);
      else if (
        n.type === 'MemberExpression' &&
        !n.computed &&
        /^(?:key|code|keyCode|which)$/.test(n.property.name) &&
        (event === null ||
          (n.object.type === 'Identifier' && n.object.name === event))
      )
        readsKey = true;
    });
    return { anchor, keys, listener, readsKey };
  };
  for (const { callee, node } of context.calls) {
    if (callee === 'useKeys' && node.arguments[0])
      handlers.push(handler(node, node.arguments[0], false));
    else if (
      callee.endsWith('addEventListener') &&
      /^key(?:down|up)$/.test(String(staticValue(node.arguments[0]))) &&
      node.arguments[1]
    ) {
      const body = resolve(node.arguments[1]);
      if (body) handlers.push(handler(node, body, true));
    }
  }
  for (const el of context.elements)
    for (const name of ['onKeyDown', 'onKeyUp']) {
      const value = el.attrs.get(name)?.value;
      if (value?.type !== 'JSXExpressionContainer') continue;
      const body = resolve(value.expression);
      if (body) handlers.push(handler(el.node, body, false));
    }
  handlersOf.set(context, handlers);
  return handlers;
};

const FUNCTIONS = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
]);

/** The file's outermost functions, its components and hooks, walked once per file */
const outermost = new WeakMap<Node, Node[]>();
export const componentOf = (context: Context, node: Node) => {
  let list = outermost.get(context.program);
  if (!list) {
    const found: Node[] = [];
    walk(context.program, n => {
      if (!FUNCTIONS.has(n.type)) return;
      found.push(n);
      return false;
    });
    outermost.set(context.program, (list = found));
  }
  return list.find(fn => node.start >= fn.start && node.end <= fn.end);
};
