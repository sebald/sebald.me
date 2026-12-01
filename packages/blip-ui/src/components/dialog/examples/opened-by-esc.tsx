import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Actions, Title } from '../../parts/parts';
import { Picker, PickerItem } from '../../picker/picker';
import { Legend } from '../../window/window';
import { Dialog } from '../dialog';

/**
 * A dialog the game opens with Esc, as a pause is: the Esc that opened it
 * does not close it, the next one does
 */
export function OpenedByEsc() {
  const [open, setOpen] = useState(false);
  useKeys({ Escape: () => setOpen(true) }, !open, true);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Title>Paused</Title>
      <Actions>
        <Picker>
          <PickerItem id="resume" onSelect={() => setOpen(false)}>
            Resume
          </PickerItem>
        </Picker>
      </Actions>
      <Legend keys={[['Esc', 'resume']]} touch="Tap a line" />
    </Dialog>
  );
}
