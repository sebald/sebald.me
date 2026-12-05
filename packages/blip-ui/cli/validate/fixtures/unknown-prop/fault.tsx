import { Button, Dialog, Meter, Title } from '@sebald/blip-ui';

export const Pair = () => (
  <>
    <Button colour="red">Back</Button>
    <Dialog open title="Quit">
      <Title>Quit?</Title>
    </Dialog>
    <Meter aria-label="Hp" value={2} max={5} blinking />
  </>
);

// expect: X-PROP-1 @ 5
// expect: X-PROP-1 @ 6
// expect: X-PROP-1 @ 9
