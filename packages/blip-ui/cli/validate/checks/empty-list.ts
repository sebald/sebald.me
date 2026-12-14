import type { Check, Fault } from '../check.ts';
import { type Node, walk } from '../context.ts';
import { at } from '../helpers.ts';

/** `x.length` */
const isLength = (node: Node | undefined) =>
  node?.type === 'MemberExpression' &&
  !node.computed &&
  node.property?.name === 'length';

const isZero = (node: Node | undefined) =>
  node?.type === 'Literal' && node.value === 0;

/**
 * Whether a test reads "the list is empty" (true), "the list has rows"
 * (false), or neither (null): `x.length === 0`, `!x.length`, `x.length > 0`,
 * `x.length`
 */
const emptyTest = (test: Node): boolean | null => {
  if (test.type === 'UnaryExpression' && test.operator === '!')
    return isLength(test.argument) ? true : null;
  if (isLength(test)) return false;
  if (test.type !== 'BinaryExpression') return null;
  const { left, right, operator } = test;
  if (!isLength(left) || !isZero(right)) return null;
  if (operator === '===' || operator === '==' || operator === '<=') return true;
  if (operator === '!==' || operator === '!=' || operator === '>') return false;
  return null;
};

/** A node without the parentheses written round it */
const bare = (node: Node): Node =>
  node.type === 'ParenthesizedExpression' ? bare(node.expression) : node;

const isJsx = (node: Node | undefined) =>
  node?.type === 'JSXElement' || node?.type === 'JSXFragment';

/**
 * C-EMPTY-1: what a list shows when it has no rows, written as markup of
 * its own (a `Text`, a `LedgerRow` saying "None", a `p`) instead of an
 * `Empty`. Only a branch of an emptiness test (`items.length === 0 ? … : …`,
 * `!items.length && …`) that is markup; a branch that is a component of the
 * game's own (another screen) is left alone
 */
export default {
  name: 'empty-list',
  run: context => {
    const branches: Node[] = [];
    walk(context.program, node => {
      if (node.type === 'ConditionalExpression') {
        const empty = emptyTest(bare(node.test));
        if (empty === null) return;
        branches.push(bare(empty ? node.consequent : node.alternate));
      } else if (node.type === 'LogicalExpression' && node.operator === '&&') {
        if (emptyTest(bare(node.left)) === true)
          branches.push(bare(node.right));
      }
    });
    const faults: Fault[] = [];
    for (const branch of branches) {
      if (!isJsx(branch)) continue;
      const inside = context.elements.filter(
        el => el.node.start >= branch.start && el.node.end <= branch.end,
      );
      if (inside.some(el => el.blip && el.name === 'Empty')) continue;
      const root = inside[0];
      if (!root) continue;
      // A component of the game's own may hold the Empty itself
      if (!root.blip && /^[A-Z]/.test(root.name)) continue;
      faults.push(
        at(
          root,
          'An empty list shows markup of its own: put an Empty where its rows would be, its line as `why` (`<Empty why="Nothing found." />`).',
        ),
      );
    }
    return faults;
  },
} satisfies Check;
