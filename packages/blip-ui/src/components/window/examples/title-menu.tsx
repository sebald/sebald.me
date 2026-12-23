import { Picker, PickerItem } from '../../picker/picker';
import { Legend, Window, type WindowProps } from '../window';

const noop = () => {};

/**
 * A title screen's menu, the one window under the game's name: large, and
 * with no title of its own, so the Picker has a label. The game places it
 * under its logo
 */
export function TitleMenu({ size = 'large' }: Pick<WindowProps, 'size'>) {
  return (
    <Window size={size}>
      <Picker label="Menu">
        <PickerItem
          id="continue"
          variant="accent"
          note="The Lost Ferry, chapter 2"
          onSelect={noop}
        >
          Continue
        </PickerItem>
        <PickerItem id="new" onSelect={noop}>
          New game
        </PickerItem>
        <PickerItem id="options" onSelect={noop}>
          Options
        </PickerItem>
      </Picker>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'confirm'],
        ]}
        touch="Tap a line"
      />
    </Window>
  );
}
