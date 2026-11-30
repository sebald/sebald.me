// A name left blank keeps the old one: a save always has one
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
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { Stepper } from '../../../components/stepper/stepper';
import { TextField } from '../../../components/text-field/text-field';
import { ScreenTitle } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';
import { useAnnounce } from '../../../providers/announcer';

interface Slot {
  id: string;
  name: string;
  time: string;
  saved: string;
  locked: boolean;
}

const SLOTS: Slot[] = [
  {
    id: 'slot-1',
    name: 'Hollow Gate',
    time: '3:25',
    saved: 'Level 4 · today',
    locked: false,
  },
  {
    id: 'slot-2',
    name: 'The mill',
    time: '2:01',
    saved: 'Level 3 · yesterday',
    locked: true,
  },
];

const noop = () => {};

/**
 * Pick, then edit: a menu window of saves, then a form window about the
 * one picked, one step after the other on the same screen. Enter on a
 * save opens its form; Save or Back (Esc too) closes it, and the cursor
 * is back on that save. Back in the menu, and Esc there, leave the
 * screen. Put it on a `Stage`
 */
export function NameASave() {
  const [slots, setSlots] = useState(SLOTS);
  // The save being edited, and the one the menu's cursor starts on
  const [editing, setEditing] = useState<Slot | null>(null);
  const [last, setLast] = useState<string>();
  const announce = useAnnounce();
  // A real screen goes back here: the menu's Back and Esc do the same
  const leave = noop;
  const close = () => {
    setLast(editing?.id);
    setEditing(null);
  };
  useKeys({ Escape: editing ? close : leave });

  if (editing)
    return (
      <Screen>
        <ScreenTitle blurb="A name to find it by.">Saves</ScreenTitle>
        <Window>
          <Title>{editing.name}</Title>
          <Content>
            <Form
              onSubmit={data => {
                const name = String(data.get('name')).trim() || editing.name;
                const locked = data.get('locked') === 'On';
                setSlots(all =>
                  all.map(slot =>
                    slot.id === editing.id ? { ...slot, name, locked } : slot,
                  ),
                );
                // The menu comes back without a word: say what changed
                announce(`Saved as ${name}.`);
                close();
              }}
            >
              <TextField
                name="name"
                maxLength={12}
                defaultValue={editing.name}
                autoComplete="off"
              >
                Name
              </TextField>
              <Stepper
                name="locked"
                values={['Off', 'On']}
                defaultValue={editing.locked ? 'On' : 'Off'}
                description="A locked save isn't saved over."
              >
                Locked
              </Stepper>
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
              ['←→', 'change'],
              ['Enter', 'save'],
              ['Esc', 'back'],
            ]}
            touch="Tap a row"
          />
        </Window>
      </Screen>
    );

  return (
    <Screen>
      <ScreenTitle blurb="Pick a save to name it.">Saves</ScreenTitle>
      <Window>
        <Title>Slots</Title>
        <Actions>
          <Picker initial={last}>
            {slots.map(slot => (
              <PickerItem
                key={slot.id}
                id={slot.id}
                onSelect={() => setEditing(slot)}
              >
                {slot.name}
                <PickerItemValue>{slot.time}</PickerItemValue>
                <PickerItemDetail>
                  {slot.locked ? `${slot.saved} · locked` : slot.saved}
                </PickerItemDetail>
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
