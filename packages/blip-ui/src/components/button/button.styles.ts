import { type ClassValue, cva } from '../../utils/styles';
import type { ButtonProps } from './button';

export const button = {
  root: cva({
    base: [
      '[--b-px:var(--bui-px)]',
      'group relative cursor-pointer border-0 bg-transparent p-0 align-middle outline-none',
      'disabled:cursor-default disabled:bui-disabled',
      '[--b-rest:inset_0_var(--b-px)_0_var(--b-light),inset_0_calc(var(--b-px)*-1)_0_var(--b-shade)]',
      '[--b-face-down:color-mix(in_srgb,var(--b-face),var(--b-shade)_55%)] [--b-down:inset_0_var(--b-px)_0_var(--b-shade)]',
    ],
    variants: {
      variant: {
        primary: [
          '[--b-face:color-mix(in_srgb,var(--bui-paper),var(--bui-paper-shade)_55%)] [--b-light:var(--bui-paper)]',
          '[--b-shade:color-mix(in_srgb,var(--bui-paper-shade),var(--bui-ink)_22%)]',
          '[--b-text:var(--bui-paper-foreground)] [--b-word:var(--bui-text-bright)] [--b-lit:var(--bui-text-selected)]',
        ],
        secondary: [
          '[--b-face:color-mix(in_srgb,var(--bui-surface-light),var(--bui-neutral)_22%)]',
          '[--b-light:color-mix(in_srgb,var(--bui-surface-light),var(--bui-neutral)_45%)]',
          '[--b-shade:color-mix(in_srgb,var(--b-face),var(--bui-surface-shade)_55%)]',
          '[--b-text:var(--bui-text-bright)] [--b-word:var(--bui-text)] [--b-lit:var(--bui-text-selected)]',
        ],
        destructive: [
          '[--b-face:var(--bui-danger)] [--b-light:var(--bui-danger-light)] [--b-shade:var(--bui-danger-shade)]',
          '[--b-text:var(--bui-danger-foreground)] [--b-word:var(--bui-danger-light)] [--b-lit:var(--bui-danger-light)]',
        ],
      } satisfies Record<NonNullable<ButtonProps['variant']>, ClassValue>,
      size: {
        default:
          '[--b-height:--spacing(11)] [--b-inline:--theme(--spacing-control-x)] text-[1em]',
        small:
          '[--b-height:--spacing(8)] [--b-inline:--theme(--spacing-control-x)] text-[0.85em]',
      } satisfies Record<NonNullable<ButtonProps['size']>, ClassValue>,
      look: {
        key: 'inline-block',
        word: [
          'inline-flex min-h-(--b-height) min-w-11 items-center text-(--b-word)',
          'enabled:hover:text-(--b-lit) focus-visible:text-(--b-lit)',
        ],
      } satisfies Record<NonNullable<ButtonProps['look']>, ClassValue>,
    },
    defaultVariants: { variant: 'primary', size: 'default', look: 'key' },
  }),
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 -translate-y-1/2',
      'h-[calc(var(--b-px)*5)] w-[calc(var(--b-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 group-focus-visible:opacity-100',
    ],
    variants: {
      look: {
        key: 'right-[calc(100%+--theme(--spacing-cursor)-var(--b-px))]',
        word: 'right-[calc(100%+--theme(--spacing-cursor))]',
      },
    },
    defaultVariants: { look: 'key' },
  }),
  ink: cva({ base: 'block bg-(--bui-ink) p-(--b-px)' }),
  face: cva({
    base: [
      'min-h-(--b-height) px-(--b-inline)',
      'flex items-center justify-center',
      'bg-(--b-face) text-(--b-text) shadow-(--b-rest)',
      'group-enabled:group-hover:brightness-110 group-enabled:group-active:brightness-100',
      'group-enabled:group-active:bg-(--b-face-down) group-enabled:group-active:shadow-(--b-down)',
      'font-semibold tracking-[0.12em] uppercase',
    ],
  }),
};
