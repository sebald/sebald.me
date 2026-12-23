import { useNotificationShown, useNotify } from '@sebald/blip-ui';
import { useCallback, useState } from 'react';

import type { Position } from '../lib/board';

interface Refusal {
  text: string;
  /** What the label points at; without it the text comes out of the stage's edge */
  at: Element | null;
  /** The cell that keeps its "no" sign as long as the label is there */
  cell: Position | null;
  /** Finds what the label must not cover, the most important first: the refusal draws a person anew, to shake them */
  avoid: () => readonly (Element | null)[];
}

/**
 * Says why a press was refused, and whether that is still on the screen,
 * until the next key or tap. Only ever from a press, never while someone
 * aims: the user found it annoying otherwise
 */
export const useRefused = () => {
  const notify = useNotify();
  // The board notifies of nothing else, so whatever shows is a refusal
  const showing = useNotificationShown();
  const [cell, setCell] = useState<Position | null>(null);
  const refuse = useCallback(
    ({ text, at, cell: on, avoid }: Refusal) => {
      setCell(on);
      notify(text, { variant: 'refusal', at, avoid });
    },
    [notify],
  );
  return { refuse, showing, cell: showing ? cell : null };
};
