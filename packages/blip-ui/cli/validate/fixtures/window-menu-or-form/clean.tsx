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
    </Window>
    <Window>
      <Title>Rename</Title>
      <Form>
        <TextField name="name">Name</TextField>
      </Form>
    </Window>
  </>
);
