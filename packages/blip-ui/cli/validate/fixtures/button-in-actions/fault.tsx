import { Actions, Button, Content, Dialog, Title, Window } from '@sebald/blip-ui';

export const Rename = ({ save }: { save: () => void }) => (
  <>
    <Window>
      <Title>Rename</Title>
      <Content>
        <Button onClick={save}>Save</Button>
      </Content>
    </Window>
    <Dialog open>
      <Title>Quit?</Title>
      <Button>Quit</Button>
    </Dialog>
  </>
);

// expect: C-BUTTON-4 @ 8
// expect: C-BUTTON-4 @ 13
