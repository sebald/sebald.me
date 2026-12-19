import { parseSync } from 'oxc-parser';

import { utilityOf } from '../../src/foundations/classes.ts';
import type { Manifest } from '../build/manifest.ts';

export const PACKAGE = '@sebald/blip-ui';

// oxlint-disable-next-line typescript/no-explicit-any
export type Node = { type: string; start: number; end: number } & Record<
  string,
  any
>;

export interface Element {
  node: Node;
  name: string;
  blip: boolean;
  parent: Element | null;
  attrs: Map<string, Node>;
  spread: boolean;
}

export interface ClassString {
  value: string;
  node: Node;
  owner: Node;
  element: Element | null;
}

export interface StyleEntry {
  key: string;
  value: Node;
  literal: string | number | undefined;
  node: Node;
  element: Element;
}

export interface ImportEntry {
  imported: string;
  local: string;
  node: Node;
  source: string;
}

export interface Context {
  file: string;
  source: string;
  program: Node;
  manifest: Manifest | null;
  elements: Element[];
  imports: ImportEntry[];
  classes: ClassString[];
  styles: StyleEntry[];
  strings: { value: string; node: Node }[];
  calls: { callee: string; node: Node }[];
  descendants: (el: Element) => Element[];
  ancestors: (el: Element) => Element[];
  value: (el: Element, name: string) => string | number | boolean | undefined;
  lineOf: (offset: number) => number;
}

const CLASS_CALLS = new Set([
  'cn',
  'cva',
  'clsx',
  'cx',
  'twMerge',
  'classNames',
  'classnames',
  'tv',
]);

const isNode = (value: unknown): value is Node =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Node).type === 'string';

export const walk = (
  node: Node,
  visit: (node: Node, parents: readonly Node[]) => void | false,
  parents: Node[] = [],
) => {
  if (visit(node, parents) === false) return;
  parents.push(node);
  for (const key in node) {
    if (key === 'parent') continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) if (isNode(item)) walk(item, visit, parents);
    } else if (isNode(child)) walk(child, visit, parents);
  }
  parents.pop();
};

export const nameOf = (node: Node | null | undefined): string => {
  if (!node) return '';
  if (node.type === 'Identifier' || node.type === 'JSXIdentifier')
    return node.name;
  if (node.type === 'MemberExpression' && !node.computed)
    return `${nameOf(node.object)}.${nameOf(node.property)}`;
  if (node.type === 'JSXMemberExpression')
    return `${nameOf(node.object)}.${nameOf(node.property)}`;
  if (node.type === 'JSXNamespacedName')
    return `${node.namespace.name}:${node.name.name}`;
  return '';
};

export const staticValue = (
  node: Node | null | undefined,
): string | number | boolean | undefined => {
  if (!node) return undefined;
  if (node.type === 'Literal') {
    const v = node.value;
    return typeof v === 'string' ||
      typeof v === 'number' ||
      typeof v === 'boolean'
      ? v
      : undefined;
  }
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0)
    return node.quasis.map((q: Node) => q.value.cooked ?? q.value.raw).join('');
  if (node.type === 'JSXExpressionContainer')
    return staticValue(node.expression);
  if (
    node.type === 'UnaryExpression' &&
    node.operator === '-' &&
    typeof staticValue(node.argument) === 'number'
  )
    return -(staticValue(node.argument) as number);
  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression')
    return staticValue(node.expression);
  return undefined;
};

const stringsIn = (node: Node) => {
  const found: { value: string; node: Node }[] = [];
  walk(node, n => {
    if (n.type === 'Literal' && typeof n.value === 'string')
      found.push({ value: n.value, node: n });
    else if (n.type === 'TemplateLiteral')
      found.push({
        // A class cut by an interpolation (`w-[${n}px]`) is left out
        value: n.quasis
          .map((q: Node, i: number) => {
            let text: string = q.value.cooked ?? q.value.raw;
            if (i > 0) text = text.replace(/^\S+/, '');
            if (i < n.quasis.length - 1) text = text.replace(/\S+$/, '');
            return text;
          })
          .join(' '),
        node: n,
      });
  });
  return found;
};

export type Parsed =
  | { ok: true; context: Context }
  | { ok: false; errors: string[] };

/**
 * Parses a file. A file Oxc cannot fully parse (a syntax error, a file cut
 * off mid-edit) is not checked: its errors come back instead.
 */
export const parse = (
  file: string,
  source: string,
  manifest: Manifest | null = null,
): Parsed => {
  const lang = file.endsWith('.tsx')
    ? 'tsx'
    : file.endsWith('.ts')
      ? 'ts'
      : /\.jsx?$/.test(file)
        ? 'jsx'
        : 'tsx';
  const result = parseSync(file, source, { lang });
  if (result.errors.length > 0)
    return { ok: false, errors: result.errors.map(error => error.message) };
  const program = result.program as unknown as Node;

  const lineStarts = [0];
  for (let i = 0; i < source.length; i++)
    if (source.charCodeAt(i) === 10) lineStarts.push(i + 1);
  const lineOf = (offset: number) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid]! <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };

  const imports: ImportEntry[] = [];
  for (const statement of program.body as Node[]) {
    if (statement.type !== 'ImportDeclaration') continue;
    for (const spec of statement.specifiers as Node[])
      imports.push({
        imported:
          spec.type === 'ImportNamespaceSpecifier'
            ? '*'
            : spec.type === 'ImportDefaultSpecifier'
              ? 'default'
              : (nameOf(spec.imported) ?? spec.imported.value),
        local: spec.local.name,
        node: spec,
        source: statement.source.value,
      });
  }
  const blipNames = new Map(
    imports
      .filter(entry => entry.source === PACKAGE && entry.imported !== '*')
      .map(entry => [entry.local, entry.imported]),
  );
  const blipNamespaces = new Set(
    imports
      .filter(entry => entry.source === PACKAGE && entry.imported === '*')
      .map(entry => entry.local),
  );
  const resolve = (written: string): { name: string; blip: boolean } => {
    const [head, ...rest] = written.split('.');
    if (blipNamespaces.has(head!) && rest.length > 0)
      return { name: rest.join('.'), blip: true };
    const imported = blipNames.get(head!);
    if (imported !== undefined)
      return { name: [imported, ...rest].join('.'), blip: true };
    return { name: written, blip: false };
  };

  const elements: Element[] = [];
  const byNode = new Map<Node, Element>();
  const classes: ClassString[] = [];
  const styles: StyleEntry[] = [];
  const strings: { value: string; node: Node }[] = [];
  const calls: { callee: string; node: Node }[] = [];
  const enclosing = (parents: readonly Node[]) => {
    for (let i = parents.length - 1; i >= 0; i--) {
      const element = byNode.get(parents[i]!);
      if (element) return element;
    }
    return null;
  };

  walk(program, (node, parents) => {
    if (node.type === 'ImportDeclaration') return false;
    if (node.type === 'Literal' && typeof node.value === 'string')
      strings.push({ value: node.value, node });
    else if (node.type === 'TemplateElement')
      strings.push({
        value: node.value.cooked ?? node.value.raw,
        node,
      });
    else if (node.type === 'CallExpression') {
      const callee = nameOf(node.callee);
      calls.push({ callee, node });
      if (CLASS_CALLS.has(callee.split('.').at(-1)!)) {
        const element = enclosing(parents);
        const inClassName = parents.some(
          p => p.type === 'JSXAttribute' && nameOf(p.name) === 'className',
        );
        if (!inClassName)
          for (const s of node.arguments.flatMap((a: Node) => stringsIn(a)))
            classes.push({ ...s, owner: node, element });
      }
    } else if (node.type === 'JSXElement') {
      const opening = node.openingElement;
      const written = nameOf(opening.name);
      const { name, blip } = resolve(written);
      const parent = enclosing(parents);
      const attrs = new Map<string, Node>();
      let spread = false;
      for (const attr of opening.attributes as Node[]) {
        if (attr.type === 'JSXSpreadAttribute') spread = true;
        else attrs.set(nameOf(attr.name), attr);
      }
      const element: Element = { node, name, blip, parent, attrs, spread };
      elements.push(element);
      byNode.set(node, element);

      const className = attrs.get('className');
      if (className?.value)
        for (const s of stringsIn(className.value))
          classes.push({ ...s, owner: node, element });
      const style = attrs.get('style')?.value;
      if (style?.type === 'JSXExpressionContainer') {
        const object = style.expression;
        if (object.type === 'ObjectExpression')
          for (const prop of object.properties as Node[]) {
            if (prop.type !== 'Property' || prop.computed) continue;
            const key =
              prop.key.type === 'Identifier'
                ? prop.key.name
                : String(prop.key.value);
            styles.push({
              key,
              value: prop.value,
              literal: staticValue(prop.value) as string | number | undefined,
              node: prop,
              element,
            });
          }
      }
    }
  });

  const descendants = (el: Element) =>
    elements.filter(
      other =>
        other !== el &&
        other.node.start >= el.node.start &&
        other.node.end <= el.node.end,
    );
  const ancestors = (el: Element) => {
    const found: Element[] = [];
    for (let p = el.parent; p; p = p.parent) found.push(p);
    return found;
  };
  const value = (el: Element, name: string) => {
    const attr = el.attrs.get(name);
    if (!attr) return undefined;
    if (attr.value === null) return true;
    return staticValue(attr.value);
  };

  return {
    ok: true,
    context: {
      file,
      source,
      program,
      manifest,
      elements,
      imports,
      classes,
      styles,
      strings,
      calls,
      descendants,
      ancestors,
      value,
      lineOf,
    },
  };
};

export const tokensOf = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map(token => ({ token, utility: utilityOf(token) }));
