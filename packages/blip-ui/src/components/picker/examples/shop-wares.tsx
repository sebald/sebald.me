import { Actions, Title } from '../../parts/parts';
import { Screen } from '../../screen/screen';
import { Tag } from '../../tag/tag';
import { Legend, Window } from '../../window/window';
import { Picker, PickerGroup, PickerItem, PickerItemValue } from '../picker';

const noop = () => {};

/**
 * A shop's wares: each its name and its price at the row's end. One the
 * player can't afford reads as any, its price red; its note says how much
 * is missing, and picking it bumps and says so. A screen of its own: put it on a
 * `Stage`
 */
export function ShopWares() {
  return (
    // Upright the note goes under the window: room for it below
    <Screen>
      <Window>
        <Title>Wares · 30g</Title>
        <Actions>
          <Picker>
            <PickerItem
              id="tonic"
              note="Heals a little. Tastes of pine."
              onSelect={noop}
            >
              Tonic
              <PickerItemValue>25g</PickerItemValue>
            </PickerItem>
            <PickerItem
              id="lantern"
              note="Lights the way after dark."
              onSelect={noop}
            >
              Lantern
              <Tag>New</Tag>
              <PickerItemValue>12g</PickerItemValue>
            </PickerItem>
            <PickerItem
              id="rope"
              refusal="Not enough gold: 15g short."
              note="Strong enough for a ferry. 15g short: sell something first."
              onSelect={noop}
            >
              Rope
              <PickerItemValue variant="short">45g</PickerItemValue>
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
            ['Enter', 'buy'],
          ]}
          touch="Tap a ware"
        />
      </Window>
    </Screen>
  );
}
