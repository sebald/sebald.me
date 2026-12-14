import { Picker, PickerItem } from '@sebald/blip-ui';

export const Modes = ({ start }: { start: () => void }) => (
  <Picker>
    <PickerItem id="hard" disabled note="Beat the Stakeholder first." onSelect={start}>
      Hard mode
    </PickerItem>
    <PickerItem id="easy" disabled={false} onSelect={start}>
      Easy mode
    </PickerItem>
  </Picker>
);
