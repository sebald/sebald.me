import { Actions, Title } from '../../parts/parts';
import { Screen } from '../../screen/screen';
import { Tag } from '../../tag/tag';
import { Legend, Window } from '../../window/window';
import { Picker, PickerGroup, PickerItem, PickerItemValue } from '../picker';

const noop = () => {};

/**
 * A shop whose wares have two values, the price and how many the player
 * owns: the Picker's `columns` name them over the list, each row's values
 * line up under their names, and a screen reader hears `Tonic Price 25g
 * Owned 3`. A ware out of reach reads as any, its price red; picked, it
 * bumps and its note says what it is short.
 * A screen of its own: put it on a `Stage`
 */
export function ShopColumns() {
  return (
    // Upright the note goes under the window: room for it below
    <Screen>
      <Window>
        <Title>Wares · 30g</Title>
        <Actions>
          <Picker columns={['Item', 'Price', 'Owned']}>
            <PickerItem
              id="tonic"
              note="Heals a little. Tastes of pine."
              onSelect={noop}
            >
              Tonic
              <PickerItemValue>25g</PickerItemValue>
              <PickerItemValue>3</PickerItemValue>
            </PickerItem>
            <PickerItem
              id="lantern"
              note="Lights the way after dark."
              onSelect={noop}
            >
              Lantern
              <Tag>New</Tag>
              <PickerItemValue>12g</PickerItemValue>
              <PickerItemValue>0</PickerItemValue>
            </PickerItem>
            <PickerItem
              id="charm"
              note="Wards off one bad turn."
              onSelect={noop}
            >
              Lucky charm
              <PickerItemValue>8g</PickerItemValue>
              <PickerItemValue>12</PickerItemValue>
            </PickerItem>
            <PickerItem
              id="rope"
              refusal="Not enough gold: 15g short."
              note="Strong enough for a ferry. 15g short: sell something first."
              onSelect={noop}
            >
              Rope
              <PickerItemValue variant="short">45g</PickerItemValue>
              <PickerItemValue>1</PickerItemValue>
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
