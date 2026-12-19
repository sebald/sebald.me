import { cva } from '../../utils/styles';

export const textField = {
  input: cva({
    base: [
      // A field is typed in: the stage turns selecting off, and Safari
      // then lets nothing be typed
      'm-0 select-text appearance-none rounded-none border-0 outline-none',
      // of a window's control columns (`size={1}` keeps the browser's own
      // 20 characters out of it). A window too narrow for it is too
      'w-full min-w-[calc((var(--tf-chars,15)+1)*1ch)] tall:min-w-0',
      'bg-transparent font-[inherit] text-[1em] leading-[1.25] text-(--bui-text-bright)',
      'px-0 py-field touch:min-h-11',
      '[--ul:var(--bui-dim)]',
      'shadow-[inset_0_calc(var(--bui-px)*-1)_0_var(--ul)]',
      'focus:[--ul:var(--bui-primary)]',
      'data-[invalid]:[--ul:var(--bui-danger)] data-[invalid]:caret-(--bui-danger-light)',
      'data-[disabled]:bui-disabled',
      'caret-(--bui-primary) [caret-shape:block]',
      'placeholder:text-(--bui-muted)',
      'data-[disabled]:cursor-default',
    ],
  }),
};
