'use client';

import { Button, SpeechBubble, useInputKind, usePixels } from '@sebald/blip-ui';
import type { ReactNode } from 'react';

import type { HintView } from '../lib/ghost';
import { GhostFace } from './cast';
import { cn } from './styles.utils';

export type HintLevel = 1 | 2;

interface GhostHintProps {
  view: HintView;
  level: HintLevel;
  onExplain: () => void;
  onDo: () => void;
  onClose: () => void;
  className?: string;
}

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

/**
 * The ghost beside the board with a hint in its bubble: the nudge, then
 * a press further the reasoning, then for a step the step done (H goes
 * one level on, Esc closes it)
 */
export const GhostHint = ({
  view,
  level,
  onExplain,
  onDo,
  onClose,
  className,
}: GhostHintProps) => (
  <section
    aria-label="Hint"
    className={cn('flex flex-col items-start gap-related', className)}
  >
    <Tailless>
      <GhostFace size="medium" />
      {view.nudge}
      {level === 2 && ` ${view.explanation}`}
    </Tailless>
    <Choices>
      {level === 1 && (
        <Choice main label="Explain" keys="H" onClick={onExplain} />
      )}
      {level === 2 && view.action && (
        <Choice main label="Do it" keys="H" onClick={onDo} />
      )}
      <Choice label="Close" keys="Esc" onClick={onClose} />
    </Choices>
  </section>
);
