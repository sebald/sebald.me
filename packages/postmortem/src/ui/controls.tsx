'use client';

import {
  Controls as BlipControls,
  ControlsButton,
  IconToggle,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
  usePixels,
  useSound,
} from '@sebald/blip-ui';

interface ControlsProps {
  /** Where Esc leads from this screen. The wide stage has it as the last line of the menu */
  back?: { to: 'incidents' | 'main menu'; onPress: () => void };
  /** Over a picture: the tall stage's bar without its ground and line */
  bare?: boolean;
}

/**
 * The stage's own buttons: on the tall stage the way back and fullscreen,
 * and the sound, at most three to a slot (Blip UI's
 * C-CONTROLS-3)
 */
export const Controls = ({ back, bare = false }: ControlsProps) => {
  const { tall } = usePixels();
  const full = useFullscreen();
  const { settings, toggle } = useSound();
  return (
    <BlipControls
      show="always"
      className={
        bare // The muted label is too weak on a picture (contracts, Title background)
          ? 'tall:border-0 tall:bg-transparent tall:[--bui-muted:var(--bui-text)]'
          : undefined
      }
    >
      {back && (
        <ControlsButton onClick={back.onPress}>
          Back to {back.to}
        </ControlsButton>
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
        label="Sound"
        aria-label="Sound (M)"
        pressed={settings.sound || settings.music}
        onPressedChange={toggle}
      />
    </BlipControls>
  );
};
