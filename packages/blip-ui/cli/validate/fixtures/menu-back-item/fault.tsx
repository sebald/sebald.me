import { Actions, Button, Picker, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = ({ back }: { back: () => void }) => (
  <Window>
    <Title>Options</Title>
    <Actions>
      <Picker>
        <PickerItem id="sound">Sound</PickerItem>
      </Picker>
      <Button onClick={back}>Back</Button>
    </Actions>
  </Window>
);

// expect: C-PICKER-4 @ 10
