import type { Check } from '../check.ts';
import type { Context, Element, Node } from '../context.ts';
import { at, classTokens } from '../helpers.ts';

/** What draws a picture: a tile of the game's own art holds one */
const ART = new Set(['img', 'picture', 'svg', 'canvas', 'video']);

const isArt = (el: Element) =>
  ART.has(el.name) || (!el.blip && /^[A-Z]/.test(el.name));

/** Whether what stands between two tags is, or may become, words */
const says = (node: Node | null): boolean => {
  switch (node?.type) {
    case 'JSXText':
    case 'Literal':
      return typeof node.value === 'number' || /\S/.test(node.value || '');
    case 'TemplateLiteral':
    case 'BinaryExpression':
    case 'Identifier':
    case 'MemberExpression':
      return true;
    case 'ChainExpression':
    case 'JSXExpressionContainer':
      return says(node.expression as Node);
    case 'ConditionalExpression':
      return says(node.consequent as Node) || says(node.alternate as Node);
    case 'LogicalExpression':
      return says(node.right as Node);
    case 'JSXElement':
    case 'JSXFragment':
      return (node.children as Node[]).some(says);
    case 'CallExpression': {
      // A list: what it makes of each entry; any other call (`t('start')`) words
      if (node.callee.property?.name !== 'map') return true;
      const made = (node.arguments[0] as Node | undefined)?.body as Node;
      return made?.type === 'BlockStatement' ? false : says(made);
    }
    case 'ParenthesizedExpression':
      return says(node.expression as Node);
    default:
      return false;
  }
};

/** Blip's part for what the button does, as far as its attributes tell */
const partFor = (context: Context, el: Element, words: boolean) => {
  const role = context.value(el, 'role');
  if (role === 'tab') return 'a Tab in a TabList';
  if (role === 'menuitem' || role === 'option')
    return 'a PickerItem in a Picker';
  if (role === 'radio' || role === 'checkbox')
    return 'a Stepper in a form, or a PickerSetting in a menu';
  if (el.attrs.has('aria-pressed') || role === 'switch')
    return 'an IconToggle in the Controls, or a PickerSetting in a menu';
  if (!words) return 'an IconButton in the Controls';
  return 'a Button, or a PickerItem where it is one of a list';
};

/**
 * C-BUTTON-6: a `<button>` with words or one of Blip's icons on it (or an
 * `<input type="button">`). One with art of the game's own is a tile, and one
 * with nothing on it, or as large as the screen (`inset-0`), a surface to
 * tap: Blip has neither
 */
export default {
  name: 'no-own-button',
  run: context => {
    const surfaces = new Set(
      classTokens(context)
        .filter(({ token }) => token === 'inset-0')
        .map(({ string }) => string.element),
    );
    return context.elements
      .filter(el => {
        if (el.blip) return false;
        if (el.name === 'input')
          return ['button', 'submit', 'reset'].includes(
            String(context.value(el, 'type')).toLowerCase(),
          );
        if (el.name !== 'button' || surfaces.has(el)) return false;
        const inner = context.descendants(el);
        if (inner.some(isArt)) return false;
        return (
          says(el.node) || inner.some(i => i.blip && i.name === 'PixelIcon')
        );
      })
      .map(el =>
        at(
          el,
          `${el.name === 'input' ? 'An' : 'A'} <${el.name}> of its own, without Blip’s look, cursor and sounds: use ${partFor(context, el, el.name === 'input' || says(el.node))}.`,
        ),
      );
  },
} satisfies Check;
