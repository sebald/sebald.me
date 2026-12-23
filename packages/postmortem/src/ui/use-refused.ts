import { useAnyKey, useNotify } from '@sebald/blip-ui';
import { useCallback, useRef, useState } from 'react';

import type { Position } from '../lib/board';

export interface Refused {
  text: string;
  /** What the label points at; without it the text comes out of the stage's edge */
  at: Element | null;
  /** The cell that keeps its "no" sign as long as the label is there */
  cell: Position | null;
  /** Finds who the label must not cover: the refusal draws them anew, to shake them */
  avoid?: () => Element | null;
}

/**
 * Says why a press was refused, and whether that is still on the screen:
 * the kit's label stays until the next key or tap, and does not tell anyone.
 * Only ever from a press, never while someone aims: the player asked for that
 */
export const useRefused = () => {
  const notify = useNotify();
  const [refused, setRefused] = useState<Refused | null>(null);
  // The press that refuses again also takes the last message away, after this
  const fresh = useRef(false);
  const refuse = useCallback(
    (refusal: Refused) => {
      const { text, at, avoid } = refusal;
      fresh.current = true;
      setTimeout(() => (fresh.current = false));
      setRefused(refusal);
      notify(text, { variant: 'refusal', at, avoid });
    },
    [notify],
  );
  useAnyKey(() => {
    if (!fresh.current) setRefused(null);
  }, refused !== null);
  return { refuse, refused };
};
