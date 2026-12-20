'use client';

import { SpeechBubble } from '@sebald/blip-ui';

import { CHECKLIST } from '../lib/checklist';
import { GhostFace } from './cast';
import { cn } from './styles.utils';

interface ChecklistBubbleProps {
  /** Items done so far: the next one is at hand */
  done: number;
  /** Said instead of the item, until the next move: why a postmortem came back */
  aside?: string | null;
  className?: string;
}

/**
 * Day One's onboarding buddy: the ghost with the checklist item at hand,
 * its number of twelve, and how to do it by keys or by touch
 */
export const ChecklistBubble = ({
  done,
  aside,
  className,
}: ChecklistBubbleProps) => {
  const item = CHECKLIST[done];
  if (!item) return null;
  return (
    <section
      aria-label="Onboarding checklist"
      className={cn('flex flex-col gap-related', className)}
    >
      <h3 className="m-0 text-[1em] font-normal text-(--bui-muted)">
        {`Onboarding ${done + 1}/${CHECKLIST.length} · `}
        <span className="text-(--bui-text-bright)">{item.title}</span>
      </h3>
      <SpeechBubble className="w-full">
        <GhostFace size="small" />
        {aside ?? item.say}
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
