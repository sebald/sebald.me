'use client';

import { Confirm } from '@sebald/blip-ui';

import { FIRST } from '../lib/progress';
import { HUGS_ROWS } from './dialog-size';
import { incidentById } from './incidents';
import { Options } from './options';
import { Rules } from './rules';

/** What More leads to: a window over the board, while the clock stands still */
export type Asked = 'rules' | 'options' | 'restart' | 'skip';

interface MoreWindowProps {
  asked: Asked;
  onClose: () => void;
  onRestart: () => void;
  /** Day One only: skip it and go on to the first real incident */
  onSkip?: () => void;
}

export const MoreWindow = ({
  asked,
  onClose,
  onRestart,
  onSkip,
}: MoreWindowProps) => {
  switch (asked) {
    case 'rules':
      return <Rules onClose={onClose} />;
    case 'options':
      return <Options onClose={onClose} />;
    case 'restart':
      return (
        <Confirm
          className={HUGS_ROWS}
          title="Restart the incident?"
          confirm="Restart"
          cancel="Keep playing"
          onCancel={onClose}
          onConfirm={() => {
            onClose();
            onRestart();
          }}
        >
          The board is cleared. The time and the hints used so far stay counted.
        </Confirm>
      );
    case 'skip':
      return (
        <Confirm
          className={HUGS_ROWS}
          title="Skip Day One?"
          confirm="Skip it"
          cancel="Keep going"
          onCancel={onClose}
          onConfirm={() => {
            onClose();
            onSkip?.();
          }}
        >
          {incidentById(FIRST)?.title ?? 'The first incident'} opens now. Day
          One stays in the list to play any time.
        </Confirm>
      );
    default: {
      const unhandled: never = asked;
      return unhandled;
    }
  }
};
