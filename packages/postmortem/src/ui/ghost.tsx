'use client';

import {
  Actions,
  Button,
  SpeechBubble,
  useInputKind,
  usePixels,
} from '@sebald/blip-ui';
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
  /** `byKeys`: the button had the focus, which goes with it */
  onClick: (byKeys: boolean) => void;
}

/** One of the answers in the ghost's bubble, inside its `Actions` */
export const Choice = ({ label, keys, main = false, onClick }: ChoiceProps) => {
  const { tall } = usePixels();
  const touch = useInputKind() === 'touch';
  return (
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
};

interface GhostSaysProps {
  text: string;
  choices?: readonly ChoiceProps[];
}

/** What the ghost says about a board on which everyone has a place, while it floats over it (`GhostFigure`) */
export const GhostSays = ({ text, choices }: GhostSaysProps) => (
  <section aria-label="Ghost" className="w-full">
    <Tailless>
      {text}
      {choices && (
        <Actions>
          {choices.map(choice => (
            <Choice key={choice.label} {...choice} />
          ))}
        </Actions>
      )}
    </Tailless>
  </section>
);
