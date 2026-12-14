import { Button, Meter } from '@sebald/blip-ui';

export const Pair = () => (
  <>
    <Button variant="danger">Delete</Button>
    <Meter aria-label="Hp" value={2} max={5} size="large" />
  </>
);

// expect: X-VALUE-1 @ 5
// expect: X-VALUE-1 @ 6
