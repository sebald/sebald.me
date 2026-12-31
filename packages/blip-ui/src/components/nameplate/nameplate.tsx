'use client';

import {
  Children,
  type CSSProperties,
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
   * What it is for: `default` says who or what this is, `place` where this
   * is, `special` is the one everything on the screen is about, a brass
   * plaque with a screw at each end
   * @default 'default'
   */
  variant?: 'default' | 'place' | 'special';
  /** The name, in one line, and after it a `KeyCap` of one letter where a key picks what it names */
  children: ReactNode;
  className?: string;
}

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
  const { letters, side, width, height } = plateOf(name, variant);
  const report = use(NameContext);
  useLayoutEffect(() => report?.({ plate: letters }), [report, letters]);
  return (
    <span
      aria-hidden
      data-slot="nameplate"
      className={styles.root({ variant, className })}
      style={
        {
          '--letters': letters,
          '--side': side,
          '--width': width,
          '--height': height,
        } as CSSProperties
      }
    >
      <span className={styles.plate()}>
        <span className={styles.face()} />
        {variant === 'special' && <span className={styles.screws()} />}
        <span className={styles.name()}>{name}</span>
        {parts.filter(part => !isText(part))}
      </span>
    </span>
  );
};
