import { Actions, Title } from '../../parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemValue,
} from '../../picker/picker';
import { ScreenTitle } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { Screen } from '../screen';

const noop = () => {};

/**
 * Two windows on one screen, `variant="split"`: the party and its quests,
 * two lists of different things, side by side on the wide stage, one above
 * the other upright. Each is a menu of its own, with its title, its legend,
 * its Back and its keys: the one last pointed at or tapped has them
 */
export function TwoLists() {
  return (
    <Screen variant="split">
      <ScreenTitle blurb="Who is in, and what for.">Camp</ScreenTitle>
      <Window>
        <Title>Party</Title>
        <Actions>
          <Picker>
            <PickerItem id="coffee" onSelect={noop}>
              Mira
              <PickerItemValue>Lv 4</PickerItemValue>
            </PickerItem>
            <PickerItem id="desk" onSelect={noop}>
              Ben
              <PickerItemValue>Lv 3</PickerItemValue>
            </PickerItem>
            <PickerItem id="plant" onSelect={noop}>
              Ada
              <PickerItemValue>Lv 5</PickerItemValue>
            </PickerItem>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={noop}>
                Back
              </PickerItem>
            </PickerGroup>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'open'],
          ]}
          touch="Tap to open"
        />
      </Window>
      <Window>
        <Title>Quests</Title>
        <Actions>
          <Picker>
            <PickerItem id="mug" onSelect={noop}>
              Fix the build
              <PickerItemValue>Open</PickerItemValue>
            </PickerItem>
            <PickerItem id="stapler" onSelect={noop}>
              Demo day
              <PickerItemValue>Open</PickerItemValue>
            </PickerItem>
            <PickerGroup>
              <PickerItem id="sell-back" variant="back" onSelect={noop}>
                Back
              </PickerItem>
            </PickerGroup>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'open'],
          ]}
          touch="Tap to open"
        />
      </Window>
    </Screen>
  );
}
