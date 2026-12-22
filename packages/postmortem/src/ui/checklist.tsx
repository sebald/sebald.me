'use client';

import { SpeechBubble, useFeedback } from '@sebald/blip-ui';
import { useEffect } from 'react';

import { CHECKLIST } from '../lib/checklist';
import { GhostFace } from './cast';
import { GHOST_VOICE } from './sounds';
import { cn } from './styles.utils';

interface ChecklistBubbleProps {
  /** Items done so far: the next one is at hand */
  done: number;
  /** Said instead of the item, until the next move: why a postmortem came back */
  aside?: string | null;
  /** The ghost floats over the board: no portrait of it here too */
  floating?: boolean;
  className?: string;
}

/**
 * Day One's onboarding buddy: the ghost with the checklist item at hand,
 * its number of twelve, and how to do it by keys or by touch
 */
export const ChecklistBubble = ({
  done,
  aside,
  floating = false,
  className,
}: ChecklistBubbleProps) => {
  const item = CHECKLIST[done];
  const line = aside ?? item?.say;
  const play = useFeedback();
  useEffect(() => {
    if (line) play('type', line, GHOST_VOICE);
  }, [line, play]);
  if (!item) return null;
  return (
    <section
      aria-label="Onboarding checklist"
      className={cn('flex flex-col gap-related', className)}
    >
      <h3 className="m-0 overflow-hidden text-[1em] font-normal text-(--bui-muted)">
        {/* A title on a line of its own has its dot clipped off at the left */}
        <span className="-ml-[3ch] flex flex-wrap">
          <span className="pl-[3ch]">
            {`Onboarding ${done + 1}/${CHECKLIST.length}`}
          </span>
          <span>
            <span className="whitespace-pre"> · </span>
            <span className="text-(--bui-text-bright)">{item.title}</span>
          </span>
        </span>
      </h3>
      <SpeechBubble className="w-full">
        {!floating && <GhostFace size="medium" />}
        {line}
        {!aside && item.how && (
          <>
            <span className="touch:hidden"> {item.how.keys}</span>
            <span className="hidden touch:inline"> {item.how.touch}</span>
          </>
        )}
      </SpeechBubble>
    </section>
  );
};
