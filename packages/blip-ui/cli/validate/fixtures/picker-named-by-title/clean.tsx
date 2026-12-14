import { Actions, Picker, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <>
    <Window>
      <Title>Options</Title>
      <Actions>
        <Picker>
          <PickerItem id="a">Sound</PickerItem>
        </Picker>
      </Actions>
    </Window>
    <Picker label="Title menu">
      <PickerItem id="b">Start</PickerItem>
    </Picker>
  </>
);
