import { Button, Meter } from '@sebald/blip-ui';

export const Pair = () => (
  <>
    <Button variant="secondary">Go</Button>
    <Meter aria-label="Hp" value={2} max={5} variant="primary" />
    <div data-variant="red" />
  </>
);
