import { Actions, Button } from '@sebald/blip-ui';

export const Rename = ({ save, back }: { save: () => void; back: () => void }) => (
  <Actions>
    <Button onClick={save}>Rename</Button>
    <Button variant="secondary" onClick={back}>
      Back
    </Button>
  </Actions>
);

// Another screen has its own
export const Erase = ({ erase }: { erase: () => void }) => (
  <Actions>
    <Button variant="destructive" onClick={erase}>
      Erase
    </Button>
    <Button onClick={erase}>Keep</Button>
  </Actions>
);
