import { Actions, Form, Picker, PickerItem, TextField, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <>
    <Window>
      <Title>Options</Title>
      <Actions>
        <Picker>
          <PickerItem id="a">Sound</PickerItem>
        </Picker>
      </Actions>
      <Form>
        <TextField name="name">Name</TextField>
      </Form>
    </Window>
    <Window>
      <Title>Two lists</Title>
      <Picker>
        <PickerItem id="a">A</PickerItem>
      </Picker>
      <Picker>
        <PickerItem id="b">B</PickerItem>
      </Picker>
    </Window>
  </>
);

// expect: C-WINDOW-1 @ 5
// expect: C-WINDOW-1 @ 16
