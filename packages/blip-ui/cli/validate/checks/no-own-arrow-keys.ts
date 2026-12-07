import type { Check } from '../check.ts';
import { type Context, type Node, walk } from '../context.ts';
import { blip, keyHandlers } from '../helpers.ts';

const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const PRESS = ['Enter', ' ', 'Space', 'Spacebar'];

const FUNCTIONS = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
]);

/** The file's outermost functions, its components and hooks, walked once per file */
const outermost = new WeakMap<Node, Node[]>();
const componentOf = (context: Context, node: Node) => {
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

/**
 * C-MENUS-AND-FORMS-1: key handling of the game's own for the arrows in a
 * file with a `Picker` or a `Form`, and for Enter or Space in the component
 * that renders one. Another component's Enter (a dialogue line's press,
 * C-TYPEWRITER-2) is not the menu's
 */
export default {
  name: 'no-own-arrow-keys',
  run: context => {
    const owners = blip(context, 'Picker', 'Form');
    if (owners.length === 0) return [];
    const components = new Set(owners.map(el => componentOf(context, el.node)));
    return keyHandlers(context).flatMap(({ anchor, keys }) => {
      const sameComponent = components.has(componentOf(context, anchor));
      const owned = [...ARROWS, ...(sameComponent ? PRESS : [])].filter(key =>
        keys.has(key),
      );
      return owned.length > 0
        ? [
            {
              anchor,
              message: `Handles ${owned.map(k => (k === ' ' ? 'Space' : k)).join(', ')} itself: the Picker and the Form own them; useKeys is for Escape and the screen’s own keys.`,
              tag: 'keys',
            },
          ]
        : [];
    });
  },
} satisfies Check;
