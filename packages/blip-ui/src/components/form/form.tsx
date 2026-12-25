'use client';

import {
  type FormEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
} from 'react';

import { LINE, useKeyScope, useKeydown } from '../../hooks/key-layer';
import { useAnnounce } from '../../providers/announcer';
import { useFeedback } from '../../providers/feedback';
import { building } from '../../utils/dev';
import { useMergedRef } from '../../utils/refs';
import { ROWS, stops } from '../../utils/stops';
import { form as styles } from './form.styles';

export interface FormProps {
  /** Its rows: `Field`s, and `Actions` with the buttons */
  children: ReactNode;
  /** It was sent (Enter in a field, or a button with `type="submit"`), with its fields' values by `name` */
  onSubmit?: (data: FormData) => void;
  /** The `<form>`, for `focusPart` */
  ref?: Ref<HTMLFormElement>;
  className?: string;
}

/**
 * A form window's controls, moved between as a game does: Up and Down go
 * from row to row (wrapping at the ends), Left and Right along a row of
 * buttons, Enter in a field sends the form, Esc leaves a field. Each
 * `Field` is a row and an `Actions` its buttons, in the order they are
 * written; nobody hooks up keys. Tab works as on the web, so a screen
 * reader and a keyboard user lose nothing. A native `<form>`, so `name`s
 * and a button with `type="submit"` work as they do in a browser. It goes
 * inside a window's `Content`, and lays its rows out as the `Content`
 * does. A form and a menu share the arrows of a screen as two menus do:
 * the one last pointed at or focused has them. A window is a menu or a
 * form, so a `Picker` inside a `Form` is refused.
 */
export const Form = ({
  children,
  onSubmit,
  ref: outer,
  className,
}: FormProps) => {
  const ref = useRef<HTMLFormElement>(null);
  const refs = useMergedRef(ref, outer);
  const play = useFeedback();
  const { holds } = useKeyScope('menu', ref);
  // The row last left, so the next arrow after Esc goes back to it
  const last = useRef<Element | null>(null);

  useKeydown(
    event => {
      const root = ref.current;
      if (!root || !holds()) return;
      const target = event.target as HTMLElement | null;
      const inside = !!target && root.contains(target);
      // Keys on something outside the form are its own; a stacked window
      // that holds it (focused as it opens on a tap) passes them on
      const holder = target?.closest('[data-slot=picker-window]');
      if (!inside && target !== document.body && !holder?.contains(root))
        return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      // While an input method composes, its keys pick the candidate
      if (event.isComposing) return;

      const rows = [...root.querySelectorAll(ROWS)].filter(
        row => stops(row).length > 0,
      );
      const at = inside ? rows.findIndex(row => row.contains(target)) : -1;
      const row = at === -1 ? undefined : rows[at];

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (!rows.length) return;
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const from =
          at !== -1
            ? at
            : last.current && rows.includes(last.current)
              ? rows.indexOf(last.current) - step
              : step === 1
                ? -1
                : rows.length;
        const next = rows[(from + step + rows.length) % rows.length]!;
        play('move');
        stops(next)[0]!.focus();
        return;
      }

      if (
        row?.matches('[data-slot=actions]') &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      ) {
        const buttons = stops(row);
        const here = buttons.indexOf(target!);
        if (here === -1) return;
        event.preventDefault();
        const step = event.key === 'ArrowRight' ? 1 : -1;
        play('move');
        buttons[(here + step + buttons.length) % buttons.length]!.focus();
        return;
      }

      // Enter in a line of text sends the form, as a game's "done"
      // (once: the browser's own submit on Enter is held back)
      // Not a held Enter's repeats: the press that opened the form's window
      // would send it at once
      if (
        event.key === 'Enter' &&
        !event.repeat &&
        inside &&
        target!.matches(LINE)
      ) {
        event.preventDefault();
        play('confirm');
        root.requestSubmit();
      }
    },
    true,
    // A single line of text has no use for these: they are the form's
    { fromLine: ['ArrowUp', 'ArrowDown', 'Enter'] },
  );

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const remember = (event: FocusEvent) => {
      last.current = (event.target as Element).closest(ROWS);
    };
    root.addEventListener('focusin', remember);
    return () => root.removeEventListener('focusin', remember);
  }, []);

  useEffect(() => {
    if (!building()) return;
    if (ref.current?.querySelector('[data-slot=picker]'))
      console.error(
        'Blip UI: a Picker inside a Form. A window is a menu or a form (`docs/blip-harness/research/forms-and-navigation.md`, decision 1): give the menu its own window, or make its choices fields.',
      );
  }, []);

  return (
    <form
      ref={refs}
      data-slot="form"
      noValidate
      className={styles.root({ className })}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit?.(new FormData(event.currentTarget));
      }}
    >
      {children}
    </form>
  );
};

export interface FormErrorProps {
  /** A sentence: what is wrong and what to do about it */
  children: ReactNode;
  className?: string;
}

/**
 * Why the form can't be sent, when no single field is wrong: too little
 * gold for the whole order. It stands in the form where it is written,
 * right above the `Actions`, for as long as it is rendered, and is said to
 * a screen reader as it appears, as its words change and each time the
 * form is sent with it there. What is wrong with one field is that
 * field's `FieldError`.
 */
export const FormError = ({ children, className }: FormErrorProps) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const said = useRef('');
  const announce = useAnnounce();

  useEffect(() => {
    const words = ref.current?.textContent ?? '';
    if (words === said.current) return;
    said.current = words;
    announce(words);
  });

  useEffect(() => {
    const form = ref.current?.closest('form');
    if (!form) return;
    // Heard before React's `onSubmit`, so what a sent form says replaces it
    const again = () => announce(said.current);
    form.addEventListener('submit', again);
    return () => form.removeEventListener('submit', again);
  }, [announce]);

  return (
    <p ref={ref} data-slot="form-error" className={styles.error({ className })}>
      {children}
    </p>
  );
};
