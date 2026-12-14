import { Actions, Button, Content, Form, TextField, Title, Window } from '@sebald/blip-ui';

export const Rename = ({ save }: { save: () => void }) => (
  <>
    <Window>
      <Title>Rename</Title>
      <Content>
        <Form onSubmit={save}>
          <TextField name="name">Name</TextField>
          <Actions>
            <Button type="submit">Save</Button>
          </Actions>
        </Form>
      </Content>
    </Window>
    <Button onClick={save}>Outside a window</Button>
  </>
);
