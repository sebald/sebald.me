'use client';

import {
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  Children,
  createContext,
  isValidElement,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useKeydown, useKeyScope } from '../../hooks/key-layer';
import { useInputKind } from '../../hooks/use-input-kind';
import { useFeedback } from '../../providers/feedback';
import { KeyCap } from '../key-cap/key-cap';
import { type FaceLook, FaceLookContext } from './face-look';
import { isStep, stepFace } from './faces.keys';
import { faces } from './faces.styles';
import { NameContext, type NameRoom } from './names';

interface Choice {
  value: string | undefined;
  press: (value: string) => void;
}

const ChoiceContext = createContext<Choice | null>(null);

/** The longest name and the widest plate of the row, which give them all their size */
const useLongest = () => {
  const [names, setNames] = useState<readonly NameRoom[]>([]);
  const report = useCallback((room: NameRoom) => {
    const name = { ...room };
    setNames(all => [...all, name]);
    return () => setNames(all => all.filter(one => one !== name));
  }, []);
  const letters = names.flatMap(name =>
    'letters' in name ? name.letters : [],
  );
  const plates = names.flatMap(name => ('plate' in name ? name.plate : []));
  const style = {
    '--longest': letters.length ? Math.max(...letters) : undefined,
    '--widest': plates.length ? Math.max(...plates) : undefined,
  } as CSSProperties;
  return { report, style };
};

export interface FacesProps {
  /** What the group is, for assistive technology ("Cast", "Your role") */
  'aria-label': string;
  /**
   * Makes it a grid of this many columns the player chooses from: the arrows
   * and W, A, S and D move the choice, Enter and Space confirm it. Without
   * it the faces stand in one row, which takes no key: they are the game's
   */
  columns?: number;
  /** With `columns`, the `value` of the chosen `Face`; the state lives with the caller */
  value?: string;
  /** With `columns`, called with the face a key or a press chooses */
  onValueChange?: (value: string) => void;
  /** With `columns`, called by Enter, Space or a press on the chosen face */
  onConfirm?: (value: string) => void;
  /** Its `Face`s, in reading order */
  children: ReactNode;
  className?: string;
}

/** Nothing has the focus, or only the stage: Enter and Space are the grid's */
const focusFree = () => {
  const focused = document.activeElement;
  return (
    !focused ||
    focused === document.body ||
    focused.matches('[data-slot=stage]')
  );
};

const buttonsOf = (root: HTMLElement | null) => [
  ...(root?.querySelectorAll<HTMLButtonElement>('[data-slot=face-button]') ??
    []),
];

const isOpen = (button: HTMLElement) =>
  button.getAttribute('aria-disabled') !== 'true';

const FaceGrid = ({
  columns,
  value,
  onValueChange,
  onConfirm,
  children,
  className,
  ...props
}: FacesProps & { columns: number }) => {
  const play = useFeedback();
  const ref = useRef<HTMLDivElement>(null);
  const { holds } = useKeyScope('menu', ref);
  const { report, style } = useLongest();

  const press = (pressed: string) => {
    if (pressed === value) {
      play('confirm');
      onConfirm?.(pressed);
      return;
    }
    play('move');
    onValueChange?.(pressed);
  };

  useKeydown(event => {
    if (!holds() || event.defaultPrevented || event.isComposing) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const buttons = buttonsOf(ref.current);
    const at = buttons.findIndex(button => button.dataset.value === value);
    if (isStep(event.key)) {
      event.preventDefault();
      const open = buttons.map(isOpen);
      const next =
        at === -1 ? open.indexOf(true) : stepFace(event.key, at, columns, open);
      const to = buttons[next];
      if (!to || next === at) return;
      if (ref.current?.contains(document.activeElement))
        to.focus({ preventScroll: true });
      play('move');
      onValueChange?.(to.dataset.value!);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // A focused button presses itself
    if (!focusFree()) return;
    event.preventDefault();
    if (!event.repeat) buttons[at]?.click();
  });

  return (
    <div
      ref={ref}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, and these are characters
      role="group"
      data-slot="faces"
      className={faces.root({ className })}
      style={{ gridTemplateColumns: `repeat(${columns}, auto)`, ...style }}
      {...props}
    >
      <ChoiceContext value={{ value, press }}>
        <NameContext value={report}>{children}</NameContext>
      </ChoiceContext>
    </div>
  );
};

const FaceRow = ({
  className,
  children,
  ...props
}: Pick<FacesProps, 'aria-label' | 'children' | 'className'>) => {
  const { report, style } = useLongest();
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, and these are characters
      role="group"
      data-slot="faces"
      className={faces.root({ row: true, className })}
      style={style}
      {...props}
    >
      <NameContext value={report}>{children}</NameContext>
    </div>
  );
};

/**
 * The faces of a cast or a choice, side by side. In a row each `Face` is a
 * button of the game's, with its own `chosen` and `onClick`. With `columns`
 * it is a grid with one choice, `value`, that the keys move without a click
 * first, as they do in a `Picker`.
 */
export const Faces = ({ columns, ...props }: FacesProps) => {
  if (columns !== undefined) return <FaceGrid columns={columns} {...props} />;
  const {
    value: _value,
    onValueChange: _onValueChange,
    onConfirm: _onConfirm,
    ...rest
  } = props;
  return <FaceRow {...rest} />;
};

export interface FaceProps extends Omit<
  ComponentProps<'button'>,
  'aria-label' | 'aria-pressed' | 'aria-disabled' | 'type' | 'value'
> {
  /**
   * What a screen reader says for it, everything the picture shows: the
   * name, and its state in words ("Jo, placed", "Dev, Sam, shipped")
   */
  'aria-label': string;
  /** What it is called in a `Faces` with `columns`, which then says whether it is chosen */
  value?: string;
  /**
   * It is the one picked: the frame is yellow, and on a phone twice as
   * thick. `maybe` is a pick not made for good, the same line dashed
   * @default false
   */
  chosen?: boolean | 'maybe';
  /**
   * The frame blinks while it is chosen, for a screen that is about this
   * choice alone. It stays lit under reduced motion
   * @default false
   */
  blink?: boolean;
  /**
   * Dealt with, and still to be pressed: the art is darker and the name quiet
   * @default false
   */
  done?: boolean;
  /**
   * Can't be picked now. It keeps the focus and says so to a screen reader
   * @default false
   */
  disabled?: boolean;
  /**
   * Whether the art is darker, where that is not the same as `done`: at a
   * question about everybody, all are bright
   */
  dimmed?: boolean;
  /**
   * Something elsewhere on the screen speaks of it: a thin white line round
   * the frame, `chosen` or not
   * @default false
   */
  pointed?: boolean;
  /** A `Portrait` first, then a `FaceMark`, a `KeyCap`, a `FaceName` or a `Nameplate`, and a `FaceInfo` as needed */
  children: ReactNode;
  className?: string;
}

/**
 * One character to press: a framed face, and under it the name and a quiet
 * line. The whole column is the button, laid over what it shows, so all its
 * other props (`onClick`, `onPointerEnter`, `aria-keyshortcuts`) are the
 * button's. What it shows is a picture, `aria-label` says it.
 */
export const Face = ({
  value,
  chosen: ownChosen = false,
  blink = false,
  done = false,
  disabled = false,
  dimmed = done,
  pointed = false,
  onClick,
  children,
  className,
  ...props
}: FaceProps) => {
  const choice = use(ChoiceContext);
  const play = useFeedback();
  const chosen =
    choice && value !== undefined ? choice.value === value : ownChosen;
  const look = useMemo<FaceLook>(
    () => ({ chosen, blink, dimmed, disabled }),
    [chosen, blink, dimmed, disabled],
  );
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      play('bump');
      return;
    }
    onClick?.(event);
    if (value !== undefined) choice?.press(value);
  };
  return (
    <div
      data-slot="face"
      data-quiet={done || disabled || undefined}
      className={faces.face({
        raised: Boolean(chosen) || pointed,
        disabled,
        quiet: done || disabled,
        className,
      })}
    >
      <button
        type="button"
        data-slot="face-button"
        data-value={value}
        aria-pressed={Boolean(chosen)}
        aria-disabled={disabled || undefined}
        className={faces.button()}
        onClick={press}
        {...props}
      />
      <FaceLookContext value={look}>{children}</FaceLookContext>
      {pointed && (
        <span
          aria-hidden
          data-slot="face-pointed"
          className={faces.pointed({ chosen })}
        />
      )}
    </div>
  );
};

export interface FaceMarkProps {
  /** The game's art or a `Stamp`: a pin, a word across the face */
  children: ReactNode;
  className?: string;
}

/** Over the face, at its lower edge: a `Stamp`, or a mark of the game's own */
export const FaceMark = ({ className, children }: FaceMarkProps) => (
  <span aria-hidden data-slot="face-mark" className={faces.mark({ className })}>
    {children}
  </span>
);

export interface FaceNameProps {
  /**
   * The name on the picture; it gets smaller rather than wider than the face,
   * and the other names of the row with it.
   * A line break (`Cross\nout`) lets two words stand over each other
   */
  children: string;
  className?: string;
}

/** The name under the face, never bold: the frame alone says who is chosen */
export const FaceName = ({ className, children }: FaceNameProps) => {
  const letters = Math.max(...children.split('\n').map(line => line.length));
  const report = use(NameContext);
  useLayoutEffect(() => report?.({ letters }), [report, letters]);
  return (
    <span
      aria-hidden
      data-slot="face-name"
      className={faces.name({ className })}
      style={{ '--letters': letters } as CSSProperties}
    >
      <span className={faces.word()}>{children}</span>
    </span>
  );
};

/** A key's box is about three letters wide, and there is none under a finger */
const KEY_LETTERS = 3;

const lettersOf = (children: ReactNode, touch: boolean): number =>
  Children.toArray(children).reduce<number>((sum, child) => {
    if (typeof child === 'string' || typeof child === 'number')
      return sum + String(child).length;
    if (!isValidElement<{ children?: ReactNode }>(child)) return sum;
    if (child.type === KeyCap) return sum + (touch ? 0 : KEY_LETTERS);
    return sum + lettersOf(child.props.children, touch);
  }, 0);

export interface FaceInfoProps {
  /** A `KeyCap`, a word or both; it gets smaller rather than wider than the face */
  children: ReactNode;
  className?: string;
}

/** The quiet line under the name: the face's key, a word about it ("Target") */
export const FaceInfo = ({ className, children }: FaceInfoProps) => {
  const touch = useInputKind() === 'touch';
  return (
    <span
      aria-hidden
      data-slot="face-info"
      className={faces.info({ className })}
      style={{ '--letters': lettersOf(children, touch) + 1 } as CSSProperties}
    >
      <span className={faces.detail()}>{children}</span>
    </span>
  );
};
