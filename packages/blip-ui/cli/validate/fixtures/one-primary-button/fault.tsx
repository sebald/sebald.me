import { Actions, Button } from '@sebald/blip-ui';

export const Rename = ({ save, back }: { save: () => void; back: () => void }) => (
  <Actions>
    <Button onClick={save}>Rename</Button>
    <Button onClick={back}>Back</Button>
    <Button variant="primary" onClick={back}>
      Reset
    </Button>
  </Actions>
);

// expect: C-BUTTON-3 @ 6
// expect: C-BUTTON-3 @ 7
