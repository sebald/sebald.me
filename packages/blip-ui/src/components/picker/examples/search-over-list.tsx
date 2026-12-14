import { Actions, Title } from '../../parts/parts';
import { Screen } from '../../screen/screen';
import { Legend, Window } from '../../window/window';
import { Picker, PickerGroup, PickerItem, PickerItemField } from '../picker';

const noop = () => {};

const FOES = [
  { id: 'bog-rat', name: 'Bog Rat', note: 'Most HP 20. Found at Mossy Ford.' },
  {
    id: 'marsh-wisp',
    name: 'Marsh Wisp',
    note: 'Most HP 14. Found at the Fen.',
  },
  {
    id: 'reed-snake',
    name: 'Reed Snake',
    note: 'Most HP 26. Found at Reedbank.',
  },
];

/**
 * A plain list with a Search pinned over it, no columns: the cursor
 * starts on the first foe, not on the Search, and its note says what the
 * foe is. Picking Search would open a window to type a name in. A screen
 * of its own: put it on a `Stage`
 */
export function SearchOverList() {
  return (
    <Screen>
      <Window>
        <Title>Foes</Title>
        <Actions>
          <Picker>
            <PickerGroup pinned="top">
              <PickerItem
                id="search"
                note="Find a foe by its name."
                onSelect={noop}
              >
                Search
                <PickerItemField placeholder="Any name" />
              </PickerItem>
            </PickerGroup>
            {FOES.map(foe => (
              <PickerItem
                key={foe.id}
                id={foe.id}
                note={foe.note}
                onSelect={noop}
              >
                {foe.name}
              </PickerItem>
            ))}
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'search'],
          ]}
          touch="Tap a foe"
        />
      </Window>
    </Screen>
  );
}
