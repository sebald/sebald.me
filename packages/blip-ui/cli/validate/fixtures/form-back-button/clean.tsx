import { Actions, Button, Content, Form, Stepper, TextField, Title, Window } from '@sebald/blip-ui';

export const Rename = ({ save, back }: { save: () => void; back: () => void }) => (
  <>
    <Window>
      <Title>Rename</Title>
      <Content>
        <Form onSubmit={save}>
          <TextField name="name">Name</TextField>
          <Actions>
            <Button type="submit">Save</Button>
            <Button variant="secondary" onClick={back}>
              Back
            </Button>
          </Actions>
        </Form>
      </Content>
    </Window>
    <Window>
      <Title>Options</Title>
      <Content>
        <Form>
          <Stepper name="sound" values={['Off', 'On']}>Sound</Stepper>
          <Actions>
            <Button onClick={back}>Back</Button>
          </Actions>
        </Form>
      </Content>
    </Window>
  </>
);
