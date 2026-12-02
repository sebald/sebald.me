import { useState } from 'react';

import { Pixels, usePixels } from '../../../providers/pixels';
import { Controls } from '../../controls/controls';
import { IconToggle } from '../icon-button';

/** A toggle whose state lives with the caller, like the sound button, in the corner of the stage where Controls puts it */
export function SoundToggle() {
  const { scale } = usePixels();
  const [on, setOn] = useState(true);
  return (
    <Pixels
      scale={scale}
      tall={false}
      className="relative h-[calc(var(--px)*20)] w-[calc(var(--px)*60)] max-w-full"
    >
      <Controls show="always">
        <IconToggle
          pressed={on}
          onPressedChange={setOn}
          icon="soundOff"
          pressedIcon="soundOn"
          aria-label="Sound (M)"
        />
      </Controls>
    </Pixels>
  );
}
