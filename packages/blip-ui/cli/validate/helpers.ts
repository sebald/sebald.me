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

/** Whether a Blip element of one of these names encloses `el` */
export const inside = (context: Context, el: Element, ...names: string[]) =>
  context.ancestors(el).some(a => a.blip && names.includes(a.name));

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

/** A function the file declares by this name, or the value a const holds */
const declared = (context: Context, name: string): Node | undefined => {
  let found: Node | undefined;
  walk(context.program, node => {
    if (found) return false;
    if (node.type === 'FunctionDeclaration' && node.id?.name === name)
      found = node;
    else if (
      node.type === 'VariableDeclarator' &&
      node.id?.type === 'Identifier' &&
      node.id.name === name &&
      node.init
    )
      found = node.init;
  });
  return found;
};

/**
 * The key handlers a file writes, each with the key names it handles:
 * a `useKeys({...})`, an `onKeyDown`/`onKeyUp` (a function of the file
 * resolved by its name) and an `addEventListener('keydown', …)`
 */
export const keyHandlers = (context: Context) => {
  const handlers: { anchor: Node; keys: Set<string> }[] = [];
  const keysIn = (node: Node) => {
    const keys = new Set<string>();
    walk(node, n => {
      if (n.type === 'Literal' && typeof n.value === 'string')
        keys.add(n.value);
      else if (n.type === 'Property' && !n.computed) {
        if (n.key.type === 'Identifier') keys.add(n.key.name);
      }
    });
    return keys;
  };
  for (const { callee, node } of context.calls) {
    if (callee === 'useKeys' && node.arguments[0])
      handlers.push({ anchor: node, keys: keysIn(node.arguments[0]) });
    else if (
      callee.endsWith('addEventListener') &&
      /^key(?:down|up)$/.test(String(staticValue(node.arguments[0]))) &&
      node.arguments[1]
    ) {
      const fn = node.arguments[1];
      const body = fn.type === 'Identifier' ? declared(context, fn.name) : fn;
      if (body) handlers.push({ anchor: node, keys: keysIn(body) });
    }
  }
  for (const el of context.elements)
    for (const name of ['onKeyDown', 'onKeyUp']) {
      const value = el.attrs.get(name)?.value;
      if (value?.type !== 'JSXExpressionContainer') continue;
      const expression = value.expression;
      const body =
        expression.type === 'Identifier'
          ? declared(context, expression.name)
          : expression;
      if (body) handlers.push({ anchor: el.node, keys: keysIn(body) });
    }
  return handlers;
};
