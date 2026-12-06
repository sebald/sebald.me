import { Meter } from '@sebald/blip-ui';

export const Pools = () => (
  <>
    <Meter aria-label="Momentum" value={3} max={10} />
    <Meter aria-label="Stamina" value={14} max={20} size="compact" />
  </>
);
