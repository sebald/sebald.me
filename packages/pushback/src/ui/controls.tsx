'use client';

import {
  Controls as BlipControls,
  IconButton,
  IconToggle,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
  useInputKind,
  useKeys,
  usePixels,
} from '@sebald/blip-ui';
import { useCallback, useMemo } from 'react';

import { canPlay, effect, toggleSound } from './audio/engine';
import { px } from './stage';
import { useSoundSettings } from './use-sound';

export interface Escape {
  kind: 'back' | 'pause';
  onPress: () => void;
}

export const useBack = (onBack: () => void) => {
  useKeys(useMemo(() => ({ Escape: onBack }), [onBack]));
  return useCallback(() => {
    effect('cancel');
    onBack();
  }, [onBack]);
};

const ESCAPE_LABELS = { back: 'Back', pause: 'Pause' } as const;

interface ControlsProps {
  escape?: Escape;
  centreAt?: number;
  speaker?: 'touch' | 'always' | 'none';
}

export const Controls = ({
  escape,
  centreAt,
  speaker = 'touch',
}: ControlsProps) => {
  const { tall } = usePixels();
  const touch = useInputKind() === 'touch';
  const sound = useSoundSettings();
  const full = useFullscreen();
  const centred = !tall && centreAt !== undefined;
  return (
    <BlipControls
      show={speaker === 'always' ? 'always' : 'touch'}
      className={centred ? 'justify-center before:hidden' : undefined}
      style={centred ? { top: px(centreAt) } : undefined}
    >
      {escape && (tall || touch) && (
        <IconButton
          slot="leave"
          icon={escape.kind}
          label={ESCAPE_LABELS[escape.kind]}
          aria-label={`${ESCAPE_LABELS[escape.kind]} (Esc)`}
          onClick={escape.onPress}
        />
      )}
      {tall && canFullscreen() && (
        <IconToggle
          icon="fullscreen"
          pressedIcon="exitFullscreen"
          aria-label="Fullscreen"
          pressed={full}
          onPressedChange={toggleFullscreen}
        />
      )}
      {canPlay() && (tall || speaker !== 'none') && (
        <IconToggle
          icon="soundOff"
          pressedIcon="soundOn"
          label="Sound off"
          pressedLabel="Sound on"
          aria-label="Sound (M)"
          pressed={sound.music || sound.effects}
          onPressedChange={toggleSound}
        />
      )}
    </BlipControls>
  );
};
