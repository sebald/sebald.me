import { Actions, Title } from '../../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../../picker/picker';
import { Legend, Window } from '../../window/window';
import { Empty } from '../empty';

const noop = () => {};

/**
 * A quest log with nothing in it yet: where the list would be, a line says
 * why it is empty and what fills it, and a Picker keeps the cursor on a
 * row, the way on and the way back
 */
export function NoQuests() {
  return (
    <Window>
      <Title>Quests</Title>
      <Actions>
        <Empty why="No quests yet. Talk to people in town.">
          <Picker>
            <PickerItem id="ask" onSelect={noop}>
              Ask around
            </PickerItem>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={noop}>
                Close
              </PickerItem>
            </PickerGroup>
          </Picker>
        </Empty>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'confirm'],
          ['Esc', 'back'],
        ]}
        touch="Tap a line"
      />
    </Window>
  );
}
