import { Picker, PickerItem } from '@sebald/blip-ui';

export const Modes = ({ start }: { start: () => void }) => (
  <Picker>
    <PickerItem id="hard" disabled onSelect={start}>
      Hard mode
    </PickerItem>
  </Picker>
);

// expect: C-PICKER-13 @ 5
