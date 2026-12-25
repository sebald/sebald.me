import { Actions, Title } from '../../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../../picker/picker';
import { ScreenTitle } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { Screen } from '../screen';

const noop = () => {};

/**
 * A menu screen in the frame: the title first, a window with the choices
 * under it, the legend last. No position, inset or bar of its own: put it
 * on a `Stage`
 */
export function Menu() {
  return (
    <Screen>
      <ScreenTitle>Journal</ScreenTitle>
      <Window>
        <Title>Entries</Title>
        <Actions>
          <Picker>
            <PickerItem id="first" variant="accent" onSelect={noop}>
              The first day
            </PickerItem>
            <PickerItem id="second" onSelect={noop}>
              The standup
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
            ['Enter', 'read'],
          ]}
          touch="Tap a line"
        />
      </Window>
    </Screen>
  );
}
