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
    <Window size="large">
      <Picker label="Menu">
        <PickerItem id="b">Start</PickerItem>
      </Picker>
    </Window>
    <Picker label="Title menu">
      <PickerItem id="c">Start</PickerItem>
    </Picker>
  </>
);
