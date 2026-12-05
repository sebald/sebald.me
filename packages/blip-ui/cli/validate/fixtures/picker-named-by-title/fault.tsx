import { Actions, Picker, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <Window>
    <Title>Options</Title>
    <Actions>
      <Picker label="Options">
        <PickerItem id="a">Sound</PickerItem>
      </Picker>
    </Actions>
  </Window>
);

// expect: C-PICKER-3 @ 7
