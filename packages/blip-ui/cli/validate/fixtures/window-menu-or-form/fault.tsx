import { Actions, Form, Picker, PickerItem, PickerWindow, TextField, Title, Window } from '@sebald/blip-ui';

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
    <Window>
      <Title>Party</Title>
      <Actions>
        <Picker>
          <PickerItem id="ash">Ash</PickerItem>
          <PickerWindow item="ash" onClose={() => {}}>
            <Title>Ash</Title>
            <Picker>
              <PickerItem id="role">Role</PickerItem>
            </Picker>
            <Form>
              <TextField name="name">Name</TextField>
            </Form>
          </PickerWindow>
        </Picker>
      </Actions>
    </Window>
  </>
);

// expect: C-WINDOW-1 @ 5
// expect: C-WINDOW-1 @ 16
// expect: C-WINDOW-1 @ 30
