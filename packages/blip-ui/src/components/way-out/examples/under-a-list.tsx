import { Controls } from '../../controls/controls';
import { Actions, Title } from '../../parts/parts';
import { Picker, PickerItem } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { ScreenTitle } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { WayOut } from '../way-out';

const noop = () => {};

/**
 * A menu screen with its way out under the window, named for the screen it
 * leads to; upright the bar of controls shows it. Not in the list, and not
 * in the legend, as it says its key itself. Put it on a `Stage`
 */
export function UnderAList({ onLeave = noop }: { onLeave?: () => void }) {
  return (
    <>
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
              <PickerItem
                id="third"
                disabled
                note="Not written yet."
                onSelect={noop}
              >
                The day after
              </PickerItem>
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
        <WayOut onSelect={onLeave}>Main menu</WayOut>
      </Screen>
      <Controls />
    </>
  );
}
