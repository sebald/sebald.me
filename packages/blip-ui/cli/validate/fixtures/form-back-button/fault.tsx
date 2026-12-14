import { Actions, Button, Content, Form, PickerItem, TextField, Title, Window } from '@sebald/blip-ui';

export const Rename = ({ save, back }: { save: () => void; back: () => void }) => (
  <Window>
    <Title>Rename</Title>
    <Content>
      <Form onSubmit={save}>
        <TextField name="name">Name</TextField>
        <PickerItem id="back" variant="back" onSelect={back}>
          Back
        </PickerItem>
        <Actions>
          <Button type="submit">Save</Button>
          <Button onClick={back}>Back</Button>
        </Actions>
      </Form>
    </Content>
  </Window>
);

// expect: C-BUTTON-1 @ 9
// expect: C-BUTTON-1 @ 14
