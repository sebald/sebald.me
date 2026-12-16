/**
 * What an error of `tsc` says about Blip (spec 2.5): a name it doesn't
 * export, a prop it doesn't have, one it lacks, a value of the wrong type,
 * each as the X rule it breaks, in Blip's words, with what the manifest
 * says is allowed. Any other error is passed on as `tsc` wrote it.
 */
import type { PropInfo } from '../build/props.ts';
import type { Rule } from '../rules.ts';
import type { Fault } from './check.ts';
import type { TypeError } from './compiler.ts';
import { type Context, type Element, type Node, PACKAGE } from './context.ts';

/** An import that isn't there; the second with a name close to it */
const NO_EXPORT = new Set(['TS2305', 'TS2724', 'TS2614']);

/** A required prop that is missing: one, a few, many */
const MISSING = new Set(['TS2741', 'TS2739', 'TS2740']);

/** A value of the wrong type, however `tsc` words it */
const WRONG_TYPE = new Set([
  ...MISSING,
  'TS2322',
  'TS2353',
  'TS2559',
  'TS2561',
  'TS2745',
  'TS2746',
  'TS2769',
  'TS2820',
]);

/** Below these a value is code of its own: an error there is not the prop's */
const OWN_CODE =
  /^(?:(?:Arrow)?FunctionExpression|CallExpression|NewExpression|ClassExpression|JSXElement|JSXFragment)$/;

const holds = (node: Node, offset: number) =>
  node.start <= offset && offset < node.end;

const children = (node: Node) =>
  Object.entries(node).flatMap(([key, value]) =>
    key === 'parent'
      ? []
      : (Array.isArray(value) ? value : [value]).filter(
          (v): v is Node => typeof v?.type === 'string',
        ),
  );

/** Whether an offset inside a value lies in code of its own */
const inOwnCode = (node: Node, offset: number): boolean =>
  // Where a function starts, the error is about the function
  (OWN_CODE.test(node.type) && offset !== node.start) ||
  children(node).some(
    child => holds(child, offset) && inOwnCode(child, offset),
  );

/** The innermost of the elements at an offset */
const innermost = (elements: readonly Element[], offset: number) =>
  elements.filter(el => holds(el.node, offset)).at(-1);

const listed = (values: readonly string[]) =>
  values.map(v => `"${v}"`).join(', ');

/** `Type 'X' is not assignable to type 'Y'`, of the first line */
const typesOf = (message: string) => {
  const match =
    /^Type '(.+?)' is not assignable to type '(.+?)'\.(?: Did you mean|$)/m.exec(
      message,
    );
  return match ? { given: match[1]!, wanted: match[2]! } : null;
};

/** The last reason under an error's first line, which says the most */
const reasonOf = (message: string) => {
  const lines = message.split('\n');
  return lines.length > 1 ? ` ${lines.at(-1)!.trim()}` : '';
};

/** The names of the props an error says are missing, and `5 more` */
const missingOf = (message: string) => {
  const first = message.split('\n')[0]!;
  const one = /^Property '(.+?)' is missing in type/.exec(first)?.[1];
  if (one) return [one];
  return (
    /following properties from type '.+?': (.+)$/
      .exec(first)?.[1]
      ?.split(/, (?:and )?/)
      .map(name => name.replace(/^'(.*)'$/, '$1').replace(/\.$/, '')) ?? []
  );
};

const withType = (name: string, props: readonly PropInfo[]) => {
  const prop = props.find(p => p.name === name);
  if (!prop) return name;
  return prop.values.length > 0
    ? `${name} (${listed(prop.values)})`
    : `${name} (${prop.type})`;
};

const importFault = (context: Context, error: TypeError, offset: number) => {
  if (!NO_EXPORT.has(error.code)) return null;
  const entry = context.imports.find(
    i => i.source === PACKAGE && holds(i.node, offset),
  );
  if (!entry) return null;
  const close = /Did you mean '(.+?)'\?/.exec(error.message)?.[1];
  return {
    rule: 'X-IMPORT-1',
    anchor: entry.node,
    tag: entry.imported,
    message: `${PACKAGE} exports no ${entry.imported}: ${close ? `the closest name is ${close}.` : 'blip search names what there is.'}`,
  } satisfies Fault;
};

const elementFault = (
  context: Context,
  error: TypeError,
  offset: number,
): Fault | null => {
  if (!WRONG_TYPE.has(error.code)) return null;
  const el = innermost(context.elements, offset);
  if (!el?.blip) return null;
  const entry = context.manifest?.exports[el.name];
  const props = entry?.props ?? [];
  const { message } = error;
  const opening = el.node.openingElement as Node;

  const unknown = (name: string, at: Node): Fault => {
    const close = /Did you mean '(.+?)'\?/.exec(message)?.[1];
    return {
      rule: 'X-PROP-1',
      anchor: el.node,
      at,
      scope: 'own',
      message: `${el.name} has no prop ${name}: ${close ? `the closest is ${close}; ` : ''}blip docs ${entry?.page ?? el.name} lists what it takes.`,
    };
  };
  const extra = /Property '(.+?)' does not exist on type/.exec(message)?.[1];

  // The tag's name: something is missing, or a spread brings it
  if (holds(opening.name as Node, offset)) {
    const missing = MISSING.has(error.code) ? missingOf(message) : [];
    if (missing.length > 0)
      return {
        rule: 'X-REQUIRED-1',
        anchor: el.node,
        at: opening.name as Node,
        message: `${el.name} needs ${missing.map(name => withType(name, props)).join(', ')}.`,
      };
    if (extra) return unknown(extra, opening.name as Node);
    return {
      rule: 'X-TYPE-1',
      anchor: el.node,
      at: opening.name as Node,
      message: `${el.name} can’t take these props together. ${message.split('\n')[0]}${reasonOf(message)}`,
    };
  }

  for (const [name, attr] of el.attrs) {
    if (!holds(attr, offset)) continue;
    const onName = holds(attr.name as Node, offset);
    if (onName && extra === name) return unknown(name, attr);
    if (!onName && inOwnCode(attr.value as Node, offset)) return null;
    const prop = props.find(p => p.name === name);
    const types = typesOf(message);
    const base = {
      anchor: el.node,
      at: attr,
      scope: 'own' as const,
    };
    if (prop && prop.values.length > 0)
      return {
        ...base,
        rule: 'X-VALUE-1',
        message: `${el.name}’s ${name} is one of ${listed(prop.values)}${types ? `; here it can be ${types.given}` : ''}.`,
      };
    // Inside a value (`values={[1]}`) the error's types are of that part
    if (!onName && types)
      return {
        ...base,
        rule: 'X-TYPE-1',
        message: `${el.name}’s ${name}${prop ? ` takes ${prop.type}; it` : ''} holds ${types.given} where ${types.wanted} belongs.${reasonOf(message)}`,
      };
    const wanted = prop?.type ?? types?.wanted;
    return {
      ...base,
      rule: 'X-TYPE-1',
      message: `${el.name}’s ${name} takes ${wanted ?? 'another type'}${types ? `; this is ${types.given}` : ''}.${reasonOf(message)}`,
    };
  }

  // What stands between its tags
  const child = (el.node.children as Node[]).find(
    c => c.start === offset || (c.expression as Node)?.start === offset,
  );
  if (!child) return null;
  const types = typesOf(message);
  return {
    rule: 'X-TYPE-1',
    anchor: el.node,
    at: child,
    scope: 'own',
    message: `${el.name} can’t hold this${types ? `: it takes ${types.wanted}, and this is ${types.given}` : ''}.${reasonOf(message)}`,
  };
};

/** An error as the fault it is: one of Blip's rules, or `tsc`'s own */
export const typeFault = (
  context: Context,
  error: TypeError,
  rules: readonly Rule[],
): Fault => {
  const lines = context.source.split('\n');
  const offset =
    lines.slice(0, error.line - 1).reduce((n, l) => n + l.length + 1, 0) +
    error.column -
    1;
  const fault =
    importFault(context, error, offset) ?? elementFault(context, error, offset);
  if (fault && rules.some(rule => rule.id === fault.rule)) return fault;
  return {
    anchor: { type: error.code, start: offset, end: offset },
    scope: 'own',
    code: error.code,
    message: error.message,
  };
};
