import type { Check } from '../check.ts';
import { at, blip } from '../helpers.ts';

/** C-METER-2: a fraction as a `Meter`'s value (`0.6`, `hp / max`) */
export default {
  name: 'meter-whole-value',
  run: context =>
    blip(context, 'Meter').flatMap(el => {
      const value = el.attrs.get('value')?.value;
      if (value?.type !== 'JSXExpressionContainer') return [];
      const expression = value.expression;
      const literal = context.value(el, 'value');
      const fraction =
        (typeof literal === 'number' && !Number.isInteger(literal)) ||
        (expression.type === 'BinaryExpression' && expression.operator === '/');
      return fraction
        ? [
            at(
              el,
              'value is a fraction: a Meter lights whole cells, so pass the count (3 of max={5}), not a share.',
            ),
          ]
        : [];
    }),
} satisfies Check;
