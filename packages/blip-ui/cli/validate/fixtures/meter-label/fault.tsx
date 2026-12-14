import { Meter } from '@sebald/blip-ui';

export const Pools = () => (
  <>
    <Meter value={3} max={5} />
    <Meter value={2} max={5} aria-hidden={false} />
  </>
);

// expect: A-METER-1 @ 5
// expect: A-METER-1 @ 6
