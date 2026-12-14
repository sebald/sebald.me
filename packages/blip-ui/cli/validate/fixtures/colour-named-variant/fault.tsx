import { Button, Meter } from '@sebald/blip-ui';

export const Pair = () => (
  <>
    <Button variant="yellow">Go</Button>
    <Meter aria-label="Hp" value={2} max={5} variant="red" />
  </>
);

// expect: F-COLOUR-2 @ 5
// expect: F-COLOUR-2 @ 6
