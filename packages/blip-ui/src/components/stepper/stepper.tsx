'use client';

import { useFieldRootContext } from '@base-ui/react/internals/field-root-context';
import {
  useLabelableContext,
  useLabelableId,
} from '@base-ui/react/internals/labelable-provider';
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

import { useFeedback } from '../../providers/feedback';
import { building } from '../../utils/dev';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../field/field';
import { Step, valueRoom } from '../setting/setting';
import { isToggle, stepTo } from './stepper.keys';
import { stepper as styles } from './stepper.styles';

export interface StepperControlProps {
  /**
   * What it can be, in order, as shown and as sent with a form:
   * `['Off', 'On']` is a switch, anything else steps through its values
   * (`['Normal', 'Hard']`, `['Slow', 'Normal', 'Fast']`)
   */
  values: readonly string[];
  /** The value now (controlled) */
  value?: string;
  /** The value at first (uncontrolled); the first of `values` by default */
  defaultValue?: string;
  /** The value changed: Left, Right, Enter, Space or a tap */
  onValueChange?: (value: string) => void;
  /**
   * The values are a range, low to high (a volume, a brightness): it
   * stops at its ends, the arrow there dim, a push past it bumps, and a
   * tap steps by the arrow it is nearer. Without it a choice goes round
   * @default false
   */
  range?: boolean;
  /** Whether it ignores the player; dim. Its `Field`'s `disabled` does the same */
  disabled?: boolean;
  /** Identifies its value when a form is submitted; its `Field`'s `name` does the same */
  name?: string;
  className?: string;
}

/**
 * A value between two step arrows, as the control of a `Field`: Left and
 * Right step it and it goes round, Enter, Space and a tap step it on.
 * Off and On are a switch to a screen reader; any other values a slider
 * that says its value (`Difficulty, Normal`), two of them included.
 * Up and Down are left to the `Form`, so it is a row like any other.
 * A tap on its label steps it too, so the whole row is the target.
 */
export const StepperControl = ({
  values,
  value,
  defaultValue,
  onValueChange,
  range = false,
  disabled: disabledProp = false,
  name: nameProp,
  className,
}: StepperControlProps) => {
  const play = useFeedback();
  const field = useFieldRootContext(false);
  const { labelId, getDescriptionProps } = useLabelableContext();
  // Not a labelable element: the label names it by `aria-labelledby`
  useLabelableId({ id: null });
  const ref = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const [inner, setInner] = useState(defaultValue ?? values[0]);
  const current = value ?? inner;
  const at = Math.max(0, values.indexOf(current ?? ''));
  const disabled = disabledProp || !!field.disabled;
  const name = field.name ?? nameProp;
  const toggle = isToggle(values);

  // A value it does not have shows and sends the first: say so while building
  useEffect(() => {
    if (building() && current !== undefined && !values.includes(current))
      console.error(
        `Blip UI: a Stepper's value "${current}" is not one of its values (${values.join(', ')}); it shows the first.`,
      );
  }, [current, values]);

  const go = (index: number | null) => {
    if (disabled || index === null) return;
    // A range pushed past its end stays, and says so
    if (index === at) {
      if (range) play('bump');
      return;
    }
    play('move');
    setInner(values[index]!);
    onValueChange?.(values[index]!);
  };
  /** On to the next value, as a tap */
  const forward = () => go(stepTo('ArrowRight', at, values.length, range));
  /** A tap on the value: on, or for a range by the arrow it is nearer */
  const tap = (event: MouseEvent<HTMLDivElement>) => {
    const value = valueRef.current?.getBoundingClientRect();
    if (range && value && event.clientX < value.left + value.width / 2)
      go(stepTo('ArrowLeft', at, values.length, true));
    else forward();
  };

  // A tap on its field's label steps it as a tap on the value does: the
  // label is not tied to it by `for`, which only a native control takes.
  // Heard on the field, so a label rendered later counts too
  const tapLabel = useEffectEvent((event: Event) => {
    if (!(event.target as Element | null)?.closest?.('[data-slot=field-label]'))
      return;
    ref.current?.focus({ preventScroll: true });
    forward();
  });
  useEffect(() => {
    const row = ref.current?.closest('[data-slot=field]');
    if (!row) return;
    const tap = (event: Event) => tapLabel(event);
    row.addEventListener('click', tap);
    return () => row.removeEventListener('click', tap);
  }, []);

  const keydown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const next = stepTo(event.key, at, values.length, range);
    if (next === null) return;
    event.preventDefault();
    // A held key runs through the steps; it would only blink two values,
    // and bump again and again at a range's end
    if (event.repeat && (values.length === 2 || next === at)) return;
    go(next);
  };

  return (
    // A switch or a slider, by its values: the rule reads only a fixed role
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={ref}
      data-slot="stepper"
      {...getDescriptionProps({})}
      role={toggle ? 'switch' : 'slider'}
      {...(toggle
        ? { 'aria-checked': at === 1 }
        : {
            'aria-orientation': 'horizontal' as const,
            'aria-valuemin': 0,
            'aria-valuemax': values.length - 1,
            'aria-valuenow': at,
            'aria-valuetext': values[at],
          })}
      aria-labelledby={labelId}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? undefined : 0}
      className={styles.root({ className })}
      onKeyDown={keydown}
      onClick={tap}
    >
      <Step points="left" more={!range || at > 0} className={styles.step()} />
      <span ref={valueRef} className={styles.value()} style={valueRoom(values)}>
        {values[at]}
      </span>
      <Step more={!range || at < values.length - 1} className={styles.step()} />
      {name !== undefined && (
        <input type="hidden" name={name} value={values[at] ?? ''} />
      )}
    </div>
  );
};

export interface StepperProps extends Omit<StepperControlProps, 'className'> {
  /** What it sets, its label: `Music` */
  children: ReactNode;
  /** A line under it that says what the setting does */
  description?: string;
  /** What is wrong with the value. Its presence marks the field invalid */
  error?: string;
  /** Goes on the `Field`, the row; a `StepperControl` takes its own */
  className?: string;
}

/**
 * The form's one choice control, a setting with its label: `Music ◀ On ▶`,
 * `Speed ◀ Normal ▶`. A `Field` holding a `StepperControl`: two values flip
 * (On and Off), more step and go round, a `range` stops at its ends. `description` and `error` are its
 * `FieldDescription` and `FieldError`. In a menu, the same row is a
 * `PickerSetting`.
 */
export const Stepper = ({
  children,
  description,
  error,
  disabled,
  name,
  className,
  ...props
}: StepperProps) => (
  <Field disabled={disabled} name={name} className={className}>
    <FieldLabel>{children}</FieldLabel>
    <StepperControl {...props} />
    {description && <FieldDescription>{description}</FieldDescription>}
    {error && <FieldError>{error}</FieldError>}
  </Field>
);
