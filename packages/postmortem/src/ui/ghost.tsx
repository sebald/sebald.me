'use client';

import { Button, SpeechBubble, useInputKind, usePixels } from '@sebald/blip-ui';
import type { ReactNode } from 'react';

/**
 * The ghost's words by the board, without a tail: it would point at a face
 * in the cast row, not at the ghost. The kit always
 * draws one, outside the bubble's box, so the box is all that shows
 */
export const Tailless = ({ children }: { children: ReactNode }) => (
  <SpeechBubble offset={-20} className="w-full [clip-path:inset(0)]">
    {children}
  </SpeechBubble>
);

interface ChoiceProps {
  label: string;
  keys?: string;
  /** The one that goes on; the other leaves it at that */
  main?: boolean;
  /** Smaller on a phone too, where two have to stand side by side; a thumb still has its 44 pixels */
  compact?: boolean;
  /** `byKeys`: the button had the focus, which goes with it */
  onClick: (byKeys: boolean) => void;
}

export const Choice = ({
  label,
  keys,
  main = false,
  compact = false,
  onClick,
}: ChoiceProps) => {
  const { tall } = usePixels();
  const touch = useInputKind() === 'touch';
  return (
    <Button
      variant={main ? 'primary' : 'secondary'}
      // The statements under it need the room on a low window
      size={!compact && (tall || touch) ? 'default' : 'small'}
      className={
        compact
          ? 'touch:after:absolute touch:after:inset-x-0 touch:after:-inset-y-1.5'
          : undefined
      }
      // A press by a key or a screen reader has no click count
      onClick={event => onClick(event.detail === 0)}
    >
      {label}
      {/* The button's face is a flex box, which drops a plain space */}
      {keys && <span className="touch:hidden">{`\u00a0(${keys})`}</span>}
    </Button>
  );
};

const Choices = ({ children }: { children: ReactNode }) => (
  <div className="flex gap-section">{children}</div>
);

interface GhostSaysProps {
  text: string;
  choices?: readonly ChoiceProps[];
}

/** What the ghost says about a board on which everyone has a place, while it floats over it (`GhostFigure`) */
export const GhostSays = ({ text, choices }: GhostSaysProps) => (
  <section
    aria-label="Ghost"
    className="flex w-full flex-col items-start gap-related"
  >
    <Tailless>{text}</Tailless>
    {choices && (
      <Choices>
        {choices.map(choice => (
          <Choice key={choice.label} {...choice} />
        ))}
      </Choices>
    )}
  </section>
);
