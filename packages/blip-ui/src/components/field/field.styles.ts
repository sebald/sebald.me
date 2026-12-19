import { cva } from '../../utils/styles';

export const field = {
  root: cva({
    base: [
      'group/field grid min-w-0 items-baseline gap-x-regular',
      'grid-cols-[minmax(0,1fr)_auto]',
      "[grid-template-areas:'label_label'_'control_control'_'description_count'_'error_count']",
      '*:[grid-area:control]',
      '*:data-[slot=field-label]:[grid-area:label]',
      '*:data-[slot=field-label]:mb-related',
      '*:data-[slot=field-description]:[grid-area:description]',
      '*:data-[slot=field-description]:mt-related',
      '*:data-[slot=field-error]:[grid-area:error]',
      '*:data-[slot=field-error]:mt-related',
      '*:data-[slot=field-count]:[grid-area:count]',
      '*:data-[slot=field-count]:mt-related',
      "has-[>[data-slot=stepper]]:[grid-template-areas:'label_control'_'description_description'_'error_error']",
      'has-[>[data-slot=stepper]]:*:data-[slot=field-label]:mb-0',
      'has-[>[data-slot=stepper]]:*:data-[slot=field-description]:mt-joined',
      'has-[>[data-slot=stepper]]:*:data-[slot=field-error]:mt-joined',
      'has-[>[data-slot=stepper]]:*:data-[slot=field-description]:relative',
      'has-[>[data-slot=stepper]]:*:data-[slot=field-error]:relative',
    ],
  }),
  label: cva({
    base: 'relative text-(--bui-text-bright) data-[disabled]:bui-disabled',
  }),
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 right-[calc(100%+--theme(--spacing-cursor))] -translate-y-1/2',
      'h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 [@media(hover:hover),(pointer:fine)]:group-has-[:focus-visible]/field:opacity-100',
    ],
  }),
  error: cva({ base: 'm-0 text-[0.85em] text-(--bui-danger-light)' }),
  count: cva({
    base: [
      'text-[0.85em] text-(--bui-muted) tabular-nums',
      'min-w-[calc(var(--fc-digits)*1ch)] text-right',
      'data-[disabled]:bui-disabled',
    ],
  }),
};
