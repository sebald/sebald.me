'use client';

import {
  PickerSetting,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
} from '@sebald/blip-ui';

/** Fullscreen, off or on; nothing where the browser has none (an iPhone) */
export const FullscreenSetting = () => {
  const full = useFullscreen();
  if (!canFullscreen()) return null;
  return (
    <PickerSetting
      id="fullscreen"
      value={full ? 'On' : 'Off'}
      values={['Off', 'On']}
      onSelect={toggleFullscreen}
      onStep={toggleFullscreen}
    >
      Fullscreen
    </PickerSetting>
  );
};
