'use client';

import {
  type HTMLAttributes,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { prefersReducedMotion } from '../../hooks/use-clock';
import { useFeedback } from '../../providers/feedback';
import { typewriter } from './typewriter.styles';

export interface TypewriterProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  /** The whole line */
  children: string;
  /**
   * Characters a second, on its own clock
   * @default 30
   */
  rate?: number;
  /**
   * Show the whole line now: set it when a press or a tap skips the typing
   * @default false
   */
  skipped?: boolean;
  /** Called once when the whole line is out: typed, skipped or at once */
  onDone?: () => void;
  /**
   * How many characters are typed, clamped to the line, from a clock of
   * yours: `rate`, `skipped` and `onDone` are then unused
   */
  typed?: number;
  /**
   * Play `type` through `useFeedback()` with the text each step adds
   * @default false
   */
  sound?: boolean;
}

/** What both modes pass on to the line */
type LineProps = Omit<TypewriterProps, 'rate' | 'skipped' | 'onDone' | 'typed'>;

/** The line so far, the rest holding its room unseen */
const Shown = ({
  children,
  typed,
  sound = false,
  className,
  ...props
}: LineProps & { typed: number }) => {
  const play = useFeedback();
  const shown = Math.max(0, Math.min(children.length, Math.floor(typed)));
  // What was typed before this render: a new line starts from nothing,
  // one already on screen when this mounts makes no sound for it
  const before = useRef({ line: children, shown });
  useEffect(() => {
    const last = before.current;
    const from = last.line === children ? last.shown : 0;
    before.current = { line: children, shown };
    if (sound && shown > from) play('type', children.slice(from, shown));
  }, [sound, children, shown, play]);
  return (
    <span
      data-slot="typewriter"
      className={typewriter.root({ className })}
      {...props}
    >
      {children.slice(0, shown)}
      {shown < children.length && (
        <span className={typewriter.rest()}>{children.slice(shown)}</span>
      )}
    </span>
  );
};

const onMotionChange = (change: () => void) => {
  if (typeof matchMedia === 'undefined') return () => {};
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
};

/** Types its line on its own clock, one character a step, and stops */
const Typing = ({
  rate = 30,
  skipped = false,
  onDone,
  ...props
}: LineProps & Pick<TypewriterProps, 'rate' | 'skipped' | 'onDone'>) => {
  const length = props.children.length;
  // False on the server, so a page rendered there hydrates without a mismatch
  const reduced = useSyncExternalStore(
    onMotionChange,
    prefersReducedMotion,
    () => false,
  );
  const instant = skipped || reduced;
  const [count, setCount] = useState(0);
  const said = useRef(false);
  const done = useEffectEvent(() => {
    if (said.current) return;
    said.current = true;
    onDone?.();
  });
  useEffect(() => {
    // Out once stays out: a later rate or skip types nothing again
    if (said.current) return;
    let frame = 0;
    if (instant) {
      frame = requestAnimationFrame(() => setCount(length));
      done();
      return () => cancelAnimationFrame(frame);
    }
    const tick = 1000 / Math.max(1, rate);
    const start = performance.now();
    const loop = (now: number) => {
      const typed = Math.min(length, Math.floor((now - start) / tick));
      setCount(typed);
      if (typed === length) return done();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [instant, rate, length]);
  return <Shown {...props} typed={instant ? length : count} />;
};

/**
 * A line typing itself out, the way a game's dialogue does. The rest of
 * the line holds its room, unseen, so the text never rewraps or grows its
 * box as it types. It keeps its own time at `rate`, starts again from
 * nothing for each new line, and shows the whole line when `skipped` or
 * under reduced motion. Pass `typed` instead only when a clock of yours
 * also decides when the line is over.
 */
export const Typewriter = ({
  typed,
  rate,
  skipped,
  onDone,
  ...line
}: TypewriterProps) =>
  typed === undefined ? (
    <Typing
      key={line.children}
      rate={rate}
      skipped={skipped}
      onDone={onDone}
      {...line}
    />
  ) : (
    <Shown typed={typed} {...line} />
  );
