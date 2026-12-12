import { Actions, Content, Picker, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <Window>
    <Title>Options</Title>
    <Actions>
      <Picker>
        <PickerItem id="a">Sound</PickerItem>
      </Picker>
    </Actions>
  </Window>
);

// expect: C-WINDOW-6 @ 4
