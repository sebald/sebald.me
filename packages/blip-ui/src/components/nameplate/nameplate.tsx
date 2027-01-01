'use client';

import {
  Children,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  use,
  useLayoutEffect,
} from 'react';

import { NameContext } from '../faces/names';
import { oneLine, plateOf } from './nameplate.layout';
import { nameplate as styles } from './nameplate.styles';

export { nameplateSize, type NameplateSizeOptions } from './nameplate.layout';

export interface NameplateProps {
  /**
   * What it is for: `default` says who or what this is, `badge` the
   * same over a scene with `place` plates in it, light where those are dark, `place` where
   * this is, `special` is the one everything on the screen is about, a brass
   * plaque with a screw at each end
   * @default 'default'
   */
  variant?: 'default' | 'badge' | 'place' | 'special';
  /**
   * The name, in one line, and after it a `KeyCap` of one letter where a key
   * picks what it names, or a `NameplateInfo` for a second line
   */
  children: ReactNode;
  className?: string;
}

export interface NameplateInfoProps {
  /** A word or two, in one line */
  children: string;
  className?: string;
}

/**
 * A second, quieter line on a `Nameplate`: a job, straight in the plate. A long one gets smaller
 * letters of its own, the name keeps its size
 */
export const NameplateInfo = ({ className, children }: NameplateInfoProps) => (
  <span data-slot="nameplate-info" className={styles.info({ className })}>
    {oneLine(children)}
  </span>
);

const isInfo = (child: ReactNode): child is ReactElement<NameplateInfoProps> =>
  isValidElement(child) && child.type === NameplateInfo;

const isText = (child: ReactNode) =>
  typeof child === 'string' || typeof child === 'number';

/**
 * The name of someone, something or a place on a plate over a scene or on a
 * face's lower edge. Where its container is
 * narrow it gives up the room beside the name, then its letters get smaller. Decorative: what it names says so itself
 */
export const Nameplate = ({
  variant = 'default',
  className,
  children,
}: NameplateProps) => {
  const parts = Children.toArray(children);
  const name = oneLine(parts.filter(isText).join(''));
  const line = parts.find(isInfo);
  const { letters, info, side, above } = plateOf(
    name,
    variant,
    line?.props.children,
  );
  const report = use(NameContext);
  useLayoutEffect(
    () => report?.({ plate: letters, info }),
    [report, letters, info],
  );
  return (
    <span
      aria-hidden
      data-slot="nameplate"
      className={styles.root({ variant, className })}
      style={
        {
          '--letters': letters,
          '--info': info,
          '--side': side,
          '--above': above,
        } as CSSProperties
      }
    >
      <span className={styles.plate()}>
        <span className={styles.face()} />
        {variant === 'special' && <span className={styles.screws()} />}
        <span className={styles.name()}>{name}</span>
        {parts.filter(part => !isText(part) && (info > 0 || !isInfo(part)))}
      </span>
    </span>
  );
};
