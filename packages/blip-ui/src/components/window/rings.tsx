import { CORNERS, rounded } from '../../foundations/corners';
import { type ClassValue, cva } from '../../utils/styles';

const styles = {
  ring: cva({ base: 'absolute' }),
  ground: cva({
    base: 'absolute inset-0 -z-1 bg-(--bui-surface)',
    variants: { edge: { all: '', top: 'top-joined' } },
  }),
};

export interface RingsProps {
  /** The rings from the outside in, each a stage pixel wide */
  colours: string[];
  /** The corner the outermost takes (`CORNERS`), each ring inside it the next */
  corner?: number;
  /** Where the outermost starts, in stage pixels from its parent's padding edge */
  start?: number;
  /** The variable that is a stage pixel */
  unit?: string;
  /** `top` for a part that runs from edge to edge: only the lines along its top */
  edge?: 'all' | 'top';
  slot: string;
  className?: ClassValue;
}

/** A frame's rings, one stage pixel each, the corners rounded in pixel steps */
export const Rings = ({
  colours,
  corner = 0,
  start = 0,
  unit = '--px',
  edge = 'all',
  slot,
  className,
}: RingsProps) =>
  colours.map((colour, i) => {
    const inset = `calc(var(${unit}) * ${start + i})`;
    return (
      <span
        key={colour}
        data-slot={slot}
        aria-hidden
        className={styles.ring({ className })}
        style={{
          inset: edge === 'top' ? `${inset} 0 0` : inset,
          backgroundColor: colour,
          clipPath:
            edge === 'top' ? undefined : rounded(CORNERS[corner + i]!, unit),
        }}
      />
    );
  });

// The line, then the fill: a ring of its own, so the corner inside the line
// steps as the window's does
const QUIET = ['var(--bui-surface-light)', 'var(--bui-surface)'];

export interface QuietFrameProps {
  edge?: RingsProps['edge'];
}

/**
 * The frame of what stands beside the windows and must not outshine them (a
 * framed `ActionBar`, its menu): the window's cut corners, but one line, a
 * shade above the fill, and a plain fill. Behind the content of its parent,
 * which is `isolate` and leaves it room as a clear border: two `--bui-px`, or
 * along the `top` only one, as height is scarce held upright and the second
 * ring lies in the padding there.
 */
export const QuietFrame = ({ edge }: QuietFrameProps) => (
  <>
    <Rings
      slot="frame-ring"
      colours={QUIET}
      corner={1}
      start={edge === 'top' ? -1 : -QUIET.length}
      unit="--bui-px"
      edge={edge}
      className="-z-1"
    />
    {/* After the rings: each is a filled box, the next one lies on it */}
    <span
      data-slot="frame-ground"
      aria-hidden
      className={styles.ground({ edge })}
    />
  </>
);
