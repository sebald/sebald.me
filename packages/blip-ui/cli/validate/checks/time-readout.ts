import type { Check } from '../check.ts';
import { type Node, walk } from '../context.ts';

const RAW = new Set([
  'toISOString',
  'toUTCString',
  'toString',
  'toDateString',
  'toTimeString',
  'toLocaleString',
  'toLocaleDateString',
  'toLocaleTimeString',
]);

/** A name that says it holds a date or a time: `savedAt`, `playTime`, `date`; not `update` */
const DATED = /^(?:date|time)$|(?:At|Date|Time)$/;

/**
 * C-HOOKS-6: a date written out in the markup by the `Date`'s own methods
 * (`toISOString()`, `toLocaleString()`), not through `useTimeReadout`. Only a
 * call on a `new Date(...)` or on a name that says it holds one, inside a
 * JSX expression, so a save written with `toISOString()` is left alone
 */
export default {
  name: 'time-readout',
  run: context => {
    const raw = context.calls.filter(({ node }) => {
      const callee = node.callee;
      if (callee?.type !== 'MemberExpression' || callee.computed) return false;
      if (!RAW.has(callee.property.name)) return false;
      const target = callee.object;
      const dated =
        (target.type === 'NewExpression' && target.callee.name === 'Date') ||
        (target.type === 'Identifier' && DATED.test(target.name)) ||
        (target.type === 'MemberExpression' &&
          !target.computed &&
          DATED.test(target.property.name));
      return dated;
    });
    if (raw.length === 0) return [];
    // Only now walk for the markup: most files call no Date method at all
    const shown: Node[] = [];
    walk(context.program, n => {
      if (n.type === 'JSXExpressionContainer') shown.push(n);
    });
    return raw
      .filter(({ node }) =>
        shown.some(c => node.start >= c.start && node.end <= c.end),
      )
      .map(({ node }) => ({
        anchor: node,
        message:
          'Shows a date as the Date writes it: useTimeReadout says a play time or a save’s date the way the kit does.',
        tag: 'time',
      }));
  },
} satisfies Check;
