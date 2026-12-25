'use client';

import { type CSSProperties, type PropsWithChildren, useContext } from 'react';

import { CORNERS, rounded } from '../../foundations/corners';
import {
  type DitherRow,
  ditherBackground,
  ditherRows,
} from '../../foundations/dither';
import { useInputKind } from '../../hooks/use-input-kind';
import { NamedByTitle, PartsContext } from '../parts/parts';
import { window as styles } from './window.styles';

const RINGS = ['var(--bui-ink)', 'var(--bui-frame)', 'var(--bui-frame-inner)'];

/**
 * The fill's dithered gradient: a solid row of light under the frame,
 * then rows at a half, a quarter and an eighth of the dots; the same
 * steps in the shade up from the bottom edge, without the solid row. Low
 * contrast on purpose: light falling on the window, not a pattern.
 */
const FADE: DitherRow[] = [
  { at: 1, period: 2, offset: 0 },
  { at: 2, period: 2, offset: 1 },
  { at: 3, period: 4, offset: 0 },
  { at: 4, period: 4, offset: 2 },
  { at: 5, period: 8, offset: 0 },
  { at: 6, period: 8, offset: 4 },
];

const LIGHT = ditherRows(
  [{ at: 0, period: 1, offset: 0 }, ...FADE],
  'var(--bui-surface-light)',
  'top',
);

export const WINDOW_LIGHT = ditherBackground(LIGHT);

export const WINDOW_FILL = ditherBackground([
  ...LIGHT,
  ...ditherRows(
    FADE.map(row => ({ ...row, at: row.at - 1 })),
    'var(--bui-surface-shade)',
    'bottom',
  ),
]);

export interface WindowProps extends PropsWithChildren {
  /**
   * How large everything in it reads: `large` is for a title screen's menu,
   * its rows and its legend; the frame, the room and the cursor stay
   * @default 'default'
   */
  size?: 'default' | 'large';
  className?: string;
  style?: CSSProperties;
}

export const WindowFrame = ({
  size = 'default',
  className,
  style,
  children,
}: WindowProps) => {
  const parts = useContext(PartsContext);
  return (
    <div
      data-slot="window"
      className={styles.root({ size, className })}
      style={style}
    >
      {/* The rings; the content is not clipped, so nothing is cut at a corner */}
      {RINGS.map((colour, i) => (
        <span
          key={colour}
          data-slot="window-ring"
          aria-hidden
          className={styles.ring()}
          style={{
            inset: `calc(var(--px) * ${i})`,
            backgroundColor: colour,
            clipPath: rounded(CORNERS[i]!),
          }}
        />
      ))}
      <div
        data-slot="window-body"
        className={styles.body()}
        style={{ margin: `calc(var(--px) * ${RINGS.length})`, ...WINDOW_FILL }}
      >
        <PartsContext value={{ ...parts, choices: true, ground: undefined }}>
          <NamedByTitle>{children}</NamedByTitle>
        </PartsContext>
      </div>
    </div>
  );
};

/**
 * The quiet RPG window every text sits in: ink, a pale frame, a dark
 * fill with a dithered gradient, the corners rounded in pixel steps, all
 * on the stage's grid. It grows with what is in it; position and size
 * it from outside. Three stage pixels of it are the frame.
 */
export const Window = (props: WindowProps) => <WindowFrame {...props} />;

export interface LegendProps {
  /** Each key and what it does, for keyboards */
  keys: [key: string, does: string][];
  /** The one line for touch */
  touch: string;
  className?: string;
}

const Hints = ({ keys, touch }: Omit<LegendProps, 'className'>) => {
  const kind = useInputKind();
  if (kind === 'touch') return <>{touch}</>;
  return (
    <>
      {keys.map(([key, does], i) => (
        <span key={key}>
          {i > 0 && <span className={styles.separator()}> · </span>}
          <span className={styles.key()}>{key}</span> {does}
        </span>
      ))}
    </>
  );
};

/**
 * The control hints of what it is in. It places nothing itself: last in
 * a window (or a tab's panel) it sits along the bottom edge, right
 * aligned; on the stage itself, in its bottom right corner, and held
 * upright centred over the bar of controls
 */
export const Legend = ({ className, ...props }: LegendProps) => (
  <div data-slot="legend" className={styles.legend({ className })}>
    <Hints {...props} />
  </div>
);
