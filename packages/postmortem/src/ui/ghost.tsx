'use client';

import { SpeechBubble } from '@sebald/blip-ui';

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

const line = cn(
  'cursor-pointer text-(--bui-text) outline-none',
  'hover:text-(--bui-text-bright) focus-visible:bui-focus-line focus-visible:text-(--bui-text-bright)',
);

interface GhostSaysProps {
  text: string;
  /** `byKeys`: the button had the focus, which goes with it */
  choices?: readonly {
    label: string;
    keys: string;
    onClick: (byKeys: boolean) => void;
  }[];
}

/** What the ghost says about a board on which everyone has a place */
export const GhostSays = ({ text, choices }: GhostSaysProps) => (
  <section
    aria-label="Ghost"
    className="flex w-full flex-col items-start gap-related"
  >
    <SpeechBubble className="w-full">
      <GhostFace size="medium" />
      {text}
    </SpeechBubble>
    {choices && (
      <div className="flex gap-[2ch]">
        {choices.map(({ label, keys, onClick }) => (
          <button
            key={label}
            type="button"
            className={line}
            // A press by a key or a screen reader has no click count
            onClick={event => onClick(event.detail === 0)}
          >
            {label}
            <span className="touch:hidden"> ({keys})</span>
          </button>
        ))}
      </div>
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
    <SpeechBubble className="w-full">
      <GhostFace size="medium" />
      {view.nudge}
      {level === 2 && ` ${view.explanation}`}
    </SpeechBubble>
    <div className="flex gap-[2ch]">
      {level === 1 && (
        <button type="button" className={line} onClick={onExplain}>
          Explain
          <span className="touch:hidden"> (H)</span>
        </button>
      )}
      {level === 2 && view.action && (
        <button type="button" className={line} onClick={onDo}>
          Do it
          <span className="touch:hidden"> (H)</span>
        </button>
      )}
      <button type="button" className={line} onClick={onClose}>
        Close
        <span className="touch:hidden"> (Esc)</span>
      </button>
    </div>
  </section>
);
