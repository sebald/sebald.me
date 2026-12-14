import type { CSSProperties, ReactNode } from 'react';

import { setting as styles } from './setting.styles';

export interface StepProps {
  /** Which way it points: `left` (back) or `right` (on) */
  points?: 'left' | 'right';
  /** Whether there is more that way; dim at the end it cannot go past */
  more?: boolean;
  className?: string;
}

/** Left or right of a setting's value: a pixel triangle, dim at an end */
export const Step = ({
  points = 'right',
  more = true,
  className,
}: StepProps) => (
  <span
    aria-hidden
    data-slot="step"
    className={styles.step({ points, more, className })}
  />
);

/**
 * The room a value takes, as a style: the longest of the values it steps
 * through, in characters, so the arrows stay put as it steps and stand by
 * the value. Six characters without them
 */
export const valueRoom = (values?: readonly string[]) =>
  values?.length
    ? ({
        // Characters as the player sees them, an emoji one
        '--bui-value-chars': Math.max(
          ...values.map(value => [...value].length),
        ),
      } as CSSProperties)
    : undefined;

export interface SettingProps {
  /** The value shown between the arrows */
  children: ReactNode;
  /** The values it steps through, the value one of them: its box fits the longest, so the arrows stay put by the value. Six characters without; a longer value widens it */
  values?: readonly string[];
  /** A range at its first value: the left arrow is dim. A choice goes round and leaves it unset */
  first?: boolean;
  /** A range at its last value: the right arrow is dim. A choice leaves it unset */
  last?: boolean;
  className?: string;
}

/**
 * A setting's value between its step arrows, pushed to the row's end.
 * It only shows the value: in a Picker, `PickerSetting` draws it and
 * takes the keys; elsewhere bring your own handlers.
 */
export const Setting = ({
  children,
  values,
  first = false,
  last = false,
  className,
}: SettingProps) => (
  <span data-slot="setting" className={styles.root({ className })}>
    <Step points="left" more={!first} />
    <span className={styles.value()} style={valueRoom(values)}>
      {children}
    </span>
    <Step more={!last} />
  </span>
);
