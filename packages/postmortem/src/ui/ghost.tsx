'use client';

import {
  Actions,
  Button,
  SpeechBubble,
  useInputKind,
  usePixels,
} from '@sebald/blip-ui';
import type { CSSProperties, ReactNode } from 'react';

import { cn } from './styles.utils';

/**
 * The ghost's words by the board, without a tail: it would point at a face
 * in the cast row, not at the ghost. The kit always
 * draws one, outside the bubble's box, so the box is all that shows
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

interface GhostSaysProps {
  text: string;
  choices?: readonly ChoiceProps[];
}

/** What the ghost says about a board on which everyone has a place, while it floats over it (`GhostFigure`) */
export const GhostSays = ({ text, choices }: GhostSaysProps) => {
  const edge = useAnswersEdge();
  return (
    <section aria-label="Ghost" className="w-full">
      <Tailless className={choices && edge}>
        {text}
        {choices && (
          <Answers>
            {choices.map(choice => (
              <Choice key={choice.label} {...choice} />
            ))}
          </Answers>
        )}
      </Tailless>
    </section>
  );
};
