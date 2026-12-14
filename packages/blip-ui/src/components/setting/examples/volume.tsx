import { useState } from 'react';

import { Actions, Title } from '../../parts/parts';
import { Picker, PickerSetting } from '../../picker/picker';
import { Legend, Window } from '../../window/window';

/**
 * A range in a menu: a volume from 0 to 10 stops at its ends, and the arrow
 * it cannot follow is dim (`first`, `last`). A `Stepper range` does the same
 * in a form
 */
export function Volume() {
  const [volume, setVolume] = useState(0);
  return (
    <Window>
      <Title>Sound</Title>
      <Actions>
        <Picker>
          <PickerSetting
            id="volume"
            value={String(volume)}
            // The value's box fits the longest of `values`, so the arrows stay put
            values={['10']}
            first={volume === 0}
            last={volume === 10}
            onStep={step => setVolume(v => Math.min(10, Math.max(0, v + step)))}
          >
            Volume
          </PickerSetting>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['←→', 'change'],
        ]}
        touch="Tap a line"
      />
    </Window>
  );
}
