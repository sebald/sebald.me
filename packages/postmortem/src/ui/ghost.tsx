'use client';

import {
  Actions,
  Button,
  SpeechBubble,
  useInputKind,
  usePixels,
} from '@sebald/blip-ui';
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { GHOST } from '../assets/manifest';
import { artPx, artUnit } from './sprite';
import { SHORT_ROWS } from './stage';
import { cn } from './styles.utils';

/**
 * A bubble without a tail: for the ghost's words by the board, where it
 * would point at a face in the cast row, and for a culprit who cannot talk.
 * The kit always draws one, outside the bubble's box, so the box is all
 * that shows
 */
export const Tailless = ({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) => (
  <SpeechBubble
    offset={-20}
    style={style}
    className={cn('w-full [clip-path:inset(0)]', className)}
  >
    {children}
  </SpeechBubble>
);

interface ChoiceProps {
  label: string;
  keys?: string;
  /** The one that goes on; the other leaves it at that */
  main?: boolean;
  /** `byKeys`: the button had the focus, which goes with it */
  onClick: (byKeys: boolean) => void;
}

/** One of the answers in the ghost's bubble, inside its `Actions` */
export const Choice = ({ label, keys, main = false, onClick }: ChoiceProps) => {
  const { tall } = usePixels();
  const touch = useInputKind() === 'touch';
  const button = (
    <Button
      variant={main ? 'primary' : 'secondary'}
      // The statements under it need the room on a low window
      size={tall || touch ? 'default' : 'small'}
      // A press by a key or a screen reader has no click count
      onClick={event => onClick(event.detail === 0)}
    >
      {label}
      {/* The button's face is a flex box, which drops a plain space */}
      {keys && <span className="touch:hidden">{`\u00a0(${keys})`}</span>}
    </Button>
  );
  if (!main || !tall) return button;
  return (
    <>
      {button}
      <span aria-hidden className="max-w-6 flex-[1_0_0px]" />
    </>
  );
};

/**
 * The answers under the ghost's words, the first starting where the words
 * do. The kit sets a row of buttons in by the cursor's room, which a
 * bubble with answers has at its own edge instead (`useAnswersEdge`). On a
 * phone their gap is the kit's 36 CSS pixels where there is room, and less
 * (the space after a main `Choice`) before a long name takes a second row
 */
export const Answers = ({ children }: { children: ReactNode }) => (
  <Actions className="has-[>[data-slot=button]]:pl-0 tall:gap-x-1.5 tall:[&>button+button]:ml-7.5">
    {children}
  </Actions>
);

/** The left edge of a bubble with `Answers`: room for the cursor, which a finger never shows */
export const useAnswersEdge = () =>
  useInputKind() === 'touch' ? undefined : 'pl-cursor-column';

/** The bubble's tail from its upper edge, in stage pixels: the kit's least */
const TAIL_LEAST = 6;

/** The ghost's mouth, of its height */
const MOUTH = 0.35;

interface GhostSaysProps {
  text: string;
  choices?: readonly ChoiceProps[];
  /** `--art` of the board, whose ghost it is */
  art: string;
  /** Where the ghost waits: beside the words, which leave it that room */
  seat: RefObject<HTMLSpanElement | null>;
  /** Its room is kept until then */
  isOpen: boolean;
  /** The ghost is with someone on the board: nothing to point at */
  isAway: boolean;
}

/** What the ghost says about a board on which everyone has a place, beside the ghost (`GhostFigure`) */
export const GhostSays = ({
  text,
  choices,
  art,
  seat,
  isOpen,
  isAway,
}: GhostSaysProps) => {
  const edge = useAnswersEdge();
  const { scale, tall, rows } = usePixels();
  const box = useRef<HTMLDivElement>(null);
  const [tail, setTail] = useState(TAIL_LEAST);
  useLayoutEffect(() => {
    const bubble = box.current;
    const room = seat.current;
    if (!bubble || !room) return;
    const measure = () => {
      const { top, height } = room.getBoundingClientRect();
      const mouth = top + height * MOUTH - bubble.getBoundingClientRect().top;
      setTail(Math.max(TAIL_LEAST, Math.round(mouth / scale)));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(bubble);
    watch.observe(room);
    measure();
    return () => watch.disconnect();
  }, [seat, scale]);
  const Bubble = isAway ? Tailless : SpeechBubble;
  return (
    <section
      aria-label="Ghost"
      className="flex w-full items-center gap-[calc(var(--px)*6)]"
    >
      <span
        ref={seat}
        aria-hidden
        className={cn(
          'shrink-0',
          // It is higher than two lines, for which a low phone has just the room under the names
          tall && rows < SHORT_ROWS && '-mb-3',
        )}
        style={{
          ...artUnit(art),
          width: artPx(GHOST.width),
          height: artPx(GHOST.height),
        }}
      />
      <div
        ref={box}
        className={cn(
          'min-w-0',
          isOpen
            ? 'animate-ghost-says motion-reduce:animate-none'
            : 'invisible',
        )}
      >
        <Bubble
          {...(!isAway && { side: 'left', align: 'start', offset: tail })}
          className={cn('w-fit', choices && edge)}
        >
          {text}
          {choices && (
            <Answers>
              {choices.map(choice => (
                <Choice key={choice.label} {...choice} />
              ))}
            </Answers>
          )}
        </Bubble>
      </div>
    </section>
  );
};
