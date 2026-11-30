import { useState } from 'react';

import { Button } from '../../../components/button/button';
import { Form } from '../../../components/form/form';
import { Actions, Content, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemDetail,
  PickerItemValue,
  PickerWindow,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { TextField } from '../../../components/text-field/text-field';
import { ScreenTitle } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

interface Slot {
  id: string;
  name: string;
  time: string;
  saved: string;
}

const SLOTS: Slot[] = [
  { id: 'slot-1', name: 'Hollow Gate', time: '3:25', saved: 'Level 4 · today' },
  {
    id: 'slot-2',
    name: 'The mill',
    time: '2:01',
    saved: 'Level 3 · yesterday',
  },
];

const noop = () => {};

export interface NameASaveProps {
  /** A save whose window is open at first, by id: the story of the second step */
  editing?: string;
  /** Where the menu's Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * Pick, then edit: a menu window of saves, and a window about the one
 * picked, hung from its row over the menu. The menu stays in sight, its cursor
 * held on the save, hollow; the stacked window has the keys. Save, Back
 * or Esc closes it, and the menu has the keys again on that save. Back in
 * the menu, and Esc there, leave the screen. Put it on a `Stage`
 */
export function NameASave({
  editing: initial,
  onLeave = noop,
}: NameASaveProps) {
  const [slots, setSlots] = useState(SLOTS);
  // The save being named; its window is open while it is set
  const [editing, setEditing] = useState(initial);
  const slot = slots.find(each => each.id === editing);
  const close = () => setEditing(undefined);
  // The menu's Back and Esc leave the screen. While the stacked window is
  // open it has Esc, not the screen
  const leave = onLeave;
  useKeys({ Escape: leave });

  return (
    <Screen>
      <ScreenTitle blurb="Pick a save to name it.">Saves</ScreenTitle>
      <Window>
        <Title>Slots</Title>
        <Actions>
          <Picker initial={initial}>
            {slots.map(each => (
              <PickerItem
                key={each.id}
                id={each.id}
                onSelect={() => setEditing(each.id)}
              >
                {each.name}
                <PickerItemValue>{each.time}</PickerItemValue>
                <PickerItemDetail>{each.saved}</PickerItemDetail>
              </PickerItem>
            ))}
            <PickerItem
              id="slot-3"
              disabled
              note="Nothing saved here to name."
              onSelect={noop}
            >
              Empty
            </PickerItem>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={leave}>
                Back
              </PickerItem>
            </PickerGroup>
            {slot && (
              // Keyed by the save: another save picked is another window
              <PickerWindow key={slot.id} item={slot.id} onClose={close}>
                <Title>{slot.name}</Title>
                <Content>
                  <Form
                    onSubmit={data => {
                      // A name left blank keeps the old one: a save always has one
                      const name = String(data.get('name')).trim() || slot.name;
                      setSlots(all =>
                        all.map(each =>
                          each.id === slot.id ? { ...each, name } : each,
                        ),
                      );
                      close();
                    }}
                  >
                    <TextField
                      name="name"
                      maxLength={12}
                      defaultValue={slot.name}
                      autoComplete="off"
                    >
                      Name
                    </TextField>
                    <Actions>
                      <Button type="submit">Save</Button>
                      <Button variant="secondary" onClick={close}>
                        Back
                      </Button>
                    </Actions>
                  </Form>
                </Content>
                <Legend
                  keys={[
                    ['↑↓', 'row'],
                    ['Enter', 'save'],
                    ['Esc', 'back'],
                  ]}
                  touch="Tap the name"
                />
              </PickerWindow>
            )}
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'name it'],
            ['Esc', 'back'],
          ]}
          touch="Tap a save"
        />
      </Window>
    </Screen>
  );
}
