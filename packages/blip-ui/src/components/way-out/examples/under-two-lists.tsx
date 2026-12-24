import { Controls } from '../../controls/controls';
import { Actions, Title } from '../../parts/parts';
import { Picker, PickerItem, PickerItemValue } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { ScreenTitle } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { WayOut } from '../way-out';

const noop = () => {};

/**
 * Two lists side by side: the way out belongs to the first, which it stands
 * under, and only that one's arrows reach it. Put it on a `Stage`
 */
export function UnderTwoLists({ onLeave = noop }: { onLeave?: () => void }) {
  return (
    <>
      <Screen variant="split">
        <ScreenTitle blurb="Who is in, and what for.">Camp</ScreenTitle>
        <Window>
          <Title>Party</Title>
          <Actions>
            <Picker>
              <PickerItem id="mira" onSelect={noop}>
                Mira
                <PickerItemValue>Lv 4</PickerItemValue>
              </PickerItem>
              <PickerItem id="ben" onSelect={noop}>
                Ben
                <PickerItemValue>Lv 3</PickerItemValue>
              </PickerItem>
              <PickerItem id="ada" onSelect={noop}>
                Ada
                <PickerItemValue>Lv 5</PickerItemValue>
              </PickerItem>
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
              <PickerItem id="build" onSelect={noop}>
                Fix the build
              </PickerItem>
              <PickerItem id="demo" onSelect={noop}>
                Demo day
              </PickerItem>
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
        <WayOut onSelect={onLeave}>Village</WayOut>
      </Screen>
      <Controls />
    </>
  );
}
