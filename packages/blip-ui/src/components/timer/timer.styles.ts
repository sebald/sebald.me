import { cva } from '../../utils/styles';

export const timer = {
  root: cva({ base: 'block' }),
  watch: cva({
    base: '',
    variants: {
      blinking: {
        true: 'animate-bui-blink [--blink-low:0] motion-reduce:animate-none',
        false: '',
      },
    },
  }),
  phase: {
    fast: { main: 'var(--bui-info)', shade: 'var(--bui-info-shade)' },
    warning: {
      main: 'var(--bui-secondary)',
      shade: 'var(--bui-secondary-shade)',
    },
    critical: { main: 'var(--bui-danger)', shade: 'var(--bui-danger-shade)' },
  },
};
