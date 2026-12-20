'use client';

import {
  Controls as BlipControls,
  IconButton,
  IconToggle,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
  usePixels,
} from '@sebald/blip-ui';

import { setSoundSettings, useSoundSettings } from './sound';

const ESCAPE_LABELS = { back: 'Back', pause: 'Pause' } as const;

export interface Escape {
  kind: keyof typeof ESCAPE_LABELS;
  onPress: () => void;
}

interface ControlsProps {
  /** What Esc does on this screen, as a button for a finger */
  escape?: Escape;
}

/**
 * The stage's own buttons: Back or Pause, fullscreen on the tall stage,
 * and the sound, at most three to a slot (spec, Board layout)
 */
export const Controls = ({ escape }: ControlsProps) => {
  const { tall } = usePixels();
  const full = useFullscreen();
  const sound = useSoundSettings();
  return (
    <BlipControls show="always">
      {escape && (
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
      <IconToggle
        icon="soundOff"
        pressedIcon="soundOn"
        label="Sound off"
        pressedLabel="Sound on"
        aria-label="Sound (M)"
        pressed={sound.sound || sound.music}
        onPressedChange={on => setSoundSettings({ sound: on, music: on })}
      />
    </BlipControls>
  );
};
