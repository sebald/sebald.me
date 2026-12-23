import { Actions, Picker, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <>
    <Window>
      <Title>Options</Title>
      <Actions>
        <Picker label="Options">
          <PickerItem id="a">Sound</PickerItem>
        </Picker>
      </Actions>
    </Window>
    <Window size="large">
      <Title>Menu</Title>
      <Actions>
        <Picker label="Menu">
          <PickerItem id="b">Start</PickerItem>
        </Picker>
      </Actions>
    </Window>
  </>
);

// expect: C-PICKER-3 @ 8
// expect: C-PICKER-3 @ 16
