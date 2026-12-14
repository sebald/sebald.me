import { Meter } from '@sebald/blip-ui';

export const Pools = () => (
  <Meter aria-label="Stamina" value={14} max={20} />
);

// expect: C-METER-1 @ 4
