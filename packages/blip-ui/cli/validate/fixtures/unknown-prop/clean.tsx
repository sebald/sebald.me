import { Button, Dialog, Meter, Title } from '@sebald/blip-ui';

export const Pair = ({ go }: { go: () => void }) => (
  <>
    <Button variant="secondary" type="button" onClick={go} aria-describedby="x" data-id="1">
      Back
    </Button>
    <Dialog open>
      <Title>Quit?</Title>
    </Dialog>
    <Meter key="hp" aria-label="Hp" value={2} max={5} blink id="hp" />
  </>
);
