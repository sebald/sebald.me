import { type ComponentProps, useState } from 'react';

import { Actions, Title } from '../../parts/parts';
import { Picker, PickerItem, PickerSetting } from '../../picker/picker';
import { Legend, Window } from '../../window/window';
import { Dialog } from '../dialog';

const noop = () => {};

/**
 * Over a menu: the dialog has the keys while it is open, the menu under
 * it hears none. Escape or a tap outside closes it; Options opens it again
 */
export function Options(props: Partial<ComponentProps<typeof Dialog>>) {
  const [open, setOpen] = useState(props.defaultOpen ?? false);
  const [music, setMusic] = useState(true);
  return (
    <>
      <Window>
        <Title>Menu</Title>
        <Actions>
          <Picker>
            <PickerItem id="start" variant="accent" onSelect={noop}>
              Start
            </PickerItem>
            <PickerItem id="options" onSelect={() => setOpen(true)}>
              Options
            </PickerItem>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'confirm'],
          ]}
          touch="Tap a line"
        />
      </Window>
      <Dialog {...props} open={open} onOpenChange={setOpen}>
        <Title>Options</Title>
        <Actions>
          <Picker>
            <PickerSetting
              id="music"
              value={music ? 'On' : 'Off'}
              values={['Off', 'On']}
              onStep={() => setMusic(!music)}
            >
              Music
            </PickerSetting>
            <PickerItem
              id="back"
              variant="back"
              onSelect={() => setOpen(false)}
            >
              Close
            </PickerItem>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'confirm'],
            ['Esc', 'back'],
          ]}
          touch="Tap a line"
        />
      </Dialog>
    </>
  );
}
