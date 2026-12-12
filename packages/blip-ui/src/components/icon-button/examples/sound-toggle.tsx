import { useState } from 'react';

import { Controls } from '../../controls/controls';
import { IconToggle } from '../icon-button';

/** A toggle whose state lives with the caller, like the sound button, in the corner of the stage where Controls puts it (put it on a `Stage`) */
export function SoundToggle() {
  const [on, setOn] = useState(true);
  return (
    <Controls show="always">
      <IconToggle
        pressed={on}
        onPressedChange={setOn}
        icon="soundOff"
        pressedIcon="soundOn"
        aria-label="Sound (M)"
      />
    </Controls>
  );
}
