import { Actions, Title } from '../../parts/parts';
import { Screen } from '../../screen/screen';
import { Legend, Window } from '../../window/window';
import { Picker, PickerGroup, PickerItem, PickerSetting } from '../picker';

const noop = () => {};

/**
 * The usual place of a picker: a title, the list and the keys in a
 * window. The cursor's item has a note, in a window of its own beside it.
 * A screen of its own: put it on a `Stage`
 */
export function InAWindow() {
  return (
    <Screen>
      <Window>
        <Title>Options</Title>
        <Actions>
          <Picker>
            <PickerSetting
              id="mode"
              value="Easy"
              values={['Easy', 'Normal', 'Hard']}
              note="A ghost helps you and nothing rushes you."
              onStep={noop}
            >
              Mode
            </PickerSetting>
            <PickerItem
              id="music"
              note="M mutes everything, anywhere."
              onSelect={noop}
            >
              Music
            </PickerItem>
            <PickerGroup>
              <PickerItem
                id="erase"
                disabled
                note="Nothing saved yet."
                onSelect={noop}
              >
                Erase save
              </PickerItem>
            </PickerGroup>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={noop}>
                Back to main menu
              </PickerItem>
            </PickerGroup>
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
    </Screen>
  );
}
