import { Actions, Title } from '../../parts/parts';
import { Screen } from '../../screen/screen';
import { Legend, Window } from '../../window/window';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemValue,
  PickerSetting,
} from '../picker';

const noop = () => {};

/**
 * Settings among other rows: the settings share a label column as wide as
 * the longest name (`Language`), each value right after it, on a phone's
 * stage too; an item that opens something, with a value of its own, and
 * the way back keep the whole row. A screen of its own: put it on a `Stage`
 */
export function SettingsMenu() {
  return (
    <Screen>
      <Window>
        <Title>Options</Title>
        <Actions>
          <Picker>
            <PickerSetting
              id="music"
              value="7"
              values={['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']}
              onStep={noop}
            >
              Music
            </PickerSetting>
            <PickerSetting
              id="language"
              value="English"
              values={['English', 'Deutsch']}
              onStep={noop}
            >
              Language
            </PickerSetting>
            <PickerItem id="controls" onSelect={noop}>
              Controls
              <PickerItemValue>Keyboard</PickerItemValue>
            </PickerItem>
            <PickerItem id="credits" onSelect={noop}>
              Credits and a thank you to everyone who played
            </PickerItem>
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
            ['←→', 'change'],
          ]}
          touch="Tap a line"
        />
      </Window>
    </Screen>
  );
}
